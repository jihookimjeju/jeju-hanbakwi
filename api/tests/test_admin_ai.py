"""관리자 — AI 에게 시키기. docs/api.md 의 POST /admin/ai/plan · /admin/ai/apply 약속.

Gemini 는 부르지 않고 chat.get_ask 를 가짜로 바꿔 끼웁니다.
"""

import json

import pytest

import main
from auth import get_current_user
from config import settings
from schemas import User
from services import admin_ai, chat

ADMIN = "boss@example.com"
NEW = {"num": 41, "name": "김녕해수욕장", "kind": "해변", "area": "동쪽", "gugun_nm": "제주시", "lat": 33.557, "lng": 126.759}


@pytest.fixture(autouse=True)
def setup(monkeypatch):
    chat.reset_cache()
    monkeypatch.setattr(settings, "admin_emails", [ADMIN])
    monkeypatch.setattr(settings, "gemini_api_key", "server-test-key")
    yield
    for dep in (get_current_user, chat.get_ask):
        main.app.dependency_overrides.pop(dep, None)
    chat.reset_cache()


def login(email=ADMIN):
    main.app.dependency_overrides[get_current_user] = lambda: User(id="u-1", email=email)


def ai_says(answer):
    """가짜 AI. answer 가 dict 면 JSON 글로, 글이면 그대로. 받은 지시도 기억해 둡니다."""
    seen = {}

    def ask(system, history, message, api_key):
        seen.update(system=system, message=message, api_key=api_key)
        return answer if isinstance(answer, str) else json.dumps(answer, ensure_ascii=False)

    main.app.dependency_overrides[chat.get_ask] = lambda: ask
    return seen


# ---------------------------------------------------------------- 문지기

def test_login_and_admin_required(client):
    body = {"instruction": "정리해 줘"}
    assert client.post("/admin/ai/plan", json=body).status_code == 401
    assert client.post("/admin/ai/apply", json={"changes": [{"action": "delete", "id": "dodu"}]}).status_code == 401
    login("someone@example.com")
    assert client.post("/admin/ai/plan", json=body).status_code == 403
    assert client.post("/admin/ai/apply", json={"changes": [{"action": "delete", "id": "dodu"}]}).status_code == 403


def test_no_gemini_key_is_503(client, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "")
    login()
    assert client.post("/admin/ai/plan", json={"instruction": "정리해 줘"}).status_code == 503


# ---------------------------------------------------------------- 미리 보기 (DB 는 그대로)

def test_plan_previews_without_touching_db(client, repo):
    login()
    seen = ai_says({"summary": "함덕 소개를 짧게", "changes": [{"action": "update", "id": "hamdeok", "fields": {"one_liner": "옥빛 바다"}, "reason": "짧게"}]})
    body = client.post("/admin/ai/plan", json={"instruction": "함덕 소개 짧게"}).json()
    assert body["summary"] == "함덕 소개를 짧게"
    assert body["changes"] == [{"action": "update", "id": "hamdeok", "fields": {"one_liner": "옥빛 바다"}, "reason": "짧게"}]
    assert body["dropped"] == []
    assert repo.get_coast_spot("hamdeok")["one_liner"] == "함덕해수욕장 한 줄 소개"  # 아직 안 바뀜
    assert "hamdeok" in seen["system"] and seen["message"] == "함덕 소개 짧게"  # DB 목록을 AI 에게 줌
    assert seen["api_key"] == "server-test-key"


def test_plan_drops_bad_changes_with_reasons(client):
    login()
    ai_says({"summary": "여러 개", "changes": [
        {"action": "update", "id": "nowhere", "fields": {"name": "x"}},                 # 없는 장소
        {"action": "delete", "id": "ghost"},                                             # 없는 장소
        {"action": "create", "id": "hamdeok", "fields": NEW},                            # 이미 있는 id
        {"action": "update", "id": "bomok", "fields": {"image_url": "https://x/y.jpg"}},  # 사진은 AI 금지
        {"action": "update", "id": "bomok", "fields": {"lat": 37.5}},                    # 제주 밖
        {"action": "update", "id": "bomok", "fields": {}},                               # 바꿀 칸 없음
        {"action": "rename", "id": "bomok"},                                             # 모르는 할 일
        {"action": "create", "id": "gimnyeong", "fields": {**NEW, "link_addr": "javascript:alert(1)"}},
        {"action": "create", "id": "gimnyeong", "fields": NEW},                          # 이것만 통과
    ]})
    body = client.post("/admin/ai/plan", json={"instruction": "정리"}).json()
    assert [c["id"] for c in body["changes"]] == ["gimnyeong"]
    whys = [d["why"] for d in body["dropped"]]
    assert len(whys) == 8
    assert whys[0] == "없는 장소예요" and whys[2] == "이미 있는 id 예요"
    assert "image_url" in whys[3] and "lat" in whys[4] and whys[5] == "바꿀 칸이 없어요"


def test_plan_reads_json_inside_code_fence_and_502_on_garbage(client):
    login()
    ai_says('```json\n{"summary": "ok", "changes": [{"action": "delete", "id": "dodu", "reason": "중복"}]}\n```')
    assert client.post("/admin/ai/plan", json={"instruction": "도두 지워"}).json()["changes"][0]["id"] == "dodu"
    ai_says("죄송해요, 잘 모르겠어요")
    assert client.post("/admin/ai/plan", json={"instruction": "정리"}).status_code == 502


def test_plan_ai_error_is_502(client):
    login()

    def broken(system, history, message, api_key):
        raise RuntimeError("busy")

    main.app.dependency_overrides[chat.get_ask] = lambda: broken
    assert client.post("/admin/ai/plan", json={"instruction": "정리"}).status_code == 502


def test_plan_keeps_at_most_20(client):
    login()
    ai_says({"summary": "많이", "changes": [{"action": "update", "id": "hamdeok", "fields": {"one_liner": str(i)}} for i in range(30)]})
    body = client.post("/admin/ai/plan", json={"instruction": "정리"}).json()
    assert len(body["changes"]) == 20


# ---------------------------------------------------------------- 반영

def test_apply_runs_chosen_changes_and_reports_each(client, repo):
    login()
    body = client.post("/admin/ai/apply", json={"changes": [
        {"action": "update", "id": "hamdeok", "fields": {"one_liner": "옥빛 바다"}},
        {"action": "create", "id": "gimnyeong", "fields": NEW},
        {"action": "delete", "id": "dodu"},
        {"action": "delete", "id": "dodu"},                                   # 바로 위에서 지워져 실패
        {"action": "update", "id": "bomok", "fields": {"image_credit": "x"}},  # 다시 검사해서 막음
    ]}).json()
    assert [r["ok"] for r in body["results"]] == [True, True, True, False, False]
    assert body["results"][3]["error"] == "없는 장소예요"
    assert repo.get_coast_spot("hamdeok")["one_liner"] == "옥빛 바다"
    assert repo.get_coast_spot("gimnyeong")["source"] == "admin"
    assert repo.get_coast_spot("dodu") is None


def test_apply_limits(client):
    login()
    assert client.post("/admin/ai/apply", json={"changes": []}).status_code == 422
    many = [{"action": "delete", "id": "dodu"}] * 21
    assert client.post("/admin/ai/apply", json={"changes": many}).status_code == 422


def test_system_prompt_lists_rules_and_spots():
    text = admin_ai.system_prompt([{"id": "hamdeok", "name": "함덕해수욕장"}])
    assert "JSON" in text and "image_" in text and "hamdeok" in text
