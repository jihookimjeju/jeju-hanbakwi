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
    next_cursor: int | None = None   # 다음 요청의 cursor. None 이면 끝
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
    designated: bool = False               # 제주특별자치도 지정 해수욕장(12곳)인가 (008 에서 추가)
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


# ---------------------------------------------------------------- 관리자: 해안 장소 고치기
# 값 검사를 여기서 해 두면 주소 · 서비스는 "이미 바른 값"만 받습니다. 어기면 FastAPI 가 422.
_HTTPS = r"^(https://\S+)?$"           # https 주소이거나 빈칸
_PHOTO = r"^((/|https://)\S*)?$"       # 웹 안의 경로(/coast/..) 이거나 https 주소, 또는 빈칸
CoastKind = Literal["해변", "명소", "포구"]
CoastArea = Literal["북쪽", "동쪽", "남쪽", "서쪽"]
Gugun = Literal["제주시", "서귀포시"]


class CoastSpotPatch(BaseModel):
    """고칠 칸만 보냅니다. id 는 바꿀 수 없습니다(지도 주소 /coast?spot=id 가 깨지지 않게)."""

    num: int | None = Field(default=None, ge=1, le=999)
    name: str | None = Field(default=None, min_length=1, max_length=60)
    kind: CoastKind | None = None
    area: CoastArea | None = None
    gugun_nm: Gugun | None = None
    beach_knd: str | None = Field(default=None, max_length=40)
    beach_wid: int | None = Field(default=None, ge=0, le=100000)
    beach_len: int | None = Field(default=None, ge=0, le=100000)
    lat: float | None = Field(default=None, ge=33.0, le=34.0)    # 제주 둘레 밖이면 지도에 엉뚱하게 찍혀서
    lng: float | None = Field(default=None, ge=126.0, le=127.0)
    one_liner: str | None = Field(default=None, max_length=200)
    plogging: bool | None = None
    view_only: str | None = Field(default=None, max_length=300)
    story: str | None = Field(default=None, max_length=1000)
    dolphin: str | None = Field(default=None, max_length=300)
    designated: bool | None = None
    link_addr: str | None = Field(default=None, max_length=300, pattern=_HTTPS)
    link_nm: str | None = Field(default=None, max_length=40)
    image_url: str | None = Field(default=None, max_length=300, pattern=_PHOTO)
    image_credit: str | None = Field(default=None, max_length=200)
    image_source_url: str | None = Field(default=None, max_length=300, pattern=_HTTPS)
    image_is_example: bool | None = None


class CoastSpotIn(CoastSpotPatch):
    """새 해안 장소. 꼭 있어야 하는 칸은 필수로 다시 적습니다."""

    id: str = Field(pattern=r"^[a-z0-9-]{2,40}$")   # 지도 주소에 쓰여 영어 소문자 · 숫자 · - 만
    num: int = Field(ge=1, le=999)
    name: str = Field(min_length=1, max_length=60)
    kind: CoastKind
    area: CoastArea
    gugun_nm: Gugun
    lat: float = Field(ge=33.0, le=34.0)
    lng: float = Field(ge=126.0, le=127.0)
    beach_knd: str = Field(default="", max_length=40)
    one_liner: str = Field(default="", max_length=200)
    plogging: bool = False
    link_addr: str = Field(default="", max_length=300, pattern=_HTTPS)
    link_nm: str = Field(default="", max_length=40)
    image_is_example: bool = False


class AdminMe(BaseModel):
    email: str | None = None
    admin: bool


class AdminCoastPage(BaseModel):
    items: list[CoastSpot]
    total: int                       # 조건에 맞는 전체 수 (items 는 그중 한 묶음)
    next_cursor: str | None = None   # "지역순서:num:id". None 이면 끝


class Deleted(BaseModel):
    deleted: str


# ---------------------------------------------------------------- 관리자: AI 에게 시키기 (/admin/ai)
class AiPlanIn(BaseModel):
    instruction: str = Field(min_length=1, max_length=500)


class AiChange(BaseModel):
    """바꿀 내용 한 줄. fields 의 칸 · 값은 서버(services/admin_ai.py)가 다시 검사합니다."""

    action: Literal["create", "update", "delete"]
    id: str = Field(min_length=1, max_length=40)
    fields: dict = {}
    reason: str = Field(default="", max_length=300)


class AiDropped(BaseModel):
    action: str
    id: str
    why: str


class AiPlan(BaseModel):
    summary: str
    changes: list[AiChange]
    dropped: list[AiDropped]


class AiApplyIn(BaseModel):
    changes: list[AiChange] = Field(min_length=1, max_length=20)


class AiResult(BaseModel):
    action: str
    id: str
    ok: bool
    error: str | None = None


class AiApplyOut(BaseModel):
    results: list[AiResult]
