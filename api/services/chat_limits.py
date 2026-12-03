"""풍덩이를 누가 · 얼마나 쓰는지 정하는 곳: 무료 3번, 1분 5번 · 하루 100번, 내 키.

왜 따로 두나: 챗봇 답을 만드는 일(chat.py)과 "써도 되나"를 정하는 일을 나눠 각각 테스트합니다.
기록은 repo 의 chat_usage 함수로만 읽고 씁니다. 질문 글 · 키는 기록하지 않습니다.
"""

import re
from datetime import datetime, time, timedelta, timezone

import httpx
from fastapi import HTTPException

from config import settings

FREE_LIMIT = 3    # 계정마다 평생, 서버 키로 AI 가 답한 횟수
PER_MINUTE = 5    # 계정마다 1분에
PER_DAY = 100     # 계정마다 하루(한국 날짜)에
KOREA = timezone(timedelta(hours=9))
KEY_SHAPE = re.compile(r"^[A-Za-z0-9_.-]{20,200}$")  # 웹 · 앱의 키 모양 검사와 같음
MODELS_URL = "https://generativelanguage.googleapis.com/v1beta/models"


def _count(repo, user_id: str, **kw) -> int:
    """기록을 세지 못하면(표가 없거나 DB 가 꺼짐) 무료 횟수를 지킬 수 없으니 막고 503 으로 알립니다."""
    try:
        return repo.count_chat_usage(user_id, **kw)
    except Exception as err:
        print(f"[chat] 사용 기록을 못 셈: {type(err).__name__}")
        raise HTTPException(status_code=503, detail="잠시 뒤에 다시 물어봐 주세요. (사용 기록을 확인하지 못했어요)") from err


def usage(repo, user_id: str) -> dict:
    used = min(_count(repo, user_id, key_source="server"), FREE_LIMIT)
    return {"free_limit": FREE_LIMIT, "free_used": used, "free_left": FREE_LIMIT - used}


def korea_today_start(now: datetime) -> datetime:
    """한국 날짜로 오늘 자정."""
    return datetime.combine(now.astimezone(KOREA).date(), time.min, tzinfo=KOREA)


def check_rate(repo, user_id: str, now: datetime | None = None) -> None:
    """1분 5번 · 하루 100번을 넘으면 429. 간단 안내 · 내 키로 답한 것도 함께 셉니다."""
    now = now or datetime.now(timezone.utc)
    if _count(repo, user_id, since=(now - timedelta(minutes=1)).isoformat()) >= PER_MINUTE:
        raise HTTPException(status_code=429, detail="조금 천천히 물어봐 주세요. (1분에 5번까지)")
    if _count(repo, user_id, since=korea_today_start(now).isoformat()) >= PER_DAY:
        raise HTTPException(status_code=429, detail="오늘은 여기까지예요. 내일 다시 만나요! (하루 100번까지)")


def choose_key(repo, user_id: str, user_key: str | None) -> tuple[str | None, str]:
    """이번 답에 쓸 키와 그 출처 → (키, "user" | "server" | "none").

    내 키가 있으면 내 키, 없으면 무료 횟수가 남았을 때만 서버 키. 다 썼으면 402.
    """
    if user_key:
        if not KEY_SHAPE.match(user_key):
            raise HTTPException(status_code=400, detail={"code": "bad_key", "message": "키 모양이 맞지 않아요. 다시 확인해 주세요."})
        return user_key, "user"
    if not settings.gemini_api_key:
        return None, "none"  # 서버 키가 없으면 간단 안내 (횟수를 쓰지 않음)
    if usage(repo, user_id)["free_left"] <= 0:
        raise HTTPException(
            status_code=402,
            detail={"code": "free_used_up", "message": f"무료 {FREE_LIMIT}번을 다 썼어요. 내 Gemini 키를 넣으면 계속 물어볼 수 있어요."},
        )
    return settings.gemini_api_key, "server"


def check_key(api_key: str) -> bool:
    """이 키로 Gemini 를 부를 수 있는지. 글을 만들지 않고 모델 목록만 한 줄 받아 봅니다(요금 없음).

    키가 틀렸으면 False. Gemini 에 닿지 못하면 503.
    """
    if not KEY_SHAPE.match(api_key or ""):
        return False
    try:
        res = httpx.get(MODELS_URL, params={"pageSize": 1}, headers={"x-goog-api-key": api_key}, timeout=10)
    except httpx.HTTPError as err:
        raise HTTPException(status_code=503, detail="Gemini 에 닿지 못했어요. 잠시 뒤에 다시 확인해 주세요.") from err
    if res.status_code in (400, 401, 403):
        return False
    if res.status_code != 200:
        raise HTTPException(status_code=503, detail="Gemini 가 응답하지 않아요. 잠시 뒤에 다시 확인해 주세요.")
    return True
