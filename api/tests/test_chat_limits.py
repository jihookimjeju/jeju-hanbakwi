"""풍덩이 로그인 · 무료 3번 · 내 키 · 호출 막기. docs/api.md 의 POST /chat · /chat/usage · /chat/key-check 약속."""

from datetime import datetime, timedelta, timezone

import httpx
import pytest

import main
from auth import get_current_user, get_optional_user
from config import settings
from schemas import User
from repo import get_repo
from services import chat, chat_limits, consent

USER_KEY = "AIzaUserOwnKey_1234567890abcdef"


@pytest.fixture(autouse=True)
def setup(monkeypatch):
    """서버 키가 있는 상태 + 가짜 Gemini. 테스트마다 캐시를 비웁니다."""
    chat.reset_cache()
    monkeypatch.setattr(settings, "gemini_api_key", "server-test-key")
    calls = []

    def fake_ask(system, history, message, api_key):
        calls.append(api_key)
        return "함덕해수욕장 좋아요"

    main.app.dependency_overrides[chat.get_ask] = lambda: fake_ask
    yield calls
    main.app.dependency_overrides.pop(chat.get_ask, None)
    main.app.dependency_overrides.pop(get_current_user, None)
    main.app.dependency_overrides.pop(get_optional_user, None)
    chat.reset_cache()


def login(user_id="user-1", agreed=True):
    """로그인한 사람으로 부릅니다. 기본은 지금 방침에 동의한 사람(동의 안 한 경우는 test_consent.py)."""
    main.app.dependency_overrides[get_current_user] = lambda: User(id=user_id)
    main.app.dependency_overrides[get_optional_user] = lambda: User(id=user_id)
    if agreed:
        main.app.dependency_overrides[get_repo]().add_consent(user_id, consent.CONSENT_VERSION)


def ask(client, key=None):
    headers = {"X-Gemini-Key": key} if key else {}
    return client.post("/chat", json={"message": "함덕 어때요?"}, headers=headers)


def test_key_check_needs_login(client):
    assert client.post("/chat/key-check").status_code == 401


def test_bad_token_is_rejected(client, monkeypatch):
    monkeypatch.setattr("auth.verify_token", lambda token: None)
    res = client.post("/chat", json={"message": "a"}, headers={"Authorization": "Bearer fake-token"})
    assert res.status_code == 401


def test_three_free_then_needs_own_key(client, repo, setup):
    login()
    lefts = [ask(client).json()["free_left"] for _ in range(3)]
    assert lefts == [2, 1, 0]
    assert setup == ["server-test-key"] * 3
    # 1분 5번에 걸리지 않게 앞선 기록을 1분 전으로 옮깁니다
    for row in repo.chat_rows:
        row["created_at"] = (datetime.now(timezone.utc) - timedelta(minutes=2)).isoformat()
    res = ask(client)
    assert res.status_code == 402 and res.json()["detail"]["code"] == "free_used_up"
    # 내 키를 넣으면 계속 — 무료 횟수는 쓰지 않음
    body = ask(client, USER_KEY).json()
    assert body["key_source"] == "user" and body["free_left"] == 0
    assert setup[-1] == USER_KEY
    assert client.get("/chat/usage").json() == {"free_limit": 3, "free_used": 3, "free_left": 0}


def test_free_count_is_per_account(client):
    login("user-1")
    ask(client)
    login("user-2")
    assert client.get("/chat/usage").json()["free_left"] == 3


def test_guide_answer_does_not_use_free(client, setup):
    def broken(system, history, message, api_key):
        raise httpx.ConnectError("끊김")

    main.app.dependency_overrides[chat.get_ask] = lambda: broken
    login()
    body = ask(client).json()
    assert body["mode"] == "guide" and body["key_source"] == "none" and body["free_left"] == 3


def test_no_server_key_gives_guide_without_counting(client, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "")
    login()
    body = ask(client).json()
    assert body["key_source"] == "none" and body["free_left"] == 3


def test_per_minute_limit(client, repo):
    login()
    for _ in range(chat_limits.PER_MINUTE):
        repo.add_chat_usage("user-1", "user")
    res = ask(client, USER_KEY)
    assert res.status_code == 429 and "1분" in res.json()["detail"]


def test_per_day_limit_uses_korea_date(client, repo):
    login()
    today = chat_limits.korea_today_start(datetime.now(timezone.utc))
    for i in range(chat_limits.PER_DAY):
        repo.add_chat_usage("user-1", "user", created_at=(today + timedelta(seconds=i)).isoformat())
    res = ask(client, USER_KEY)
    assert res.status_code == 429 and "하루" in res.json()["detail"]


def test_yesterday_does_not_count_for_today(repo):
    today = chat_limits.korea_today_start(datetime.now(timezone.utc))
    for _ in range(chat_limits.PER_DAY):
        repo.add_chat_usage("user-1", "user", created_at=(today - timedelta(minutes=5)).isoformat())
    chat_limits.check_rate(repo, {"user_id": "user-1"})  # 오류 없음


def test_bad_key_shape_and_rejected_key(client, setup):
    login()
    res = ask(client, "short-key")
    assert res.status_code == 400 and res.json()["detail"]["code"] == "bad_key"

    def rejects(system, history, message, api_key):
        req = httpx.Request("POST", "https://x")
        raise httpx.HTTPStatusError("400", request=req, response=httpx.Response(400, request=req))

    main.app.dependency_overrides[chat.get_ask] = lambda: rejects
    res = ask(client, USER_KEY)
    assert res.status_code == 400 and res.json()["detail"]["code"] == "bad_key"


def test_keys_are_never_recorded(client, repo):
    login()
    ask(client)
    ask(client, USER_KEY)
    text = str(repo.chat_rows)
    assert USER_KEY not in text and "server-test-key" not in text
    assert [r["key_source"] for r in repo.chat_rows] == ["server", "user"]


def test_count_failure_blocks_with_503(client, repo):
    def broken(*a, **kw):
        raise RuntimeError("표 없음")

    repo.count_chat_usage = broken
    login()
    assert ask(client).status_code == 503


def test_key_check(client, monkeypatch):
    login()
    seen = []

    def fake_get(url, params, headers, timeout):
        seen.append(headers["x-goog-api-key"])
        code = 200 if headers["x-goog-api-key"] == USER_KEY else 400
        return httpx.Response(code, request=httpx.Request("GET", url))

    monkeypatch.setattr(chat_limits.httpx, "get", fake_get)
    assert client.post("/chat/key-check", headers={"X-Gemini-Key": USER_KEY}).json() == {"valid": True}
    assert client.post("/chat/key-check", headers={"X-Gemini-Key": "AIzaWrongKey_000000000000"}).json() == {"valid": False}
    assert client.post("/chat/key-check", headers={"X-Gemini-Key": "short"}).json() == {"valid": False}
    assert len(seen) == 2  # 모양이 틀린 키는 Gemini 에 보내지도 않음


# ---------------------------------------------------------------- 로그인 없이 무료 3번

ANON_A = "anon-aaaaaaaaaaaaaaaa"
ANON_B = "anon-bbbbbbbbbbbbbbbb"


def anon_ask(client, anon_id=ANON_A, ip="1.2.3.4", key=None):
    headers = {"X-Anon-Id": anon_id, "X-Forwarded-For": f"{ip}, 10.0.0.1"}
    if key:
        headers["X-Gemini-Key"] = key
    return client.post("/chat", json={"message": "함덕 어때요?"}, headers=headers)


def age_rows(repo):
    """1분 5번에 걸리지 않게 앞선 기록을 2분 전으로 옮깁니다."""
    for row in repo.chat_rows:
        row["created_at"] = (datetime.now(timezone.utc) - timedelta(minutes=2)).isoformat()


def test_anonymous_gets_three_free_then_402(client, repo, setup):
    lefts = [anon_ask(client).json()["free_left"] for _ in range(3)]
    assert lefts == [2, 1, 0] and setup == ["server-test-key"] * 3
    age_rows(repo)
    res = anon_ask(client)
    assert res.status_code == 402
    detail = res.json()["detail"]
    assert detail["code"] == "free_used_up" and "로그인" in detail["message"]
    usage = client.get("/chat/usage", headers={"X-Anon-Id": ANON_A, "X-Forwarded-For": "1.2.3.4"}).json()
    assert usage == {"free_limit": 3, "free_used": 3, "free_left": 0}


def test_new_anon_id_on_same_ip_is_still_blocked(client, repo):
    for _ in range(3):
        anon_ask(client, ANON_A, "1.2.3.4")
    age_rows(repo)
    assert anon_ask(client, ANON_B, "1.2.3.4").status_code == 402


def test_same_anon_id_on_new_ip_is_still_blocked(client, repo):
    for _ in range(3):
        anon_ask(client, ANON_A, "1.2.3.4")
    age_rows(repo)
    assert anon_ask(client, ANON_A, "5.6.7.8").status_code == 402


def test_other_person_is_not_affected(client, repo):
    for _ in range(3):
        anon_ask(client, ANON_A, "1.2.3.4")
    assert anon_ask(client, ANON_B, "5.6.7.8").json()["free_left"] == 2


def test_anonymous_with_own_key_does_not_use_free(client, setup):
    body = anon_ask(client, key=USER_KEY).json()
    assert body["key_source"] == "user" and body["free_left"] == 3 and setup == [USER_KEY]


def test_login_after_anonymous_gets_own_three(client, repo):
    for _ in range(3):
        anon_ask(client)
    age_rows(repo)
    login("user-1")
    assert anon_ask(client).json()["free_left"] == 2  # 익명으로 쓴 3번과 합치지 않음


def test_anonymous_rate_limit_per_ip(client, repo):
    for i in range(chat_limits.PER_MINUTE):
        anon_ask(client, f"anon-{i:016d}", "1.2.3.4", key=USER_KEY)
    res = anon_ask(client, ANON_B, "1.2.3.4", key=USER_KEY)
    assert res.status_code == 429


def test_raw_ip_and_anon_id_are_never_stored(client, repo):
    anon_ask(client, ANON_A, "1.2.3.4")
    row = repo.chat_rows[0]
    assert "user_id" not in row and len(row["ip_hash"]) == 64 and len(row["anon_hash"]) == 64
    assert "1.2.3.4" not in str(repo.chat_rows) and ANON_A not in str(repo.chat_rows)


def test_bad_anon_id_falls_back_to_ip_only(client, repo):
    anon_ask(client, "short", "1.2.3.4")
    assert "anon_hash" not in repo.chat_rows[0] and "ip_hash" in repo.chat_rows[0]


def test_client_ip_uses_first_forwarded_value():
    assert chat_limits.client_ip("9.9.9.9, 10.0.0.1", "127.0.0.1") == "9.9.9.9"
    assert chat_limits.client_ip(None, "127.0.0.1") == "127.0.0.1"
    assert chat_limits.client_ip("", None) == "unknown"
