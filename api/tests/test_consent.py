"""개인정보 수집 · 이용 동의. docs/api.md 의 GET · POST · DELETE /consent 와 POST /chat 의 consent_required 약속."""

import pytest

import main
from auth import get_current_user, get_optional_user
from config import settings
from schemas import User
from services import chat, consent

V = consent.CONSENT_VERSION
OK = {"version": V, "privacy": True, "age14": True}


@pytest.fixture(autouse=True)
def setup(monkeypatch):
    chat.reset_cache()
    monkeypatch.setattr(settings, "gemini_api_key", "server-test-key")
    main.app.dependency_overrides[chat.get_ask] = lambda: (lambda system, history, message, api_key: "함덕해수욕장 좋아요")
    yield
    for dep in (chat.get_ask, get_current_user, get_optional_user):
        main.app.dependency_overrides.pop(dep, None)
    chat.reset_cache()


def login(user_id="user-1"):
    main.app.dependency_overrides[get_current_user] = lambda: User(id=user_id)
    main.app.dependency_overrides[get_optional_user] = lambda: User(id=user_id)


def test_login_is_required(client):
    assert client.get("/consent").status_code == 401
    assert client.post("/consent", json=OK).status_code == 401
    assert client.delete("/consent").status_code == 401


def test_starts_not_agreed_then_agrees(client):
    login()
    assert client.get("/consent").json() == {"version": V, "agreed": False, "agreed_at": None}
    body = client.post("/consent", json=OK).json()
    assert body["agreed"] is True and body["agreed_at"]
    assert client.get("/consent").json()["agreed"] is True


def test_both_required_items_must_be_true(client, repo):
    login()
    for bad in ({"privacy": False}, {"age14": False}, {"privacy": False, "age14": False}):
        assert client.post("/consent", json={**OK, **bad}).status_code == 422
    assert repo.consents == []


def test_old_policy_version_is_rejected(client, repo):
    login()
    assert client.post("/consent", json={**OK, "version": "2000-01-01"}).status_code == 409
    assert repo.consents == []


def test_agreeing_twice_keeps_first_time(client, repo):
    login()
    first = client.post("/consent", json=OK).json()["agreed_at"]
    again = client.post("/consent", json=OK).json()["agreed_at"]
    assert first == again and len(repo.consents) == 1


def test_agreement_to_old_version_does_not_count(client, repo):
    login()
    repo.add_consent("user-1", "2000-01-01")
    assert client.get("/consent").json()["agreed"] is False


def test_consent_is_per_account(client):
    login("user-1")
    client.post("/consent", json=OK)
    login("user-2")
    assert client.get("/consent").json()["agreed"] is False


def test_user_id_comes_from_login_not_body(client, repo):
    login("user-1")
    client.post("/consent", json={**OK, "user_id": "someone-else"})
    assert [c["user_id"] for c in repo.consents] == ["user-1"]


def test_withdraw_deletes_only_my_consent_and_usage(client, repo):
    login("user-1")
    client.post("/consent", json=OK)
    repo.add_chat_usage("user-1", "server")
    login("user-2")
    client.post("/consent", json=OK)
    repo.add_chat_usage("user-2", "server")
    anon = {"anon_hash": "a" * 64, "ip_hash": "b" * 64}
    repo.add_chat_usage(anon, "server")

    login("user-1")
    assert client.delete("/consent").json() == {"deleted": True}
    assert [c["user_id"] for c in repo.consents] == ["user-2"]
    assert [r.get("user_id") for r in repo.chat_rows if "user_id" in r] == ["user-2"]
    assert any(r.get("anon_hash") for r in repo.chat_rows)  # 로그인 안 한 사람의 기록은 건드리지 않음
    assert client.get("/consent").json()["agreed"] is False


def test_chat_needs_consent_for_logged_in_only(client):
    login()
    res = client.post("/chat", json={"message": "함덕 어때요?"})
    assert res.status_code == 403 and res.json()["detail"]["code"] == "consent_required"
    client.post("/consent", json=OK)
    assert client.post("/chat", json={"message": "함덕 어때요?"}).status_code == 200
    # 로그인 안 한 사람은 동의 대상이 아님
    main.app.dependency_overrides.pop(get_current_user, None)
    main.app.dependency_overrides.pop(get_optional_user, None)
    assert client.post("/chat", json={"message": "함덕 어때요?"}, headers={"X-Anon-Id": "anon-1234567890abcdef"}).status_code == 200


def test_db_failure_gives_503_not_agreed(client, repo):
    def broken(*a, **kw):
        raise RuntimeError("표 없음")

    repo.get_consent = broken
    login()
    assert client.get("/consent").status_code == 503
    assert client.post("/chat", json={"message": "a"}).status_code == 503


def test_policy_doc_has_the_same_version():
    from pathlib import Path

    doc = (Path(__file__).parents[2] / "docs" / "privacy-policy.md").read_text(encoding="utf-8")
    assert f"**버전**: {V}" in doc
