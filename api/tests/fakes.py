"""테스트용 가짜 DB. repo.SupabaseRepo 와 같은 함수를 메모리 안에서 흉내 냅니다."""


def make_spot(spot_id: int, title: str, category: str, area: str, theme_tags: list[str], indoor: bool) -> dict:
    """필드는 schemas.Spot 과 같습니다."""
    return {
        "id": spot_id,
        "title": title,
        "category": category,
        "area": area,
        "address": f"제주특별자치도 {title}",
        "lat": 33.4,
        "lng": 126.5,
        "image_url": None,
        "image_credit": None,
        "image_source_url": None,
        "overview": f"{title} 소개 글입니다.",
        "one_liner": f"{title} 한 줄 소개입니다.",
        "theme_tags": theme_tags,
        "indoor": indoor,
    }


# 테스트 안에 직접 적은 관광지 12건
SPOTS = [
    make_spot(1, "성산일출봉", "관광지", "동부", ["바다", "오름", "사진"], False),
    make_spot(2, "만장굴", "관광지", "동부", [], True),
    make_spot(3, "협재해수욕장", "관광지", "서부", ["바다", "아이와"], False),
    make_spot(4, "천지연폭포", "관광지", "서귀포시", ["숲", "폭포"], False),
    make_spot(5, "오설록 티뮤지엄", "문화시설", "서부", ["박물관", "카페"], True),
    make_spot(6, "아쿠아플라넷 제주", "문화시설", "동부", ["아이와"], True),
    make_spot(7, "국립제주박물관", "문화시설", "제주시", ["박물관", "체험", "역사", "아이와"], True),
    make_spot(8, "사려니숲길", "관광지", "동부", ["숲"], False),
    make_spot(9, "새별오름", "관광지", "서부", ["오름"], False),
    make_spot(10, "카멜리아힐", "관광지", "서부", ["사진"], False),
    make_spot(11, "동문재래시장", "쇼핑", "제주시", ["시장"], False),
    make_spot(12, "흑돼지거리", "음식점", "제주시", [], False),
]


class FakeRepo:
    def __init__(self):
        self.spots = [dict(spot) for spot in SPOTS]
        self.chat_rows = []  # 풍덩이 사용 기록 — 진짜 DB 처럼 시각(created_at)을 붙여 둡니다
        self.consents = []  # 동의 기록 {user_id, policy_version, agreed_at}
        self.coast = [dict(c) for c in COAST]  # 관리자가 고칠 수 있게 테스트마다 따로 복사

    def list_spots(self, after_id=None, limit=21):
        rows = sorted(self.spots, key=lambda s: s["id"])  # 진짜 repo 처럼 id 순서
        if after_id is not None:
            rows = [s for s in rows if s["id"] > after_id]
        return rows[:limit]

    def get_spot(self, spot_id):
        return next((s for s in self.spots if s["id"] == spot_id), None)

    # 해안 장소 (아래 COAST 를 씁니다)
    def list_coast_spots(self, area=None, kind=None, plogging=None, dolphin=None):
        rows = [dict(c) for c in self.coast]
        if area is not None:
            rows = [c for c in rows if c["area"] == area]
        if kind is not None:
            rows = [c for c in rows if c["kind"] == kind]
        if plogging is not None:
            rows = [c for c in rows if c["plogging"] == plogging]
        if dolphin is not None:
            rows = [c for c in rows if (c["dolphin"] is not None) == dolphin]
        return sorted(rows, key=lambda c: c["num"])  # 진짜 repo 처럼 num 순서

    def get_coast_spot(self, spot_id):
        return next((dict(c) for c in self.coast if c["id"] == spot_id), None)

    def count_coast_spots(self):
        return len(self.coast)

    def add_coast_spot(self, row):
        if self.get_coast_spot(row["id"]) is not None:  # 진짜 DB 의 primary key 처럼
            raise ValueError("duplicate key")
        self.coast.append(dict(row))
        return dict(row)

    def update_coast_spot(self, spot_id, fields):
        for c in self.coast:
            if c["id"] == spot_id:
                c.update(fields)
                return dict(c)
        return None

    def delete_coast_spot(self, spot_id):
        before = len(self.coast)
        self.coast = [c for c in self.coast if c["id"] != spot_id]
        return len(self.coast) < before

    def get_consent(self, user_id, version):
        return next((dict(c) for c in self.consents if c["user_id"] == user_id and c["policy_version"] == version), None)

    def add_consent(self, user_id, version):
        from datetime import datetime, timezone

        if self.get_consent(user_id, version) is None:  # 이미 있으면 처음 시각을 그대로
            self.consents.append({"user_id": user_id, "policy_version": version, "agreed_at": datetime.now(timezone.utc).isoformat()})

    def delete_user_data(self, user_id):
        self.consents = [c for c in self.consents if c["user_id"] != user_id]
        self.chat_rows = [r for r in self.chat_rows if r.get("user_id") != user_id]

    def add_chat_usage(self, who, key_source, created_at=None):
        from datetime import datetime, timezone

        when = created_at or datetime.now(timezone.utc).isoformat()
        if isinstance(who, str):  # 테스트에서 add_chat_usage("user-1", ...) 처럼 쓰기 쉽게
            who = {"user_id": who}
        self.chat_rows.append({**who, "key_source": key_source, "created_at": when})

    def count_chat_usage(self, column, value, since=None, key_source=None):
        from datetime import datetime

        rows = [r for r in self.chat_rows if r.get(column) == value]
        if since is not None:
            rows = [r for r in rows if datetime.fromisoformat(r["created_at"]) >= datetime.fromisoformat(since)]
        if key_source is not None:
            rows = [r for r in rows if r["key_source"] == key_source]
        return len(rows)


# ---------------------------------------------------------------- 해안 장소 (제주바당풍덩)

def make_coast(spot_id: str, num: int, name: str, kind: str, area: str, plogging: bool, view_only: str | None = None, dolphin: str | None = None) -> dict:
    """필드는 schemas.CoastSpot 과 같습니다."""
    return {
        "id": spot_id, "num": num, "name": name, "kind": kind, "area": area,
        "sido_nm": "제주", "gugun_nm": "제주시", "beach_knd": "모래", "beach_wid": None, "beach_len": None,
        "lat": 33.5, "lng": 126.5, "one_liner": f"{name} 한 줄 소개", "plogging": plogging,
        "view_only": view_only, "story": None, "dolphin": dolphin, "link_addr": "https://www.visitjeju.net", "link_nm": "비짓제주",
        "image_url": f"/coast/{spot_id}.jpg", "image_credit": "찍은 사람 · CC0", "image_source_url": "https://commons.wikimedia.org/wiki/File:x.jpg",
        "image_is_example": False, "source": "sample",
    }


# 일부러 섬 한 바퀴 순서와 다르게 넣어 둡니다(서비스가 북 → 동 → 남 → 서로 정렬하는지 보려고).
COAST = [
    make_coast("hyeopjae", 13, "협재해수욕장", "해변", "서쪽", True),
    make_coast("bomok", 9, "보목포구", "포구", "남쪽", False, "어선이 드나드는 일터예요."),
    make_coast("hamdeok", 1, "함덕해수욕장", "해변", "북쪽", True),
    make_coast("seongsan", 5, "성산일출봉", "명소", "동쪽", False, "자연유산 보호구역이에요."),
    make_coast("dodu", 16, "도두항", "포구", "북쪽", False),
    make_coast("sindo", 10, "신도포구 · 노을해안로", "포구", "서쪽", False, dolphin="돌고래가 자주 보여요."),
]

