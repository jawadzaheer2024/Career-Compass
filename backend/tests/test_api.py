import json
import os

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app, raise_server_exceptions=False)


def test_health():
    assert client.get("/api/health").json()["status"] == "ok"


def test_status_exposes_no_secrets():
    body = client.get("/api/ai/status").text + client.get("/api/ai/models").text
    assert "gsk_" not in body


def test_validate_rejects_empty_with_field_errors():
    r = client.post("/api/assessment/validate", json={})
    assert r.status_code == 422 and r.json()["error"]["fields"]


def test_oversized_body_rejected():
    r = client.post("/api/assessment/validate", content=b"x" * 70000, headers={"content-type": "application/json"})
    assert r.status_code == 413
