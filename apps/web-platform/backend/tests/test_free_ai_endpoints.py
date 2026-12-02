from __future__ import annotations

import json
from unittest.mock import AsyncMock, MagicMock

from fastapi.testclient import TestClient

from app.main import app


def test_auracraft_ai_usage_endpoint(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake-gemini-key")
    client = TestClient(app)
    res = client.get("/api/ai/usage")
    assert res.status_code == 200
    body = res.json()
    assert body["project"] == "AuraCraft Studio"
    assert body["providers"]["gemini"]["configured"] is True
    assert body["providers"]["edge_tts"]["configured"] is True
    assert body["providers"]["pollinations"]["configured"] is True


def test_auracraft_cohost_and_script_endpoints(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake-gemini-key")
    monkeypatch.setenv("APP_ENV", "development")

    async def fake_post(self, url, headers=None, json=None):
        resp = MagicMock()
        resp.raise_for_status = MagicMock()
        if "Audience message:" in json["contents"][0]["parts"][0]["text"]:
            payload = {
                "candidates": [{
                    "content": {
                        "parts": [{
                            "text": '{"response": "Hello chat! Ready on stage!", "expression": "happy", "gesture": "wave"}'
                        }]
                    }
                }]
            }
        else:
            payload = {
                "candidates": [{
                    "content": {
                        "parts": [{
                            "text": '{"scenes": [{"title": "Intro", "script": "Welcome to AuraCraft!", "emotion": "happy", "camera": "bust"}]}'
                        }]
                    }
                }]
            }
        resp.json = MagicMock(return_value=payload)
        return resp

    import app.main as main_mod
    monkeypatch.setattr(main_mod.httpx.AsyncClient, "post", fake_post)

    client = TestClient(app)
    co = client.post("/api/ai/cohost", json={"question": "Hi Aura!", "character_name": "Aura-01"})
    assert co.status_code == 200
    assert co.json()["provider"] == "gemini"
    assert co.json()["expression"] == "happy"

    sc = client.post("/api/ai/generate-script", json={"character_name": "Nilar", "topic": "Greeting", "scene_count": 1})
    assert sc.status_code == 200
    assert sc.json()["scenes"][0]["title"] == "Intro"


def test_auracraft_cohost_falls_back_to_cloudflare_and_pollinations(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    monkeypatch.setenv("CLOUDFLARE_API_TOKEN", "fake-cf-token")
    monkeypatch.setenv("CLOUDFLARE_ACCOUNT_ID", "fake-cf-acct")
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    monkeypatch.setenv("APP_ENV", "development")

    async def fake_post(self, url, headers=None, json=None):
        resp = MagicMock()
        resp.raise_for_status = MagicMock()
        if "api.cloudflare.com" in url:
            resp.json = MagicMock(return_value={"result": {"response": '{"response": "Cloudflare ready!", "expression": "neutral", "gesture": "nod"}'}})
        else:
            resp.json = MagicMock(return_value={"choices": [{"message": {"content": '{"response": "Pollinations ready!", "expression": "happy", "gesture": "wave"}'}}]})
        return resp

    import app.main as main_mod
    monkeypatch.setattr(main_mod.httpx.AsyncClient, "post", fake_post)

    client = TestClient(app)
    res_cf = client.post("/api/ai/cohost", json={"question": "Status?", "character_name": "Aura-01"})
    assert res_cf.status_code == 200
    assert res_cf.json()["provider"] == "cloudflare"

    monkeypatch.delenv("CLOUDFLARE_API_TOKEN", raising=False)
    res_pol = client.post("/api/ai/cohost", json={"question": "Status?", "character_name": "Aura-01"})
    assert res_pol.status_code == 200
    assert res_pol.json()["provider"] == "pollinations"
