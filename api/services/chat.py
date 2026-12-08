"""풍덩이 챗봇의 일: 자료를 모아 Gemini 에 묻고, 답에 나온 장소 · 공식 링크를 붙입니다.

- 장소는 DB(repo)에 있는 곳만 씁니다. 자료에 없는 장소는 답의 spots 에 넣지 않습니다.
- Gemini 키가 없거나 응답하지 않으면 정해진 안내(guide)로 답해서 화면이 멈추지 않게 합니다.
- 키는 config.settings 에서만 읽고, 오류 문구에도 넣지 않습니다.
"""

import time

import httpx
from fastapi import HTTPException

from config import settings
from services import chat_knowledge as K
from services import chat_limits as limits

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
MAX_LINKS = 5
BUSY = (429, 500, 503)  # 잠깐 뒤에 되거나 다른 모델은 되는 응답
BUSY_SKIP_SEC = 300  # 붐빈 모델을 건너뛰는 시간
SPOTS_KEEP_SEC = 600  # 장소 목록을 기억하는 시간
SPOTS_RETRY_SEC = 300  # DB 가 꺼져 있을 때 다시 시도하기까지

_busy_until: dict[str, float] = {}
_spots_cache: dict = {"spots": [], "until": 0.0}


def system_prompt(spots: list[dict]) -> str:
    """Gemini 에 주는 지시 + 자료. 안전 문구를 맨 위에 둡니다."""
    rules = "\n".join(f"{i}. {r}" for i, r in enumerate(K.SAFETY_RULES, 1))
    lines = []
    for s in spots:
        acts = " / ".join(K.ACTIVITIES.get(s["id"], [])) or "자료에 없어요"
        extra = "".join(
            f" [{label}: {s[key]}]"
            for key, label in (("view_only", "보기만"), ("dolphin", "돌고래"), ("story", "이야기"))
            if s.get(key)
        )
        lines.append(
            f"- {s['name']} ({s['area']} · {s['kind']}): {s.get('one_liner', '')}. "
            f"줍깅 {'좋음' if s.get('plogging') else '알맞지 않음'}. 할 수 있는 것: {acts}.{extra}"
        )
    spot_text = "\n".join(lines)
    return f"""너는 제주 해안 여행 안내 챗봇 '풍덩이'야. 제주바당풍덩(학습용 웹)의 자료로만 답해.

꼭 지킬 것:
{rules}

답하는 법:
- 한국어, 친절한 해요체, 400자 안팎. 굵은 글씨(**) 같은 마크다운 기호는 쓰지 말고, 목록은 '- '로.
- 해양레저 · 줍깅(플로깅) · 쓰레기 버리는 곳 · 해녀 · 용천수 · 바다 보기 좋은 달을 안내해.
- '코스'를 물으면 아래 장소 중 2~4곳을 섬 한 바퀴 방향(북 → 동 → 남 → 서)에 맞춰 순서대로, 곳마다 할 일 한 줄로 짜 줘.
- 장소 이름은 아래 목록의 이름 그대로 써. 목록에 없는 장소는 추천하지 마.
- 날짜 · 시간 · 요금 · 전화번호는 숫자로 적지 말고 "공식 링크에서 확인하세요"라고 해. (링크는 화면이 답 아래에 붙여 줘)
- 제주 바다와 관계없는 질문에는 바다 여행 이야기로 부드럽게 돌아와.

장소 목록 (DB):
{spot_text}

{K.CLEANUP}

{K.HAENYEO}

{K.SPRING}

{K.SEASONS}

돌고래 안전 문구: {K.DOLPHIN}
"""


def find_spots(text: str, spots: list[dict]) -> list[dict]:
    """글에 나온 장소(DB 에 있는 곳만)를 나온 순서대로 → [{"id", "name"}]"""
    found = []
    for s in spots:
        words = [s["name"], *K.ALIASES.get(s["id"], [])]
        hits = [text.find(w) for w in words if w and w in text]
        if hits:
            found.append((min(hits), {"id": s["id"], "name": s["name"]}))
    return [f for _, f in sorted(found, key=lambda x: x[0])]


def pick_links(text: str, spot_ids: list[str]) -> list[dict]:
    """장소의 공식 링크 먼저, 그다음 주제(배 · 날씨 · 물때 · 해녀 …) 링크. 같은 주소는 한 번만."""
    links = [link for sid in spot_ids for link in K.SPOT_LINKS.get(sid, [])]
    links += [{"label": t["label"], "url": t["url"]} for t in K.TOPIC_LINKS if any(w in text for w in t["words"])]
    seen, out = set(), []
    for link in links:
        if link["url"] not in seen:
            seen.add(link["url"])
            out.append(link)
    return out[:MAX_LINKS]


LEISURE_WORDS = ("카약", "SUP", "서핑", "요트", "테우")
SPRING_WORDS = ("용천수", "노천탕", "물칸")  # '산물' · '물통'은 '해산물' · '물통(병)'에도 걸려서 뺐어요


AREAS = ("북쪽", "동쪽", "남쪽", "서쪽")


def guide_answer(message: str, spots: list[dict]) -> str:
    """AI 를 쓸 수 없을 때의 정해진 안내. 질문 낱말로 주제를 골라 자료를 그대로 보여 줍니다."""
    # '동쪽 코스'처럼 지역을 말하면 그 지역 장소만
    areas = [a for a in AREAS if a in message]  # '서 '처럼 한 글자로 찾으면 '어디서 '에도 걸려요
    if areas:
        spots = [s for s in spots if s.get("area") in areas]
    parts = []
    for f in find_spots(message, spots)[:2]:
        acts = K.ACTIVITIES.get(f["id"], [])
        if acts:
            parts.append(f"{f['name']}에서 할 수 있는 것:\n" + "\n".join(f"- {a}" for a in acts))
        else:
            parts.append(f"{f['name']}: 자료에 없어요.")
    if any(w in message for w in ("줍깅", "플로깅", "쓰레기", "버리", "분리")):
        parts.append(K.CLEANUP)
        good = [s["name"] for s in spots if s.get("plogging")]
        if good:
            parts.append("줍깅하기 좋은 곳: " + ", ".join(good))
    if "해녀" in message:
        parts.append(K.HAENYEO)
    if any(w in message for w in SPRING_WORDS):
        parts.append(K.SPRING)
    if any(w in message for w in ("몇 월", "몇월", "언제", "계절", "좋은 달", "여름", "겨울", "봄", "가을")):
        parts.append(K.SEASONS)
    if not parts and any(w in message for w in ("레저", "물놀이", *LEISURE_WORDS)):
        leisure = [
            f"- {s['name']}: {a}"
            for s in spots
            for a in K.ACTIVITIES.get(s["id"], [])
            if any(w in a for w in LEISURE_WORDS)
        ]
        parts.append("바다 레저를 할 수 있는 곳:\n" + "\n".join(leisure))
    if not parts:
        parts.append(
            "해양레저 · 줍깅 · 쓰레기 버리는 곳 · 해녀 · 용천수 · 바다 보기 좋은 달을 물어봐 주세요. "
            "예: '○○해변에서 뭐 해요?', '줍깅하고 쓰레기는 어디에 버려요?', '용천수가 뭐예요?'"
        )
    return "\n\n".join(parts) + "\n\n운항 · 요금 · 개방 여부는 공식 링크에서 확인하세요."


def ask_gemini(system: str, history: list[dict], message: str, api_key: str) -> str:
    """Gemini 에 묻고 글만 돌려줍니다. 실패하면 예외를 던집니다(부르는 쪽이 guide 로 바꿈).

    api_key 는 서버 키(무료 횟수) 또는 사용자가 보낸 내 키. 어느 쪽이든 기록하거나 출력하지 않습니다.
    """
    contents = [
        {"role": "model" if h["role"] == "bot" else "user", "parts": [{"text": h["text"]}]} for h in history
    ]
    contents.append({"role": "user", "parts": [{"text": message}]})
    # 모델이 붐비면(503) · 할당량이 차면(429) 예비 모델로 한 번 더 물어봅니다.
    models = [m for m in dict.fromkeys([settings.gemini_model, settings.gemini_fallback_model]) if m]
    # 방금 붐볐던 모델은 잠시 건너뜁니다. 503 을 받는 데만 몇 초씩 걸려서요.
    ready = [m for m in models if _busy_until.get(m, 0) <= time.monotonic()]
    models = ready or models[-1:]
    for i, model in enumerate(models):
        try:
            res = httpx.post(
                GEMINI_URL.format(model=model),
                headers={"x-goog-api-key": api_key},  # 키는 주소(쿼리)에 넣지 않고 머리말로
                json={
                    "systemInstruction": {"parts": [{"text": system}]},
                    "contents": contents,
                    "generationConfig": {"temperature": 0.4, "maxOutputTokens": 2048},
                },
                timeout=30,
            )
        except httpx.TimeoutException:
            # 붐빈 모델은 503 대신 답 없이 붙잡고 있을 때도 있어요. 그것도 '붐빔'으로 보고 예비 모델로.
            if i < len(models) - 1:
                print(f"[chat] {model} 시간 초과 → 예비 모델")
                _busy_until[model] = time.monotonic() + BUSY_SKIP_SEC
                continue
            raise
        if res.status_code in BUSY and i < len(models) - 1:
            print(f"[chat] {model} 응답 {res.status_code} → 예비 모델")
            _busy_until[model] = time.monotonic() + BUSY_SKIP_SEC
            continue
        break
    res.raise_for_status()
    parts = res.json()["candidates"][0]["content"]["parts"]
    text = "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
    if not text:
        raise ValueError("빈 답")
    return text.replace("**", "")


def get_ask():
    """주소에 주입할 'AI 에게 묻기' 함수. 테스트는 이것을 가짜로 바꿔 끼웁니다."""
    return ask_gemini


def load_spots(repo) -> list[dict]:
    """장소 목록은 자주 바뀌지 않아 잠시 기억해 둡니다. DB 가 꺼져 있으면 연결을 다시 시도하느라
    20초 넘게 걸려서, 실패도 잠시 기억해 그동안은 바로 빈 목록으로 답합니다."""
    now = time.monotonic()
    if now < _spots_cache["until"]:
        return _spots_cache["spots"]
    try:
        spots, keep = repo.list_coast_spots(), SPOTS_KEEP_SEC
    except Exception as err:  # DB 가 꺼져 있어도 줍깅 · 해녀 · 계절 안내는 할 수 있게
        print(f"[chat] 장소를 못 읽음: {type(err).__name__}")
        spots, keep = [], SPOTS_RETRY_SEC
    _spots_cache.update(spots=spots, until=now + keep)
    return spots


def reset_cache():
    """테스트 · 데이터 갱신 뒤에 기억해 둔 것을 비웁니다."""
    _spots_cache.update(spots=[], until=0.0)
    _busy_until.clear()


def chat(repo, who: dict, message: str, history: list[dict], ask, user_key: str | None = None) -> dict:
    """who(로그인한 계정 또는 익명 id · IP 해시 — chat_limits.who_of)의 질문에 답합니다. 횟수 · 키는 chat_limits 가 정합니다."""
    limits.check_rate(repo, who)
    api_key, source = limits.choose_key(repo, who, user_key)
    spots = load_spots(repo)
    mode, answer = "guide", None
    if api_key:
        try:
            answer = ask(system_prompt(spots), history[-10:], message, api_key)
            mode = "ai"
        except httpx.HTTPStatusError as err:
            # 내 키가 틀렸으면 간단 안내로 숨기지 않고 알려 줘야 사용자가 고칠 수 있어요
            if source == "user" and err.response.status_code in (400, 401, 403):
                raise HTTPException(status_code=400, detail={"code": "bad_key", "message": "내 키로 Gemini 를 부르지 못했어요. 키를 다시 확인해 주세요."}) from err
            print(f"[chat] Gemini 실패 → guide: {err.response.status_code}")
        except Exception as err:  # 네트워크 · 응답 모양 — 화면은 guide 로 계속 씁니다
            print(f"[chat] Gemini 실패 → guide: {type(err).__name__}")
    if answer is None:
        answer, source = guide_answer(message, spots), "none"  # AI 를 못 썼으면 무료 횟수를 쓰지 않음
    repo.add_chat_usage(who, source)
    found = find_spots(answer, spots) or find_spots(message, spots)
    # 주제 링크는 질문 낱말로만 고릅니다. 답의 '운항 · 요금은 공식 링크에서' 같은 문구에 끌려가지 않게.
    links = pick_links(message, [f["id"] for f in found])
    left = limits.usage(repo, who)["free_left"]
    return {"mode": mode, "answer": answer, "spots": found, "links": links, "key_source": source, "free_left": left}
