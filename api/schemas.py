"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from typing import Literal

from pydantic import BaseModel, Field


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class SpotList(BaseModel):
    items: list[Spot]
    total: int
    page: int
    size: int


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]


class CoastSpot(BaseModel):
    """해안 장소 (제주바당풍덩). 일부 항목은 공공데이터 '해수욕장정보 서비스'와 같은 이름입니다."""

    id: str
    num: int
    name: str
    kind: str                              # 해변 · 명소 · 포구
    area: str                              # 북쪽 · 동쪽 · 남쪽 · 서쪽
    sido_nm: str = "제주"
    gugun_nm: str                          # 제주시 · 서귀포시
    beach_knd: str = ""                    # 특징(모래 · 암반 등)
    beach_wid: int | None = None           # 해변폭(m) — 샘플은 비움
    beach_len: int | None = None           # 해변총연장(m) — 샘플은 비움
    lat: float
    lng: float
    one_liner: str = ""
    plogging: bool = False
    view_only: str | None = None
    story: str | None = None
    dolphin: str | None = None            # 돌고래가 자주 보이는 곳이면 그 안내
    link_addr: str = ""
    link_nm: str = ""
    image_url: str | None = None
    image_credit: str | None = None
    image_source_url: str | None = None
    image_is_example: bool = False
    source: str = "sample"


class CoastSpotList(BaseModel):
    items: list[CoastSpot]
    total: int


class User(BaseModel):
    id: str
    email: str | None = None


class ChatUsage(BaseModel):
    free_limit: int
    free_used: int
    free_left: int


class ConsentIn(BaseModel):
    version: str = Field(min_length=1, max_length=40)
    privacy: bool   # 개인정보 수집 · 이용 동의 (필수)
    age14: bool     # 만 14세 이상 확인 (필수)


class ConsentOut(BaseModel):
    version: str            # 서버의 지금 방침 버전
    agreed: bool            # 지금 버전에 동의했는지
    agreed_at: str | None = None


class KeyCheck(BaseModel):
    valid: bool


class ChatTurn(BaseModel):
    role: Literal["user", "bot"]
    text: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    history: list[ChatTurn] = Field(default=[], max_length=10)


class ChatSpot(BaseModel):
    id: str
    name: str


class ChatLink(BaseModel):
    label: str
    url: str


class ChatReply(BaseModel):
    mode: Literal["ai", "guide"]   # guide = 키가 없거나 AI 가 응답하지 않아 정해진 안내로 답함
    answer: str
    spots: list[ChatSpot]
    links: list[ChatLink]
    key_source: Literal["server", "user", "none"]  # 무료(서버 키) / 내 키 / AI 안 씀
    free_left: int
