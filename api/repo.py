"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(after_id, limit) → id 가 after_id 보다 큰 관광지를 id 순서로 limit 개 (커서 페이징)
  get_spot(spot_id) → 한 곳 또는 None
  list_coast_spots(area, kind, plogging, dolphin) → 해안 장소 목록 (num 순서)
  get_coast_spot(spot_id) → 해안 장소 한 곳 또는 None
  count_coast_spots() → 해안 장소 수
  add_coast_spot(row) → 만든 한 곳 (관리자)
  update_coast_spot(spot_id, fields) → 고친 한 곳 또는 None (관리자)
  delete_coast_spot(spot_id) → 지웠으면 True, 없었으면 False (관리자)
  add_chat_usage(who, key_source) → 풍덩이 답 한 번 적기 (who: 사용자 ID 또는 익명 id · IP 해시)
  count_chat_usage(column, value, since, key_source) → 풍덩이 기록 수
  get_consent(user_id, version) → 동의 한 줄 또는 None
  add_consent(user_id, version) → 동의 적기 (이미 있으면 그대로)
  delete_user_data(user_id) → 동의 기록과 풍덩이 사용 기록 지우기 (동의 철회)
"""

from functools import lru_cache

from supabase import Client, create_client

from config import settings


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, after_id=None, limit=21):
        """id 가 after_id 보다 큰 관광지를 id 순서로 limit 개. (커서 페이징 — 몇 번째부터가 아니라 '어느 것 다음'부터)

        offset(range) 과 달리 앞쪽이 늘거나 줄어도 같은 줄이 두 번 나오거나 빠지지 않고, 뒤쪽 쪽도 빠릅니다(id 색인).
        """
        query = self.db.table("spots").select("*")
        if after_id is not None:
            query = query.gt("id", after_id)
        return query.order("id").limit(limit).execute().data

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 해안 장소 (제주바당풍덩) ----------
    def list_coast_spots(self, area=None, kind=None, plogging=None, dolphin=None):
        """조건에 맞는 해안 장소를 num 순서로 돌려줍니다. 조건이 None 이면 거르지 않습니다."""
        query = self.db.table("coast_spots").select("*")
        if area is not None:
            query = query.eq("area", area)
        if kind is not None:
            query = query.eq("kind", kind)
        if plogging is not None:
            query = query.eq("plogging", plogging)
        if dolphin is True:
            query = query.not_.is_("dolphin", "null")  # 돌고래 안내가 있는 곳만
        elif dolphin is False:
            query = query.is_("dolphin", "null")
        return query.order("num").execute().data

    def count_coast_spots(self) -> int:
        """해안 장소가 몇 줄 있는지 (운영 확인 /status 용)"""
        result = self.db.table("coast_spots").select("id", count="exact").limit(1).execute()
        return result.count or 0

    def get_coast_spot(self, spot_id: str):
        result = self.db.table("coast_spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 해안 장소 고치기 (관리자 — routers/admin.py) ----------
    def add_coast_spot(self, row: dict) -> dict:
        return self.db.table("coast_spots").insert(row).execute().data[0]

    def update_coast_spot(self, spot_id: str, fields: dict):
        """보낸 칸만 고칩니다. updated_at 도 지금으로. 그런 id 가 없으면 None."""
        from datetime import datetime, timezone

        fields = {**fields, "updated_at": datetime.now(timezone.utc).isoformat()}
        result = self.db.table("coast_spots").update(fields).eq("id", spot_id).execute()
        return result.data[0] if result.data else None

    def delete_coast_spot(self, spot_id: str) -> bool:
        result = self.db.table("coast_spots").delete().eq("id", spot_id).execute()
        return bool(result.data)

    # ---------- 풍덩이 챗봇 사용 기록 (005_chat_usage.sql · 006_chat_anon.sql) ----------
    # who 는 {"user_id": ...} (로그인) 또는 {"anon_hash": ..., "ip_hash": ...} (로그인 안 함).
    CHAT_WHO_COLUMNS = ("user_id", "anon_hash", "ip_hash")

    def add_chat_usage(self, who: dict, key_source: str) -> None:
        """답 한 번을 적습니다. 질문 글 · 키 · 원래 IP 는 적지 않습니다."""
        row = {k: v for k, v in who.items() if k in self.CHAT_WHO_COLUMNS and v}
        self.db.table("chat_usage").insert({**row, "key_source": key_source}).execute()

    def count_chat_usage(self, column: str, value: str, since: str | None = None, key_source: str | None = None) -> int:
        """column(user_id · anon_hash · ip_hash) 이 value 인 기록 수. since(ISO 시각) 뒤 · key_source 가 같은 것만 셀 수 있습니다."""
        if column not in self.CHAT_WHO_COLUMNS:
            raise ValueError(f"셀 수 없는 칸: {column}")
        query = self.db.table("chat_usage").select("id", count="exact").eq(column, value)
        if since is not None:
            query = query.gte("created_at", since)
        if key_source is not None:
            query = query.eq("key_source", key_source)
        return query.limit(1).execute().count or 0

    # ---------- 개인정보 수집 · 이용 동의 (007_consents.sql) ----------
    def get_consent(self, user_id: str, version: str):
        """이 사람이 이 방침 버전에 동의한 기록. 없으면 None."""
        result = self.db.table("consents").select("*").eq("user_id", user_id).eq("policy_version", version).limit(1).execute()
        return result.data[0] if result.data else None

    def add_consent(self, user_id: str, version: str) -> None:
        """동의를 적습니다. 이미 있으면 처음 시각을 그대로 둡니다(unique 제약 + ignore_duplicates)."""
        self.db.table("consents").upsert(
            {"user_id": user_id, "policy_version": version}, on_conflict="user_id,policy_version", ignore_duplicates=True
        ).execute()

    def delete_user_data(self, user_id: str) -> None:
        """동의 철회: 이 사람의 동의 기록과 풍덩이 사용 기록을 지웁니다. user_id 조건은 꼭 붙입니다."""
        self.db.table("consents").delete().eq("user_id", user_id).execute()
        self.db.table("chat_usage").delete().eq("user_id", user_id).execute()


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
