"""풍덩이 챗봇 주소. 받은 값을 services 에 넘기고 결과를 돌려주기만 합니다.

모두 로그인이 필요합니다(get_current_user). 사용자 ID 는 Supabase 가 확인해 준 user.id 만 씁니다.
내 키는 X-Gemini-Key 머리말로만 받고, 저장하지 않습니다.
"""

from fastapi import APIRouter, Depends, Header

from auth import get_current_user
from repo import get_repo
from schemas import ChatReply, ChatRequest, ChatUsage, KeyCheck, User
from services import chat, chat_limits

router = APIRouter(tags=["챗봇"])


@router.post("/chat", response_model=ChatReply)
def ask_chat(
    body: ChatRequest,
    user: User = Depends(get_current_user),
    x_gemini_key: str | None = Header(default=None),
    repo=Depends(get_repo),
    ask=Depends(chat.get_ask),
):
    history = [h.model_dump() for h in body.history]
    return chat.chat(repo, user.id, body.message, history, ask, user_key=(x_gemini_key or "").strip() or None)


@router.get("/chat/usage", response_model=ChatUsage)
def chat_usage(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    return chat_limits.usage(repo, user.id)


@router.post("/chat/key-check", response_model=KeyCheck)
def chat_key_check(user: User = Depends(get_current_user), x_gemini_key: str | None = Header(default=None)):
    return {"valid": chat_limits.check_key((x_gemini_key or "").strip())}
