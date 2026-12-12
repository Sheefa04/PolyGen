import base64
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main  # noqa: E402


@pytest.fixture()
def client():
    return TestClient(main.app)


def test_ai_status_unconfigured(client, monkeypatch):
    monkeypatch.delenv("TRIPO_API_KEY", raising=False)
    resp = client.get("/api/ai/status")
    assert resp.status_code == 200
    body = resp.json()
    assert body["configured"] is False
    assert body["provider"] == "tripo3d"
    assert body["fallback"] == "procedural"


def test_ai_text_to_3d_requires_api_key(client, monkeypatch):
    monkeypatch.delenv("TRIPO_API_KEY", raising=False)
    resp = client.post("/api/ai/text-to-3d", json={"prompt": "a wooden chair"})
    assert resp.status_code == 503
    assert "TRIPO_API_KEY" in resp.json()["detail"]


def test_ai_text_to_3d_mocked_success(client, monkeypatch):
    monkeypatch.setenv("TRIPO_API_KEY", "test-key-not-real")
    captured = {}

    def fake_request(method, path, payload=None):
        captured["method"] = method
        captured["path"] = path
        captured["payload"] = payload
        return {"code": 0, "data": {"task_id": "task_abc123"}}

    monkeypatch.setattr(main, "_tripo_request_json", fake_request)
    resp = client.post("/api/ai/text-to-3d", json={"prompt": "a stylized dragon"})
    assert resp.status_code == 200
    assert resp.json()["job_id"] == "task_abc123"
    assert resp.json()["status"] == "queued"
    assert resp.json()["source"] == "ai"
    assert captured == {
        "method": "POST",
        "path": "/task",
        "payload": {"type": "text_to_model", "prompt": "a stylized dragon"},
    }


def test_ai_image_to_3d_mocked_success(client, monkeypatch):
    monkeypatch.setenv("TRIPO_API_KEY", "test-key-not-real")
    png_b64 = base64.b64encode(b"\x89PNG\r\n\x1a\nfakebytes").decode()

    monkeypatch.setattr(main, "_tripo_upload_image", lambda b, f, c: "img_tok_99")
    monkeypatch.setattr(
        main,
        "_tripo_request_json",
        lambda m, p, payload=None: {"code": 0, "data": {"task_id": "task_img_1"}},
    )

    resp = client.post(
        "/api/ai/image-to-3d",
        json={
            "filename": "chair.png",
            "content_type": "image/png",
            "image_base64": png_b64,
        },
    )
    assert resp.status_code == 200
    assert resp.json()["job_id"] == "task_img_1"
    assert resp.json()["source"] == "ai"


def test_ai_image_to_3d_rejects_invalid_image(client, monkeypatch):
    monkeypatch.setenv("TRIPO_API_KEY", "test-key-not-real")
    bad_b64 = base64.b64encode(b"NOT_A_PNG").decode()
    resp = client.post(
        "/api/ai/image-to-3d",
        json={
            "filename": "bad.png",
            "content_type": "image/png",
            "image_base64": bad_b64,
        },
    )
    assert resp.status_code == 400


def test_ai_job_status_and_glb_download_mocked(client, monkeypatch):
    monkeypatch.setenv("TRIPO_API_KEY", "test-key-not-real")
    monkeypatch.setattr(
        main,
        "_tripo_request_json",
        lambda m, p, payload=None: {
            "data": {
                "status": "success",
                "progress": 100,
                "output": {"pbr_model": "https://cdn.example.com/model.glb"},
            }
        },
    )
    monkeypatch.setattr(main, "_tripo_download_bytes", lambda url: b"glTFfakebinary")

    status_resp = client.get("/api/ai/jobs/task_abc123")
    assert status_resp.status_code == 200
    body = status_resp.json()
    assert body["status"] == "success"
    assert body["glb_available"] is True
    assert body["glb_url"] == "/api/ai/jobs/task_abc123/glb"

    glb_resp = client.get("/api/ai/jobs/task_abc123/glb")
    assert glb_resp.status_code == 200
    assert glb_resp.headers["content-type"] == "model/gltf-binary"
    assert glb_resp.content == b"glTFfakebinary"


def test_existing_procedural_prompt_still_works(client):
    resp = client.post("/api/prompt", json={"prompt": "Create a red sphere"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["shape"] == "sphere"
    assert body["color"] == "#FF0000"
