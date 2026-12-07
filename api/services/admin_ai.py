"""관리자의 일 — AI(Gemini)에게 해안 장소 정리를 시키기. (docs/api.md 의 /admin/ai)

흐름: 관리자의 지시 + 지금 DB 의 장소 목록 → Gemini → JSON '바꿀 내용' → 서버가 다시 검사 → 미리 보기.
DB 는 plan 에서 바꾸지 않습니다. 관리자가 미리 보기에서 고른 것만 apply 가 기존 admin 서비스로 반영합니다.
AI 답은 믿지 않습니다: 없는 장소 · 허용 안 된 칸 · 규칙에 어긋난 값은 버리고 까닭을 남깁니다.
"""

import json
import re

from fastapi import HTTPException
from pydantic import ValidationError

from config import settings
from schemas import CoastSpotIn, CoastSpotPatch
from services import admin, chat

MAX_CHANGES = 20

# AI 가 바꿀 수 있는 칸. 사진(image_*) · source 는 출처를 지어낼 수 있어 뺍니다(사람이 관리자 화면에서 고침).
AI_FIELDS = {
    "num", "name", "kind", "area", "gugun_nm", "beach_knd", "lat", "lng",
    "one_liner", "plogging", "view_only", "story", "dolphin", "link_addr", "link_nm",
}
# AI 에게 보여 줄 지금 값
SHOW_FIELDS = ("id", "num", "name", "kind", "area", "gugun_nm", "lat", "lng", "one_liner", "plogging", "view_only", "dolphin", "story", "link_nm", "link_addr")


def system_prompt(spots: list[dict]) -> str:
    rows = [{k: s.get(k) for k in SHOW_FIELDS} for s in spots]
    allowed = ", ".join(sorted(AI_FIELDS))
    return (
        "너는 제주바당풍덩(제주 해안 관광 학습용 웹)의 데이터 관리 도우미야. 관리자의 지시대로 해안 장소 표를 고칠 '바꿀 내용'을 만든다.\n\n"
        "반드시 JSON 하나만 답해. 설명 글 · 마크다운 · 코드 블록 없이:\n"
        '{"summary": "제안 요약 한두 줄(한국어)", "changes": [{"action": "create|update|delete", "id": "장소 id", "fields": {}, "reason": "까닭 한 줄"}]}\n\n'
        "규칙:\n"
        "- update · delete 의 id 는 아래 목록에 있는 id 만. update 의 fields 에는 바꿀 칸만.\n"
        "- create 의 id 는 목록에 없는 새 id(영어 소문자 · 숫자 · -). fields 에 num · name · kind · area · gugun_nm · lat · lng 를 꼭 넣어.\n"
        f"- 바꿀 수 있는 칸: {allowed}. 사진 칸(image_*)은 절대 넣지 마.\n"
        "- 값: kind 는 해변 · 명소 · 포구, area 는 북쪽 · 동쪽 · 남쪽 · 서쪽, gugun_nm 은 제주시 · 서귀포시, lat 33.0~34.0, lng 126.0~127.0, 링크는 https:// 로 시작. 비울 칸은 \"\".\n"
        "- 사실만. 확실히 모르는 좌표 · 링크 · 이야기는 지어내지 말고, 그런 변경은 빼고 summary 에 '확인 필요'라고 적어.\n"
        f"- 지시와 관계없는 장소는 건드리지 마. 한 번에 최대 {MAX_CHANGES}개.\n"
        "- 화면 문구(one_liner 등)는 친절한 해요체 짧은 글로.\n"
        "- 너는 제안만 해. 관리자가 확인한 뒤에 반영되니 summary 는 '~를 고치려고 해요'처럼 제안하는 말로 써('했습니다' 금지).\n\n"
        "지금 해안 장소 목록 (JSON):\n" + json.dumps(rows, ensure_ascii=False)
    )


def parse_json(text: str) -> dict:
    """AI 글에서 JSON 을 꺼냅니다. 코드 울타리나 앞뒤 말이 붙어도 첫 { 부터 마지막 } 까지만 읽어요."""
    match = re.search(r"\{.*\}", text, re.S)
    if not match:
        raise ValueError("JSON 없음")
    data = json.loads(match.group(0))
    if not isinstance(data, dict):
        raise ValueError("JSON 모양이 아님")
    return data


def check_change(raw: dict, existing: set[str]) -> tuple[dict | None, str | None]:
    """바꿀 내용 한 줄을 검사 → (깨끗한 한 줄, None) 또는 (None, 버린 까닭)."""
    action, spot_id = raw.get("action"), str(raw.get("id") or "").strip()
    fields = raw.get("fields") or {}
    reason = str(raw.get("reason") or "")[:300]
    if action not in ("create", "update", "delete"):
        return None, "할 일이 create · update · delete 가 아니에요"
    if not isinstance(fields, dict):
        return None, "fields 가 표 모양이 아니에요"
    extra = set(fields) - AI_FIELDS
    if extra:
        return None, f"AI 가 바꿀 수 없는 칸이에요: {', '.join(sorted(extra))}"
    try:
        if action == "delete":
            if spot_id not in existing:
                return None, "없는 장소예요"
            return {"action": action, "id": spot_id, "fields": {}, "reason": reason}, None
        if action == "update":
            if spot_id not in existing:
                return None, "없는 장소예요"
            clean = CoastSpotPatch.model_validate(fields).model_dump(exclude_unset=True)
            if not clean:
                return None, "바꿀 칸이 없어요"
            return {"action": action, "id": spot_id, "fields": clean, "reason": reason}, None
        if spot_id in existing:
            return None, "이미 있는 id 예요"
        clean = CoastSpotIn.model_validate({**fields, "id": spot_id}).model_dump(exclude_unset=True)
        clean.pop("id", None)
        return {"action": action, "id": spot_id, "fields": clean, "reason": reason}, None
    except ValidationError as err:
        loc = err.errors()[0].get("loc", ())
        where = ".".join(str(x) for x in loc) or "값"
        return None, f"값 규칙에 어긋나요({where})"


def check_all(raws: list, existing: set[str]) -> tuple[list[dict], list[dict]]:
    """AI 의 바꿀 내용 목록 → (통과한 것, 버린 것과 까닭). 최대 MAX_CHANGES 개만 봅니다."""
    changes, dropped = [], []
    for raw in raws[:MAX_CHANGES]:
        raw = raw if isinstance(raw, dict) else {}
        clean, why = check_change(raw, existing)
        if clean:
            changes.append(clean)
        else:
            dropped.append({"action": str(raw.get("action") or "?"), "id": str(raw.get("id") or "?"), "why": why})
    return changes, dropped


def plan(repo, instruction: str, ask) -> dict:
    """지시 → 미리 보기 {summary, changes, dropped}. DB 는 바꾸지 않습니다."""
    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail="서버에 Gemini 키가 없어 AI 에게 시킬 수 없어요.")
    spots = repo.list_coast_spots()
    try:
        text = ask(system_prompt(spots), [], instruction, settings.gemini_api_key)
        data = parse_json(text)
    except Exception as err:  # 키 · 원문은 남기지 않고 종류만
        print(f"[admin_ai] AI 실패: {type(err).__name__}")
        raise HTTPException(status_code=502, detail="AI 가 응답하지 않았거나 답을 읽지 못했어요. 잠시 뒤 다시 시도해 주세요.")
    raws = data.get("changes") if isinstance(data.get("changes"), list) else []
    changes, dropped = check_all(raws, {s["id"] for s in spots})
    return {"summary": str(data.get("summary") or "")[:500], "changes": changes, "dropped": dropped}


def apply(repo, raws: list[dict]) -> dict:
    """고른 바꿀 내용을 반영 → {results}. 줄마다 반영 직전에 다시 검사하고, 하나가 실패해도 나머지는 합니다."""
    results = []
    for raw in raws:
        existing = {s["id"] for s in repo.list_coast_spots()}  # 앞 줄에서 추가 · 삭제한 것까지 반영
        clean, why = check_change(raw, existing)
        result = {"action": str(raw.get("action") or "?"), "id": str(raw.get("id") or "?"), "ok": False, "error": why}
        if clean:
            try:
                if clean["action"] == "create":
                    admin.create(repo, {**clean["fields"], "id": clean["id"]})
                elif clean["action"] == "update":
                    admin.update(repo, clean["id"], clean["fields"])
                else:
                    admin.delete(repo, clean["id"])
                result.update(ok=True, error=None)
            except Exception as err:
                print(f"[admin_ai] 반영 실패: {type(err).__name__}")
                result["error"] = "반영하지 못했어요"
        results.append(result)
    chat.reset_cache()
    return {"results": results}
