"""관리자의 일: 해안 장소 검색 · 추가 · 고치기 · 지우기.

주소(routers/admin.py)는 받아 넘기기만 하고, DB 는 repo 의 함수로만 다룹니다. (docs/architecture.md)
해안 장소는 수십 곳뿐이라, 검색은 DB 에 따로 묻지 않고 받아 온 목록에서 거릅니다(코드가 쉽고 가짜 DB 로도 똑같이 시험됨).
"""

from services import chat
from services.coast import list_coast

# 검색할 때 들여다보는 칸
SEARCH_FIELDS = ("id", "name", "one_liner", "story", "dolphin")

# 비워 둘 수 있는 칸. 화면이 빈칸("")을 보내면 '없음'(null)으로 저장해야 지도 · 풍덩이가 "없는 것"으로 읽습니다.
NULLABLE = {"view_only", "story", "dolphin", "image_url", "image_credit", "image_source_url", "beach_wid", "beach_len"}


class DuplicateId(Exception):
    """같은 id 의 장소가 이미 있음 → 주소에서 409"""


def _clean(fields: dict) -> dict:
    """빈칸은 null 로, 꼭 있어야 하는 칸에 온 null 은 버립니다(DB 의 not null 을 어기지 않게)."""
    out = {}
    for key, value in fields.items():
        if isinstance(value, str):
            value = value.strip()
        if key in NULLABLE:
            out[key] = value if value not in ("", None) else None
        elif value is not None:
            out[key] = value
    return out


def search(repo, q: str | None = None, area: str | None = None, kind: str | None = None) -> dict:
    """해안 장소 목록 → {"items", "total"}. q 가 있으면 SEARCH_FIELDS 중 하나에 그 글자가 든 곳만(대소문자 무시)."""
    items = list_coast(repo, area=area, kind=kind)["items"]
    word = (q or "").strip().lower()
    if word:
        items = [s for s in items if any(word in str(s.get(f) or "").lower() for f in SEARCH_FIELDS)]
    return {"items": items, "total": len(items)}


def create(repo, fields: dict) -> dict:
    if repo.get_coast_spot(fields["id"]) is not None:
        raise DuplicateId(fields["id"])
    row = repo.add_coast_spot({**_clean(fields), "source": "admin"})
    chat.reset_cache()  # 풍덩이가 다음 답부터 새 목록을 쓰게
    return row


def update(repo, spot_id: str, fields: dict) -> dict | None:
    """고친 장소. 없으면 None (주소에서 404). 보낼 칸이 없으면 지금 모습을 그대로 돌려줍니다."""
    fields = _clean(fields)
    if not fields:
        return repo.get_coast_spot(spot_id)
    row = repo.update_coast_spot(spot_id, fields)
    if row is not None:
        chat.reset_cache()
    return row


def delete(repo, spot_id: str) -> bool:
    deleted = repo.delete_coast_spot(spot_id)
    if deleted:
        chat.reset_cache()
    return deleted
