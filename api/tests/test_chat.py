"""풍덩이 챗봇 (POST /chat). 진짜 Gemini 대신 가짜 '묻기' 함수를 끼워 docs/api.md 약속을 확인합니다."""

import httpx
import pytest

import main
from auth import get_current_user
from config import settings
from schemas import User
from services import chat
from services import chat_knowledge as K


@pytest.fixture(autouse=True)
def fresh_cache():
    """테스트마다 기억해 둔 장소 · 붐빈 모델을 비웁니다."""
    chat.reset_cache()
    yield
    chat.reset_cache()


@pytest.fixture(autouse=True)
def logged_in():
    """이 파일의 주소 테스트는 로그인한 사람으로 부릅니다. (로그인 · 횟수 검사는 test_chat_limits.py)"""
    main.app.dependency_overrides[get_current_user] = lambda: User(id="user-1", email="a@example.com")
    yield
    main.app.dependency_overrides.pop(get_current_user, None)


@pytest.fixture
def use_ask(monkeypatch):
    """가짜 Gemini 를 끼웁니다. 받은 것(지시 · 대화)을 calls 에 남겨 확인합니다."""
    calls = []

    def install(answer=None, error=None):
        monkeypatch.setattr(settings, "gemini_api_key", "server-test-key")  # 서버 키가 있어야 무료 횟수로 AI 를 부름

        def fake_ask(system, history, message, api_key):
            calls.append({"system": system, "history": history, "message": message, "api_key": api_key})
            if error:
                raise error
            return answer

        main.app.dependency_overrides[chat.get_ask] = lambda: fake_ask
        return calls

    yield install
    main.app.dependency_overrides.pop(chat.get_ask, None)


def test_ai_answer_gets_spots_and_links_from_db(client, use_ask):
    calls = use_ask("신도포구 · 노을해안로에서 돌고래를 멀리서 바라봐요. 그다음 협재해수욕장에서 비양도를 봐요. 배는 공식 링크에서 확인하세요.")
    body = client.post("/chat", json={"message": "서쪽 바다 코스 짜 줘. 배도 타요?"}).json()
    assert body["mode"] == "ai"
    # 답에 나온 순서대로, DB 에 있는 곳만
    assert [s["id"] for s in body["spots"]] == ["sindo", "hyeopjae"]
    urls = [link["url"] for link in body["links"]]
    assert K.SPOT_LINKS["sindo"][0]["url"] in urls
    assert any("komsa.or.kr" in u for u in urls)  # '배' → 운항현황
    assert len(body["links"]) <= chat.MAX_LINKS
    # 지시 맨 위에 트윈쉽스 안전 문구 3개, 그리고 DB 장소 이름
    system = calls[0]["system"]
    for rule in K.SAFETY_RULES:
        assert rule in system
    assert system.index(K.SAFETY_RULES[0]) < system.index("장소 목록")
    assert "협재해수욕장" in system and "성산일출봉" in system


def test_history_is_passed_and_limited(client, use_ask):
    calls = use_ask("네")
    history = [{"role": "user", "text": "안녕"}, {"role": "bot", "text": "반가워요"}]
    client.post("/chat", json={"message": "줍깅", "history": history})
    assert calls[0]["history"] == history
    too_long = [{"role": "user", "text": "a"}] * 11
    assert client.post("/chat", json={"message": "a", "history": too_long}).status_code == 422


def test_made_up_place_is_not_returned(client, use_ask):
    use_ask("우도 서빈백사에 가 보세요.")  # 우도는 우리 자료에 없음
    body = client.post("/chat", json={"message": "추천해 줘"}).json()
    assert body["spots"] == []


def test_gemini_error_falls_back_to_guide(client, use_ask):
    use_ask(error=httpx.ConnectError("끊김"))
    body = client.post("/chat", json={"message": "줍깅하고 쓰레기는 어디에 버려요?"}).json()
    assert body["mode"] == "guide"
    assert "버리는 곳" in body["answer"] and "공식 링크에서 확인하세요" in body["answer"]


def test_no_key_uses_guide(client):
    assert settings.gemini_api_key == ""  # conftest 가 비움
    body = client.post("/chat", json={"message": "함덕에서 뭐 해요? 해녀도 궁금해요"}).json()
    assert body["mode"] == "guide"
    assert body["spots"] == [{"id": "hamdeok", "name": "함덕해수욕장"}]
    assert "유네스코" in body["answer"]  # 해녀 자료
    assert any("haenyeo" in link["url"] for link in body["links"])


def test_guide_months_and_leisure():
    spots = [{"id": "woljeong", "name": "월정리해변"}, {"id": "jungmun", "name": "중문색달해변"}]
    assert "봄 · 가을" in chat.guide_answer("몇 월에 가면 좋아요?", spots)
    leisure = chat.guide_answer("해양레저 하고 싶어요", spots)
    assert "월정리해변: 투명카약" in leisure and "중문색달해변: 서핑" in leisure


def test_guide_area_and_plogging_spots():
    spots = [
        {"id": "woljeong", "name": "월정리해변", "area": "동쪽", "plogging": True},
        {"id": "jungmun", "name": "중문색달해변", "area": "남쪽", "plogging": True},
    ]
    east = chat.guide_answer("동쪽 바다 레저 코스", spots)
    assert "월정리해변" in east and "중문색달해변" not in east
    assert "줍깅하기 좋은 곳: 월정리해변, 중문색달해변" in chat.guide_answer("플로깅 어디서 해요?", spots)


def test_topic_links_follow_the_question_not_the_boilerplate(client):
    body = client.post("/chat", json={"message": "해녀 이야기 들려줘"}).json()
    labels = [link["label"] for link in body["links"]]
    assert "제주해녀박물관" in labels
    assert not any("운항현황" in label for label in labels)  # 답 끝의 '운항 · 요금 …' 문구 때문에 붙지 않음


def test_db_down_still_answers(client, repo, use_ask):
    def broken(**_):
        raise RuntimeError("DB 꺼짐")

    repo.list_coast_spots = broken
    use_ask("줍깅은 장갑부터 챙겨요.")
    body = client.post("/chat", json={"message": "줍깅"}).json()
    assert body["mode"] == "ai" and body["spots"] == []


def test_find_spots_does_not_mistake_four_seasons():
    spots = [{"id": "sagye", "name": "사계 해안 (형제섬)"}]
    assert chat.find_spots("사계절 내내 좋아요", spots) == []
    assert chat.find_spots("형제섬 일출", spots) == [{"id": "sagye", "name": "사계 해안 (형제섬)"}]


def test_bad_message_is_rejected(client):
    assert client.post("/chat", json={"message": ""}).status_code == 422
    assert client.post("/chat", json={"message": "가" * 501}).status_code == 422


def test_knowledge_has_no_times_or_prices():
    """운항 시간 · 요금은 자료에 적지 않습니다 (지어내지 않기)."""
    import re

    text = " ".join([*(" ".join(v) for v in K.ACTIVITIES.values()), K.CLEANUP, K.HAENYEO, K.SPRING, K.SEASONS])
    assert not re.search(r"\d+\s*원|\d+시\b|\d+:\d\d", text)


def test_ask_gemini_sends_key_in_header_not_url(monkeypatch):
    seen = {}

    def fake_post(url, headers, json, timeout):
        seen.update(url=url, headers=headers, json=json)
        return httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={"candidates": [{"content": {"parts": [{"text": "생각", "thought": True}, {"text": "**함덕** 좋아요"}]}}]},
        )

    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    monkeypatch.setattr(chat.httpx, "post", fake_post)
    out = chat.ask_gemini("지시", [{"role": "bot", "text": "안녕"}], "질문", "test-key")
    assert out == "함덕 좋아요"  # 생각(thought)은 빼고, ** 는 지움
    assert "test-key" not in seen["url"] and seen["headers"]["x-goog-api-key"] == "test-key"
    assert [c["role"] for c in seen["json"]["contents"]] == ["model", "user"]


def test_busy_model_falls_back_to_second_model(monkeypatch):
    tried = []

    def fake_post(url, headers, json, timeout):
        tried.append(url.split("/models/")[1].split(":")[0])
        req = httpx.Request("POST", url)
        if len(tried) == 1:
            return httpx.Response(503, request=req, json={"error": {"status": "UNAVAILABLE"}})
        return httpx.Response(200, request=req, json={"candidates": [{"content": {"parts": [{"text": "예비 답"}]}}]})

    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    monkeypatch.setattr(settings, "gemini_model", "main-model")
    monkeypatch.setattr(settings, "gemini_fallback_model", "spare-model")
    monkeypatch.setattr(chat.httpx, "post", fake_post)
    assert chat.ask_gemini("지시", [], "질문", "test-key") == "예비 답"
    assert tried == ["main-model", "spare-model"]
    # 방금 붐빈 모델은 잠시 건너뛰어 바로 예비 모델에 묻습니다 (503 기다리는 몇 초를 아낌)
    chat.ask_gemini("지시", [], "또 질문", "test-key")
    assert tried == ["main-model", "spare-model", "spare-model"]


def test_timeout_also_falls_back_to_second_model(monkeypatch):
    # 붐빈 모델이 503 대신 답 없이 붙잡고 있다가 시간 초과로 끝나는 경우도 예비 모델로
    tried = []

    def fake_post(url, headers, json, timeout):
        tried.append(url.split("/models/")[1].split(":")[0])
        if len(tried) == 1:
            raise httpx.ReadTimeout("늦음")
        return httpx.Response(200, request=httpx.Request("POST", url), json={"candidates": [{"content": {"parts": [{"text": "예비 답"}]}}]})

    monkeypatch.setattr(settings, "gemini_model", "main-model")
    monkeypatch.setattr(settings, "gemini_fallback_model", "spare-model")
    monkeypatch.setattr(chat.httpx, "post", fake_post)
    assert chat.ask_gemini("지시", [], "질문", "test-key") == "예비 답"
    assert tried == ["main-model", "spare-model"]


def test_spots_are_remembered_and_db_failure_is_not_retried_every_time():
    class CountingRepo:
        calls = 0
        broken = True

        def list_coast_spots(self):
            self.calls += 1
            if self.broken:
                raise RuntimeError("DB 꺼짐")
            return [{"id": "hamdeok", "name": "함덕해수욕장"}]

    repo = CountingRepo()
    assert chat.load_spots(repo) == [] and chat.load_spots(repo) == []
    assert repo.calls == 1  # 꺼진 DB 를 매번 기다리지 않음
    chat.reset_cache()
    repo.broken = False
    chat.load_spots(repo)
    assert chat.load_spots(repo)[0]["id"] == "hamdeok" and repo.calls == 2


def test_guide_spring_topic_and_place_activities():
    spots = [{"id": "gwakji", "name": "곽지해수욕장"}, {"id": "jocheon", "name": "조천포구"}]
    body = chat.guide_answer("용천수가 뭐예요?", spots)
    assert "산물" in body and "현장 안내" in body and "공식 링크에서 확인하세요" in body
    assert "과물노천탕" in chat.guide_answer("곽지에서 뭐 해요?", spots)
    assert "조근돈지물" in chat.guide_answer("조천 연북정 어때요?", spots)


def test_spring_knowledge_does_not_promise_drinking_or_opening():
    """마셔도 되는지 · 개방 여부는 자료에 없으니 현장 안내로 미룬다 (지어내지 않기)."""
    assert "자료에 없어요" in K.SPRING and "현장 안내" in K.SPRING
    assert "마셔도 됩니다" not in K.SPRING and "누구나 들어갈 수" not in K.SPRING


def test_guide_spring_words_do_not_match_seafood():
    """'해산물'에 '산물'이 들어 있어서, 용천수 안내가 해녀 · 해산물 질문에 끼어들면 안 됩니다."""
    assert "용천수(산물)" not in chat.guide_answer("해녀가 캐는 해산물이 궁금해요", [])
