"""관광지 주소: 선택지, 목록(커서 페이징), 상세. 누구나 볼 수 있습니다."""

from fastapi import APIRouter, Depends, HTTPException, Query

from constants import AREAS, CATEGORIES, THEMES
from repo import get_repo
from schemas import Meta, Spot, SpotList
from services.paging import cut_page

router = APIRouter(tags=["관광지"])


@router.get("/meta", response_model=Meta)
def meta():
    return {"themes": THEMES, "areas": AREAS, "categories": CATEGORIES}


@router.get("/spots", response_model=SpotList)
def list_spots(
    cursor: int | None = Query(default=None, ge=0, description="앞 묶음의 next_cursor (마지막 id)"),
    size: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    rows = repo.list_spots(after_id=cursor, limit=size + 1)  # 하나 더 가져와 뒤에 더 있는지 봅니다
    items, next_cursor = cut_page(rows, size, lambda row: row["id"])
    return {"items": items, "next_cursor": next_cursor, "size": size}


@router.get("/spots/{spot_id}", response_model=Spot)
def get_spot(spot_id: int, repo=Depends(get_repo)):
    spot = repo.get_spot(spot_id)
    if spot is None:
        raise HTTPException(status_code=404, detail="관광지를 찾을 수 없습니다.")
    return spot
