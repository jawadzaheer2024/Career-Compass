"""Fallback behaviour against a fake Groq client (no network)."""
import asyncio
import json
from types import SimpleNamespace

import groq
import httpx
import pytest

from app.core.config import Settings
from app.core.exceptions import AIAuthError, AIBusyError, AIQuotaError, AIInvalidResponseError, AIRequestError
from app.services.groq_service import GroqService, extract_json

VALID = {"ok": True}


def err(cls, status, headers=None, body=None):
    resp = httpx.Response(status, request=httpx.Request("POST", "https://x"), headers=headers or {}, json=body or {})
    return cls("boom", response=resp, body=body or {"error": {"message": "boom", "code": "boom"}})


def ok(content=json.dumps(VALID)):
    return SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=content), finish_reason="stop")],
        usage=SimpleNamespace(prompt_tokens=1, completion_tokens=1),
    )


class Fake:
    def __init__(self, plan):  # plan: model -> list of outcomes (exception or response)
        self.plan, self.calls = plan, []
        self.chat = SimpleNamespace(completions=SimpleNamespace(create=self.create))
        self.models = SimpleNamespace(list=self.list)

    async def list(self):
        return SimpleNamespace(data=[SimpleNamespace(id=m) for m in self.plan])

    async def create(self, **kw):
        self.calls.append(kw["model"])
        out = self.plan[kw["model"]].pop(0)
        if isinstance(out, Exception):
            raise out
        return out


def svc(plan, **cfg):
    cfg.setdefault("groq_max_wait_seconds", 0)
    s = GroqService(Settings(groq_api_key="k", groq_models=",".join(plan), _env_file=None, **cfg))
    s._client = Fake(plan)
    return s


def run(s, validate=lambda d: d):
    return asyncio.run(s.generate_json("sys", "user", validate))


def test_first_model_success():
    s = svc({"a": [ok()], "b": [ok()]})
    g = run(s)
    assert g.model == "a" and not g.fallback_used and s._client.calls == ["a"]


def test_rate_limit_falls_back_and_sets_cooldown():
    s = svc({"a": [err(groq.RateLimitError, 429, {"retry-after": "30"})], "b": [ok()]})
    g = run(s)
    assert g.model == "b" and g.fallback_used
    assert 20 < s._remaining("a") <= 30


def test_exhausted_model_is_not_retried_on_next_request():
    s = svc({"a": [err(groq.RateLimitError, 429, {"retry-after": "60"})], "b": [ok(), ok()]})
    run(s)
    run(s)
    assert s._client.calls == ["a", "b", "b"]


def test_5xx_and_404_fall_back():
    s = svc({"a": [err(groq.InternalServerError, 503)], "b": [err(groq.NotFoundError, 404)], "c": [ok()]})
    assert run(s).model == "c"


def test_all_rate_limited_gives_busy_with_retry_after():
    s = svc({"a": [err(groq.RateLimitError, 429, {"retry-after": "20"})], "b": [err(groq.RateLimitError, 429)]})
    with pytest.raises(AIBusyError) as e:
        run(s)
    assert e.value.retry_after and "saved" in e.value.message
    with pytest.raises(AIBusyError):  # all cooling down -> no provider calls at all
        run(s)
    assert len(s._client.calls) == 2


def test_401_stops_immediately():
    s = svc({"a": [err(groq.AuthenticationError, 401)], "b": [ok()]})
    with pytest.raises(AIAuthError):
        run(s)
    assert s._client.calls == ["a"]


def test_plain_400_does_not_try_other_models():
    s = svc({"a": [err(groq.BadRequestError, 400, body={"error": {"message": "bad input", "code": "invalid"}})], "b": [ok()]})
    with pytest.raises(AIRequestError):
        run(s)
    assert s._client.calls == ["a"]


def test_403_marks_model_and_falls_back():
    s = svc({"a": [err(groq.PermissionDeniedError, 403)], "b": [ok()]})
    assert run(s).model == "b"


def test_invalid_json_then_schema_failure_falls_back():
    def validate(d):
        if "ok" not in d:
            raise ValueError("missing")
        return d

    s = svc({"a": [ok("not json at all")], "b": [ok('{"nope":1}')], "c": [ok()]})
    assert run(s, validate).model == "c"


def test_all_invalid_is_safe_error():
    s = svc({"a": [ok("garbage")], "b": [ok("{}")]}, )
    with pytest.raises(AIInvalidResponseError):
        run(s, lambda d: (_ for _ in ()).throw(ValueError("x")))


def test_disabled_and_non_text_models_skipped():
    s = svc({"a": [ok()], "whisper-large": [ok()], "c": [ok()]}, groq_disabled_models="a")
    assert run(s).model == "c"


def test_extract_json_handles_fences_and_think():
    assert extract_json('<think>hm</think>\n```json\n{"a": 1}\n```') == {"a": 1}


def test_waits_for_soonest_recovery_then_succeeds(monkeypatch):
    s = svc({"a": [err(groq.RateLimitError, 429, {"retry-after": "5"}), ok()], "b": [err(groq.RateLimitError, 429, {"retry-after": "7"}), ok()]}, groq_max_wait_seconds=20)

    async def fake_sleep(sec):
        for st in s._states.values():
            st.cooldown_until = 0.0

    monkeypatch.setattr("app.services.groq_service.asyncio.sleep", fake_sleep)
    g = run(s)
    assert g.result == VALID and s._client.calls == ["a", "b", "a"]


def test_context_too_small_skips_model_instead_of_failing():
    body = {"error": {"message": "Please reduce the length: maximum context length exceeded", "code": "context_length_exceeded"}}
    s = svc({"a": [err(groq.BadRequestError, 400, body=body)], "b": [ok()]})
    assert run(s).model == "b"


def test_daily_quota_everywhere_gives_quota_error_not_busy():
    body = {"error": {"message": "Rate limit reached for model on tokens per day (TPD): Limit 100000", "code": "rate_limit_exceeded"}}
    s = svc({"a": [err(groq.RateLimitError, 429, {"retry-after": "3600"}, body)], "b": [err(groq.RateLimitError, 429, {"retry-after": "3600"}, body)]})
    with pytest.raises(AIQuotaError) as e:
        run(s)
    assert "limit" in e.value.message.lower()
    with pytest.raises(AIQuotaError):  # all cooling down for quota -> still quota, no provider calls
        run(s)
    assert len(s._client.calls) == 2


def test_minute_limit_stays_busy():
    body = {"error": {"message": "Rate limit reached on tokens per minute (TPM)", "code": "rate_limit_exceeded"}}
    s = svc({"a": [err(groq.RateLimitError, 429, {"retry-after": "9"}, body)]})
    with pytest.raises(AIBusyError):
        run(s)
