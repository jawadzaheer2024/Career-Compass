"""Centralised Groq access with automatic, bounded model fallback.

Flow for one request:
    ordered candidate models -> skip those cooling down -> call -> parse+validate
    -> on rate-limit/5xx/unavailable/invalid-output: record, cool down, try next model.

Everything here happens server-side; callers only ever see a validated result or an
AppError with a user-safe message. Provider error bodies are logged (without prompt
content) and never returned to the client.
"""
import asyncio
import json
import logging
import re
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Callable, TypeVar

import groq
from groq import AsyncGroq

from app.core.config import Settings, get_settings
from app.core.exceptions import (
    AIAccessError,
    AIAuthError,
    AIBusyError,
    AIInvalidResponseError,
    AIQuotaError,
    AIRequestError,
    AITimeoutError,
    AIUnavailableError,
)

log = logging.getLogger("career_compass.groq")
T = TypeVar("T")

# Models that are not text generators, even if someone lists them in GROQ_MODELS.
NON_TEXT_PATTERNS = ("whisper", "orpheus", "guard", "safeguard", "tts", "embed", "distil-whisper")


class InvalidOutput(Exception):
    """Model answered, but not with usable JSON for our schema."""


@dataclass
class ModelState:
    cooldown_until: float = 0.0
    reason: str = ""
    json_mode: bool = True  # flipped off if a model rejects response_format
    successes: int = 0
    failures: int = 0


@dataclass
class Generation:
    result: object
    model: str
    fallback_used: bool
    attempts: list[str] = field(default_factory=list)

    @property
    def generated_at(self) -> str:
        return datetime.now(timezone.utc).isoformat(timespec="seconds")


def extract_json(text: str) -> dict:
    """Pull a JSON object out of model output (handles think-tags and code fences)."""
    text = re.sub(r"<think>.*?</think>", "", text or "", flags=re.DOTALL).strip()
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.IGNORECASE).strip()
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end <= start:
        raise InvalidOutput("no JSON object found")
    try:
        data = json.loads(text[start : end + 1])
    except json.JSONDecodeError as exc:
        raise InvalidOutput(f"invalid JSON: {exc.msg}") from exc
    if not isinstance(data, dict):
        raise InvalidOutput("JSON root is not an object")
    return data


class GroqService:
    def __init__(self, settings: Settings | None = None):
        self.settings = settings or get_settings()
        self._client: AsyncGroq | None = None
        self._states: dict[str, ModelState] = {}
        self._listed: set[str] | None = None
        self._listed_at = 0.0

    # ------------------------------------------------------------------ plumbing
    @property
    def client(self) -> AsyncGroq:
        if self._client is None:
            # max_retries=0: all retry/fallback policy lives in this class.
            self._client = AsyncGroq(
                api_key=self.settings.groq_api_key,
                timeout=self.settings.groq_timeout_seconds,
                max_retries=0,
            )
        return self._client

    def _state(self, model: str) -> ModelState:
        return self._states.setdefault(model, ModelState())

    def _cooldown(self, model: str, seconds: float, reason: str) -> None:
        seconds = max(5.0, min(seconds, self.settings.groq_max_cooldown_seconds))
        st = self._state(model)
        st.cooldown_until = time.monotonic() + seconds
        st.reason = reason
        st.failures += 1
        log.warning("model=%s cooling down %.0fs (%s)", model, seconds, reason)

    def _remaining(self, model: str) -> float:
        return max(0.0, self._state(model).cooldown_until - time.monotonic())

    @staticmethod
    def _is_text_model(model: str) -> bool:
        return not any(p in model.lower() for p in NON_TEXT_PATTERNS)

    @staticmethod
    def _retry_after(exc: groq.APIStatusError, default: float) -> float:
        try:
            raw = exc.response.headers.get("retry-after")
            if raw:
                return float(raw)
        except (ValueError, AttributeError):
            pass
        return default

    @staticmethod
    def _is_quota(text: str, wait: float) -> bool:
        """Daily / billing exhaustion (waiting a minute won't help) vs a per-minute burst limit."""
        t = text.lower()
        daily = any(k in t for k in ("per day", "tokens per day", "requests per day", "tpd", "rpd", "daily", "quota", "billing", "credit"))
        minute = any(k in t for k in ("per minute", "tpm", "rpm"))
        return (daily and not minute) or wait > 900

    @staticmethod
    def _error_text(exc: groq.APIStatusError) -> str:
        """Provider error code + message, for classification and server logs only."""
        body = getattr(exc, "body", None)
        if isinstance(body, dict):
            err = body.get("error", body)
            if isinstance(err, dict):
                return f"{err.get('code', '')} {err.get('message', '')}".lower()
        return str(exc).lower()

    # ------------------------------------------------------------ model discovery
    async def candidate_models(self) -> list[str]:
        """Configured, allowlisted text models that this account can actually see."""
        configured = [m for m in self.settings.models if self._is_text_model(m)]
        if not configured:
            raise AIUnavailableError("No AI models are configured.")
        now = time.monotonic()
        if self._listed is None or now - self._listed_at > self.settings.groq_model_list_ttl_seconds:
            try:
                page = await self.client.models.list()
                self._listed = {m.id for m in page.data}
                self._listed_at = now
            except groq.AuthenticationError as exc:
                raise AIAuthError() from exc
            except groq.GroqError as exc:
                # Discovery is best-effort; fall back to trusting the configuration.
                log.warning("model list unavailable (%s); using configured models", type(exc).__name__)
                self._listed, self._listed_at = None, now
        if self._listed is None:
            return configured
        available = [m for m in configured if m in self._listed]
        for m in configured:
            if m not in self._listed:
                log.warning("model=%s not available to this account; skipping", m)
        if not available:
            raise AIUnavailableError("None of the configured AI models are available.")
        return available

    # ---------------------------------------------------------------- generation
    @staticmethod
    def _model_params(model: str) -> dict:
        """Small per-family tweaks so reasoning tokens don't eat the output budget."""
        if model.startswith("openai/gpt-oss"):
            return {"reasoning_effort": "low"}
        if model.startswith("qwen/qwen3"):
            return {"reasoning_effort": "none"}
        return {}

    async def generate_json(
        self,
        system: str,
        user: str,
        validate: Callable[[dict], T],
        max_tokens: int | None = None,
    ) -> Generation:
        """Run one fallback pass; if every model is briefly rate-limited or returned junk,
        wait for the soonest recovery (bounded) and run another pass before giving up."""
        s = self.settings
        started = time.monotonic()
        rounds = 1 + max(0, s.groq_extra_rounds)
        for n in range(rounds):
            remaining_budget = s.groq_total_budget_seconds - (time.monotonic() - started)
            try:
                return await self._generate_once(system, user, validate, max_tokens, max(10.0, remaining_budget))
            except (AIBusyError, AIUnavailableError, AIInvalidResponseError, AITimeoutError) as exc:
                if n == rounds - 1:
                    raise
                if isinstance(exc, AIBusyError):
                    wait = float(exc.retry_after or 0)
                else:
                    wait = 2.0  # transient provider trouble / bad output: sample again shortly
                left = s.groq_total_budget_seconds - (time.monotonic() - started)
                if wait > s.groq_max_wait_seconds or wait + 15 > left:
                    raise
                log.info("all models busy/failed (%s); waiting %.0fs then retrying (round %d)", type(exc).__name__, wait, n + 2)
                await asyncio.sleep(wait)
        raise AIUnavailableError()  # unreachable

    async def _generate_once(
        self,
        system: str,
        user: str,
        validate: Callable[[dict], T],
        max_tokens: int | None,
        budget: float,
    ) -> Generation:
        s = self.settings
        if not s.groq_api_key:
            raise AIAuthError("The AI service isn't configured (missing API key).")

        models = await self.candidate_models()
        ready = [m for m in models if self._remaining(m) <= 0]
        if not ready:
            wait = min(self._remaining(m) for m in models)
            if all("quota" in self._state(m).reason for m in models):
                raise AIQuotaError(retry_after=int(wait) + 1)
            raise AIBusyError(retry_after=int(wait) + 1)

        deadline = time.monotonic() + budget
        attempts: list[str] = []
        kinds: list[str] = []  # outcome category of each failed attempt
        retry_hint: float | None = None

        for model in ready:
            if time.monotonic() >= deadline:
                kinds.append("timeout")
                break
            st = self._state(model)
            tries = 0
            net_tries = 0
            while True:  # bounded: every branch below breaks, returns, raises or increments a counter
                tries += 1
                if tries > 3:
                    kinds.append("unavailable")
                    break
                attempts.append(model)
                params = {
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": user},
                    ],
                    "temperature": 0.6,
                    "max_completion_tokens": max_tokens or s.groq_max_output_tokens,
                    **self._model_params(model),
                }
                if st.json_mode:
                    params["response_format"] = {"type": "json_object"}
                started = time.monotonic()
                try:
                    resp = await asyncio.wait_for(
                        self.client.chat.completions.create(**params),
                        timeout=min(s.groq_timeout_seconds + 5, max(1.0, deadline - started)),
                    )
                    choice = resp.choices[0]
                    if choice.finish_reason == "length":
                        raise InvalidOutput("output truncated")
                    result = validate(extract_json(choice.message.content or ""))
                    st.successes += 1
                    usage = getattr(resp, "usage", None)
                    log.info(
                        "model=%s ok in %.1fs tokens=%s/%s (attempts so far: %s)",
                        model, time.monotonic() - started,
                        getattr(usage, "prompt_tokens", "?"), getattr(usage, "completion_tokens", "?"), attempts,
                    )
                    return Generation(result, model, fallback_used=len(attempts) > 1, attempts=attempts)

                # ---- error classification -------------------------------------------------
                except groq.AuthenticationError as exc:  # 401: key is wrong; no model will work
                    log.error("model=%s 401 invalid API key", model)
                    raise AIAuthError() from exc
                except groq.PermissionDeniedError:  # 403: this model/account combination
                    self._cooldown(model, s.groq_max_cooldown_seconds, "403 permission")
                    kinds.append("forbidden")
                    break
                except groq.RateLimitError as exc:  # 429: rate limit or quota
                    wait = self._retry_after(exc, s.groq_cooldown_seconds)
                    text = self._error_text(exc)
                    log.warning("model=%s 429: %s", model, text[:200])
                    retry_hint = wait if retry_hint is None else min(retry_hint, wait)
                    if self._is_quota(text, wait):
                        self._cooldown(model, wait, "429 daily quota")
                        kinds.append("quota")
                    else:
                        self._cooldown(model, wait, "429 rate limit")
                        kinds.append("busy")
                    break
                except groq.NotFoundError:  # 404: removed / decommissioned / unknown
                    self._cooldown(model, s.groq_max_cooldown_seconds, "404 model unavailable")
                    kinds.append("unavailable")
                    break
                except groq.BadRequestError as exc:  # 400
                    text = self._error_text(exc)
                    if "decommission" in text or "model_not_found" in text or "does not exist" in text:
                        self._cooldown(model, s.groq_max_cooldown_seconds, "model unavailable")
                        kinds.append("unavailable")
                        break
                    if "context" in text and ("length" in text or "window" in text or "too long" in text or "maximum" in text):
                        log.warning("model=%s context too small for this request", model)
                        kinds.append("unavailable")
                        break
                    if "json_validate_failed" in text or "failed to generate json" in text:
                        log.warning("model=%s produced invalid JSON in JSON mode", model)
                        kinds.append("invalid")
                        break
                    if st.json_mode and ("response_format" in text or "json" in text):
                        log.warning("model=%s rejects JSON mode; retrying without it", model)
                        st.json_mode = False
                        continue
                    # Genuinely malformed request: other models won't help.
                    log.error("model=%s 400 bad request: %s", model, text[:300])
                    raise AIRequestError() from exc
                except groq.APIStatusError as exc:
                    if exc.status_code == 402:  # payment / credits exhausted
                        self._cooldown(model, s.groq_max_cooldown_seconds, "402 quota (billing)")
                        kinds.append("quota")
                        break
                    if exc.status_code == 413:  # request larger than this model's per-minute budget
                        log.warning("model=%s 413 request too large for model limits", model)
                        kinds.append("busy")
                        break
                    if exc.status_code >= 500:
                        self._cooldown(model, s.groq_cooldown_seconds / 2, f"{exc.status_code} provider error")
                        kinds.append("unavailable")
                        break
                    log.error("model=%s status=%s: %s", model, exc.status_code, self._error_text(exc)[:300])
                    raise AIRequestError() from exc
                except (groq.APITimeoutError, asyncio.TimeoutError):
                    log.warning("model=%s timed out", model)
                    net_tries += 1
                    if net_tries <= s.groq_network_retries and time.monotonic() < deadline - 10:
                        continue
                    self._cooldown(model, s.groq_cooldown_seconds / 2, "timeout")
                    kinds.append("timeout")
                    break
                except groq.APIConnectionError:
                    log.warning("model=%s network failure", model)
                    net_tries += 1
                    if net_tries <= s.groq_network_retries:
                        await asyncio.sleep(1.0)
                        continue
                    kinds.append("network")
                    break
                except InvalidOutput as exc:
                    log.warning("model=%s unusable output: %s", model, exc)
                    kinds.append("invalid")
                    break
                except ValueError as exc:  # pydantic.ValidationError subclasses ValueError
                    log.warning("model=%s output failed schema validation (%d issues)", model,
                                len(getattr(exc, "errors", lambda: [])()))
                    kinds.append("invalid")
                    break

        log.error("all models failed. attempts=%s kinds=%s", attempts, kinds)
        if "invalid" in kinds:
            raise AIInvalidResponseError()
        if "quota" in kinds and "busy" not in kinds and all(k in ("quota", "forbidden", "unavailable") for k in kinds):
            raise AIQuotaError(retry_after=int(retry_hint or s.groq_max_cooldown_seconds) + 1)
        if "busy" in kinds or "quota" in kinds:
            raise AIBusyError(retry_after=int(retry_hint or s.groq_cooldown_seconds) + 1)
        if kinds and all(k == "timeout" for k in kinds):
            raise AITimeoutError()
        if kinds and all(k == "forbidden" for k in kinds):
            raise AIAccessError()
        raise AIUnavailableError()

    # -------------------------------------------------------------------- status
    def status(self) -> dict:
        s = self.settings
        listed = self._listed
        models = []
        for m in s.configured_models:
            if m in s.disabled_models:
                state = "disabled"
            elif not self._is_text_model(m):
                state = "not_text_model"
            elif listed is not None and m not in listed:
                state = "unlisted"
            elif self._remaining(m) > 0:
                state = "cooling_down"
            else:
                state = "available"
            models.append(
                {
                    "id": m,
                    "state": state,
                    "cooldown_remaining_seconds": int(self._remaining(m)),
                    "priority": s.configured_models.index(m) + 1,
                }
            )
        usable = [m for m in models if m["state"] == "available"]
        return {
            "configured": bool(s.groq_api_key),
            "status": "ok" if usable else ("degraded" if s.groq_api_key else "unconfigured"),
            "available_models": len(usable),
            "models": models,
        }


_service: GroqService | None = None


def get_groq_service() -> GroqService:
    global _service
    if _service is None:
        _service = GroqService()
    return _service
