"""해안 장소의 일: DB 에서 받아 섬 한 바퀴 순서(북 → 동 → 남 → 서)로 정리합니다.

주소(routers/coast.py)는 받아 넘기기만 하고, DB 는 repo 의 함수로만 다룹니다. (docs/architecture.md)
"""

from constants import COAST_AREAS


def _round_order(spot: dict) -> tuple[int, int]:
    """정렬 기준: 지역 순서(북쪽 0 … 서쪽 3), 같은 지역 안에서는 num."""
    area = spot.get("area")
    area_rank = COAST_AREAS.index(area) if area in COAST_AREAS else len(COAST_AREAS)
    return area_rank, spot.get("num", 0)


def list_coast(repo, area: str | None = None, kind: str | None = None, plogging: bool | None = None, dolphin: bool | None = None) -> dict:
    """해안 장소 목록 → {"items": [...], "total": n}"""
    items = sorted(repo.list_coast_spots(area=area, kind=kind, plogging=plogging, dolphin=dolphin), key=_round_order)
    return {"items": items, "total": len(items)}


def get_coast(repo, spot_id: str) -> dict | None:
    """해안 장소 한 곳. 없으면 None (주소에서 404 로 바꿉니다)"""
    return repo.get_coast_spot(spot_id)
