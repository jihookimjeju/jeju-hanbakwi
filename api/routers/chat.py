"""풍덩이 챗봇 주소. 받은 값을 services 에 넘기고 결과를 돌려주기만 합니다.

/chat · /chat/usage 는 로그인이 선택입니다(get_optional_user). 로그인했으면 Supabase 가 확인해 준 user.id 만,
안 했으면 X-Anon-Id 머리말과 접속 IP 를 씁니다(해시로만 기록 — chat_limits.who_of).
내 키는 X-Gemini-Key 머리말로만 받고, 저장하지 않습니다. 키 확인(/chat/key-check)은 로그인 필요.
"""

from fastapi import APIRouter, Depends, Header, Request

from auth import get_current_user, get_optional_user
from repo import get_repo
from schemas import ChatReply, ChatRequest, ChatUsage, KeyCheck, User
from services import chat, chat_limits, consent

router = APIRouter(tags=["챗봇"])


def get_who(
    request: Request,
    user: User | None = Depends(get_optional_user),
    x_anon_id: str | None = Header(default=None),
    x_forwarded_for: str | None = Header(default=None),
) -> dict:
    """이 요청이 '누구'인지 (로그인한 계정 또는 익명 id · IP 해시)."""
    ip = chat_limits.client_ip(x_forwarded_for, request.client.host if request.client else None)
    return chat_limits.who_of(user.id if user else None, x_anon_id, ip)


@router.post("/chat", response_model=ChatReply)
def ask_chat(
    body: ChatRequest,
    who: dict = Depends(get_who),
    x_gemini_key: str | None = Header(default=None),
    repo=Depends(get_repo),
    ask=Depends(chat.get_ask),
):
    if "user_id" in who:  # 로그인한 사람은 지금 방침에 동의해야 합니다 (로그인 안 한 사람은 대상 아님)
        consent.require(repo, who["user_id"])
    history = [h.model_dump() for h in body.history]
    return chat.chat(repo, who, body.message, history, ask, user_key=(x_gemini_key or "").strip() or None)


@router.get("/chat/usage", response_model=ChatUsage)
def chat_usage(who: dict = Depends(get_who), repo=Depends(get_repo)):
    return chat_limits.usage(repo, who)


@router.post("/chat/key-check", response_model=KeyCheck)
def chat_key_check(user: User = Depends(get_current_user), x_gemini_key: str | None = Header(default=None)):
    return {"valid": chat_limits.check_key((x_gemini_key or "").strip())}
