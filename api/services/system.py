"""운영 확인의 일: DB 에 닿는지, 환경변수가 들어 있는지 알려 줍니다.

키 값이나 오류 내용(키가 섞일 수 있음)은 돌려주지 않고, '있다/없다'와 오류 종류 이름만 돌려줍니다.
자세한 오류는 서버 로그에 남깁니다.
"""

import logging

from config import settings

log = logging.getLogger(__name__)


def status(make_repo) -> dict:
    """make_repo: DB 연결을 만드는 함수. 연결을 만들다 실패하는 것까지 잡으려고 함수째 받습니다."""
    info = {
        "database": "ok",
        "coast_spots": None,
        "supabase_url": bool(settings.supabase_url),
        "service_role_key": bool(settings.supabase_service_role_key),
        "error": None,
    }
    try:
        info["coast_spots"] = make_repo().count_coast_spots()
    except Exception as exc:  # 어떤 오류든 화면에는 종류만 알리고 서버는 계속 돕니다
        log.exception("DB 확인 실패")
        info["database"] = "error"
        info["error"] = type(exc).__name__
    return info
