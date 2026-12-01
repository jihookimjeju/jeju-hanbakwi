"""해안 장소 주소 (제주바당풍덩): 목록 · 한 곳. 누구나 볼 수 있습니다.

받은 값을 services/coast.py 에 넘기고 결과를 돌려주기만 합니다.
"""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException

from repo import get_repo
from schemas import CoastSpot, CoastSpotList
from services import coast

router = APIRouter(prefix="/coast", tags=["해안 장소"])

# 정해진 값만 받습니다. 다른 값이 오면 FastAPI 가 422 로 돌려보냅니다. (constants.py 의 목록과 같음)
Area = Literal["북쪽", "동쪽", "남쪽", "서쪽"]
Kind = Literal["해변", "명소", "포구"]


@router.get("/spots", response_model=CoastSpotList)
def list_coast_spots(
    area: Area | None = None,
    kind: Kind | None = None,
    plogging: bool | None = None,
    dolphin: bool | None = None,
    repo=Depends(get_repo),
):
    return coast.list_coast(repo, area=area, kind=kind, plogging=plogging, dolphin=dolphin)


@router.get("/spots/{spot_id}", response_model=CoastSpot)
def get_coast_spot(spot_id: str, repo=Depends(get_repo)):
    spot = coast.get_coast(repo, spot_id)
    if spot is None:
        raise HTTPException(status_code=404, detail="해안 장소를 찾을 수 없습니다.")
    return spot
