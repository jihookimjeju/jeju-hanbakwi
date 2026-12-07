"""관리자: 해안 장소 목록 · 검색 · 추가 · 고치기 · 지우기. docs/api.md 의 /admin 약속."""

import pytest

import main
from auth import get_current_user, is_admin
from config import settings
from schemas import User
from services import chat

ADMIN = "boss@example.com"
NEW = {"id": "gimnyeong", "num": 3, "name": "김녕해수욕장", "kind": "해변", "area": "동쪽", "gugun_nm": "제주시", "lat": 33.557, "lng": 126.759}


@pytest.fixture(autouse=True)
def setup(monkeypatch):
    monkeypatch.setattr(settings, "admin_emails", [ADMIN])
    yield
    main.app.dependency_overrides.pop(get_current_user, None)


def login(email):
    main.app.dependency_overrides[get_current_user] = lambda: User(id="u-1", email=email)


# ---------------------------------------------------------------- 문지기

def test_is_admin_compares_email_ignoring_case():
    assert is_admin(User(id="1", email="Boss@Example.com"))
    assert not is_admin(User(id="1", email="other@example.com"))
    assert not is_admin(User(id="1", email=None))


def test_not_logged_in_gets_401(client):
    assert client.get("/admin/me").status_code == 401
    assert client.get("/admin/coast/spots").status_code == 401
    assert client.post("/admin/coast/spots", json=NEW).status_code == 401
    assert client.patch("/admin/coast/spots/hamdeok", json={"name": "x"}).status_code == 401
    assert client.delete("/admin/coast/spots/hamdeok").status_code == 401


def test_normal_user_gets_403_and_nothing_changes(client, repo):
    login("someone@example.com")
    assert client.get("/admin/me").json() == {"email": "someone@example.com", "admin": False}
    assert client.get("/admin/coast/spots").status_code == 403
    assert client.post("/admin/coast/spots", json=NEW).status_code == 403
    assert client.patch("/admin/coast/spots/hamdeok", json={"name": "x"}).status_code == 403
    assert client.delete("/admin/coast/spots/hamdeok").status_code == 403
    assert repo.count_coast_spots() == 6
    assert repo.get_coast_spot("hamdeok")["name"] == "함덕해수욕장"


def test_no_admin_emails_means_nobody_is_admin(client, monkeypatch):
    monkeypatch.setattr(settings, "admin_emails", [])
    login(ADMIN)
    assert client.get("/admin/coast/spots").status_code == 403


# ---------------------------------------------------------------- 목록 · 검색

def test_admin_lists_in_round_order(client):
    login(ADMIN)
    assert client.get("/admin/me").json()["admin"] is True
    body = client.get("/admin/coast/spots").json()
    assert body["total"] == 6
    assert [s["area"] for s in body["items"]][:2] == ["북쪽", "북쪽"]


def test_search_by_name_story_and_filters(client):
    login(ADMIN)
    assert [s["id"] for s in client.get("/admin/coast/spots", params={"q": "함덕"}).json()["items"]] == ["hamdeok"]
    assert [s["id"] for s in client.get("/admin/coast/spots", params={"q": "돌고래"}).json()["items"]] == ["sindo"]
    assert [s["id"] for s in client.get("/admin/coast/spots", params={"q": "HYEOP"}).json()["items"]] == ["hyeopjae"]
    assert client.get("/admin/coast/spots", params={"q": "포구", "area": "남쪽"}).json()["total"] == 1
    assert client.get("/admin/coast/spots", params={"q": "없는곳"}).json() == {"items": [], "total": 0, "next_cursor": None}
    assert client.get("/admin/coast/spots", params={"area": "위쪽"}).status_code == 422


def test_admin_cursor_paging_keeps_round_order_and_total(client):
    login(ADMIN)
    first = client.get("/admin/coast/spots", params={"size": 4}).json()
    assert first["total"] == 6 and len(first["items"]) == 4
    assert first["next_cursor"] == "2:9:bomok"  # 함덕(북1) · 도두(북16) · 성산(동5) · 보목(남9) — 마지막이 보목
    second = client.get("/admin/coast/spots", params={"size": 4, "cursor": first["next_cursor"]}).json()
    assert second["next_cursor"] is None and second["total"] == 6
    ids = [s["id"] for s in first["items"] + second["items"]]
    assert ids == [s["id"] for s in client.get("/admin/coast/spots").json()["items"]]  # 나눠 받아도 한 번에 받은 것과 같음


def test_admin_cursor_survives_deleting_the_cursor_spot(client):
    login(ADMIN)
    first = client.get("/admin/coast/spots", params={"size": 3}).json()
    last_id = first["items"][-1]["id"]
    client.delete(f"/admin/coast/spots/{last_id}")  # 커서가 가리키던 장소가 지워져도
    rest = client.get("/admin/coast/spots", params={"size": 10, "cursor": first["next_cursor"]}).json()
    assert len(rest["items"]) == 3 and last_id not in [s["id"] for s in rest["items"]]


def test_admin_cursor_with_search_and_bad_cursor(client):
    login(ADMIN)
    body = client.get("/admin/coast/spots", params={"q": "포구", "size": 1}).json()
    assert body["total"] == 2 and len(body["items"]) == 1 and body["next_cursor"]
    nxt = client.get("/admin/coast/spots", params={"q": "포구", "size": 1, "cursor": body["next_cursor"]}).json()
    assert nxt["next_cursor"] is None and nxt["items"][0]["id"] != body["items"][0]["id"]
    assert client.get("/admin/coast/spots", params={"cursor": "아무거나"}).status_code == 422
    assert client.get("/admin/coast/spots", params={"size": 51}).status_code == 422


# ---------------------------------------------------------------- 추가 · 고치기 · 지우기

def test_create_then_shows_on_public_map(client):
    login(ADMIN)
    res = client.post("/admin/coast/spots", json=NEW)
    assert res.status_code == 201
    assert res.json()["source"] == "admin" and res.json()["view_only"] is None
    assert client.get("/coast/spots/gimnyeong").json()["name"] == "김녕해수욕장"
    assert client.post("/admin/coast/spots", json=NEW).status_code == 409


@pytest.mark.parametrize("bad", [
    {"id": "Gim Nyeong"},          # 대문자 · 빈칸
    {"lat": 37.5},                 # 서울 — 제주 밖
    {"kind": "카페"},
    {"link_addr": "javascript:alert(1)"},
    {"image_url": "http://x.com/a.jpg"},
])
def test_create_rejects_bad_values(client, bad):
    login(ADMIN)
    assert client.post("/admin/coast/spots", json={**NEW, **bad}).status_code == 422


def test_update_only_sent_fields_and_blank_becomes_null(client, repo):
    login(ADMIN)
    res = client.patch("/admin/coast/spots/bomok", json={"one_liner": "  새 소개  ", "view_only": "", "plogging": True})
    assert res.status_code == 200
    spot = res.json()
    assert spot["one_liner"] == "새 소개" and spot["view_only"] is None and spot["plogging"] is True
    assert spot["name"] == "보목포구"  # 안 보낸 칸은 그대로
    # 꼭 있어야 하는 칸에 null 을 보내도 지워지지 않음
    assert client.patch("/admin/coast/spots/bomok", json={"name": None}).json()["name"] == "보목포구"
    assert client.patch("/admin/coast/spots/nowhere", json={"name": "x"}).status_code == 404
    assert client.patch("/admin/coast/spots/bomok", json={"lng": 130}).status_code == 422


def test_delete(client, repo):
    login(ADMIN)
    assert client.delete("/admin/coast/spots/dodu").json() == {"deleted": "dodu"}
    assert client.get("/coast/spots/dodu").status_code == 404
    assert client.delete("/admin/coast/spots/dodu").status_code == 404


def test_changes_clear_chat_spot_cache(client, repo):
    login(ADMIN)
    chat.reset_cache()  # 앞 테스트가 기억시킨 목록을 비우고 시작
    assert any(s["id"] == "dodu" for s in chat.load_spots(repo))
    client.delete("/admin/coast/spots/dodu")
    assert not any(s["id"] == "dodu" for s in chat.load_spots(repo))
