"""개인정보 수집 · 이용 동의: 지금 방침 버전, 동의 기록 · 확인 · 철회.

방침의 전문은 docs/privacy-policy.md. 방침을 바꾸면 아래 CONSENT_VERSION 과
웹 lib/privacy.ts · 앱 lib/privacy.dart 의 버전을 함께 올립니다(그러면 모두 다시 동의).
DB 는 repo 의 consent 함수로만 읽고 씁니다. 기록은 사용자 ID · 버전 · 시각뿐입니다.
"""

from fastapi import HTTPException

CONSENT_VERSION = "2026-12-04"


def _db(call, *args):
    """표가 없거나 DB 가 꺼져 있으면 동의를 확인 · 기록할 수 없으니 막고 503 으로 알립니다."""
    try:
        return call(*args)
    except Exception as err:
        print(f"[consent] DB 오류: {type(err).__name__}")
        raise HTTPException(status_code=503, detail="잠시 뒤에 다시 해 주세요. (동의 기록을 확인하지 못했어요)") from err


def status(repo, user_id: str) -> dict:
    row = _db(repo.get_consent, user_id, CONSENT_VERSION)
    return {"version": CONSENT_VERSION, "agreed": row is not None, "agreed_at": row["agreed_at"] if row else None}


def record(repo, user_id: str, version: str, privacy: bool, age14: bool) -> dict:
    """필수 항목 둘이 모두 true 이고 화면이 본 방침이 지금 버전일 때만 기록합니다."""
    if not (privacy and age14):
        raise HTTPException(status_code=422, detail="필수 항목(개인정보 수집 · 이용 동의, 만 14세 이상)에 모두 동의해야 해요.")
    if version != CONSENT_VERSION:
        raise HTTPException(status_code=409, detail="방침이 바뀌었어요. 화면을 새로 고쳐 다시 동의해 주세요.")
    _db(repo.add_consent, user_id, CONSENT_VERSION)
    return status(repo, user_id)


def withdraw(repo, user_id: str) -> dict:
    _db(repo.delete_user_data, user_id)
    return {"deleted": True}


def require(repo, user_id: str) -> None:
    """로그인한 사람이 지금 방침에 동의하지 않았으면 403 consent_required."""
    if not status(repo, user_id)["agreed"]:
        raise HTTPException(
            status_code=403,
            detail={"code": "consent_required", "message": "개인정보 수집 · 이용에 동의하면 쓸 수 있어요."},
        )
