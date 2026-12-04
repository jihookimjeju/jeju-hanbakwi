"""운영 확인용 주소.

  /health  서버가 켜져 있는지만 봅니다. (배포 서비스가 주기적으로 부르는 용도)
  /status  DB 에 닿는지 · 환경변수가 들어 있는지 봅니다. (배포한 뒤 문제가 생기면 가장 먼저 여는 주소)
"""

from fastapi import APIRouter, Depends

from repo import get_repo
from services import system

router = APIRouter(tags=["운영"])


@router.get("/health")
def health():
    return {"status": "ok"}


def repo_maker():
    """DB 연결 '자체'가 아니라 연결을 만드는 함수를 넘깁니다. 키가 없어 연결을 못 만들 때도 500 대신 알려 주려고."""
    return get_repo


@router.get("/status")
def status(make_repo=Depends(repo_maker)):
    return system.status(make_repo)
