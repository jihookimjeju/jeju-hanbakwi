"""개인정보 수집 · 이용 동의 주소. 받은 값을 services 에 넘기고 결과를 돌려주기만 합니다.

모두 로그인이 필요합니다(get_current_user). 사용자 ID 는 Supabase 가 확인해 준 user.id 만 씁니다.
"""

from fastapi import APIRouter, Depends

from auth import get_current_user
from repo import get_repo
from schemas import ConsentIn, ConsentOut, User
from services import consent

router = APIRouter(tags=["개인정보 동의"])


@router.get("/consent", response_model=ConsentOut)
def get_consent(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    return consent.status(repo, user.id)


@router.post("/consent", response_model=ConsentOut)
def post_consent(body: ConsentIn, user: User = Depends(get_current_user), repo=Depends(get_repo)):
    return consent.record(repo, user.id, body.version, body.privacy, body.age14)


@router.delete("/consent")
def delete_consent(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    return consent.withdraw(repo, user.id)
