"""풍덩이 챗봇 주소. 받은 값을 services/chat.py 에 넘기고 결과를 돌려주기만 합니다."""

from fastapi import APIRouter, Depends

from repo import get_repo
from schemas import ChatReply, ChatRequest
from services import chat

router = APIRouter(tags=["챗봇"])


@router.post("/chat", response_model=ChatReply)
def ask_chat(body: ChatRequest, repo=Depends(get_repo), ask=Depends(chat.get_ask)):
    history = [h.model_dump() for h in body.history]
    return chat.chat(repo, body.message, history, ask)
