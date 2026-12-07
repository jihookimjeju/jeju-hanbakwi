"""관리자 주소: 해안 장소 목록 · 검색 · 추가 · 고치기 · 지우기.

관리자인지는 서버가 정합니다 — 환경변수 ADMIN_EMAILS 에 적힌 이메일로 로그인한 사람만 통과(auth.get_admin_user).
로그인 안 했으면 401, 로그인했지만 관리자가 아니면 403. 받은 값을 services/admin.py 에 넘기고 결과를 돌려주기만 합니다.
"""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query

from auth import get_admin_user, get_current_user, is_admin
from repo import get_repo
from schemas import AdminCoastPage, AdminMe, AiApplyIn, AiApplyOut, AiPlan, AiPlanIn, CoastSpot, CoastSpotIn, CoastSpotPatch, Deleted, User
from services import admin, admin_ai, chat

router = APIRouter(prefix="/admin", tags=["관리자"])

Area = Literal["북쪽", "동쪽", "남쪽", "서쪽"]
Kind = Literal["해변", "명소", "포구"]


@router.get("/me", response_model=AdminMe)
def admin_me(user: User = Depends(get_current_user)):
    # 화면이 관리자 메뉴를 보여 줄지 정할 때 씁니다. 막는 일은 아래 주소들의 get_admin_user 가 합니다.
    return {"email": user.email, "admin": is_admin(user)}


@router.get("/coast/spots", response_model=AdminCoastPage, dependencies=[Depends(get_admin_user)])
def search_coast(
    q: str | None = Query(default=None, max_length=40),
    area: Area | None = None,
    kind: Kind | None = None,
    cursor: str | None = Query(default=None, pattern=r"^\d:\d{1,3}:[a-z0-9-]{1,40}$", description="앞 묶음의 next_cursor"),
    size: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    return admin.search(repo, q=q, area=area, kind=kind, cursor=cursor, size=size)


@router.post("/coast/spots", response_model=CoastSpot, status_code=201, dependencies=[Depends(get_admin_user)])
def create_coast(body: CoastSpotIn, repo=Depends(get_repo)):
    try:
        return admin.create(repo, body.model_dump())
    except admin.DuplicateId:
        raise HTTPException(status_code=409, detail="같은 id 의 장소가 이미 있습니다.")


@router.patch("/coast/spots/{spot_id}", response_model=CoastSpot, dependencies=[Depends(get_admin_user)])
def update_coast(spot_id: str, body: CoastSpotPatch, repo=Depends(get_repo)):
    spot = admin.update(repo, spot_id, body.model_dump(exclude_unset=True))
    if spot is None:
        raise HTTPException(status_code=404, detail="해안 장소를 찾을 수 없습니다.")
    return spot


@router.delete("/coast/spots/{spot_id}", response_model=Deleted, dependencies=[Depends(get_admin_user)])
def delete_coast(spot_id: str, repo=Depends(get_repo)):
    if not admin.delete(repo, spot_id):
        raise HTTPException(status_code=404, detail="해안 장소를 찾을 수 없습니다.")
    return {"deleted": spot_id}


# ---------------------------------------------------------------- AI 에게 시키기 (미리 보기 → 고른 것만 반영)

@router.post("/ai/plan", response_model=AiPlan, dependencies=[Depends(get_admin_user)])
def ai_plan(body: AiPlanIn, repo=Depends(get_repo), ask=Depends(chat.get_ask)):
    # DB 는 바꾸지 않고 바꿀 내용만 돌려줍니다
    return admin_ai.plan(repo, body.instruction, ask)


@router.post("/ai/apply", response_model=AiApplyOut, dependencies=[Depends(get_admin_user)])
def ai_apply(body: AiApplyIn, repo=Depends(get_repo)):
    return admin_ai.apply(repo, [c.model_dump() for c in body.changes])
