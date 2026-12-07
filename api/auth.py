"""로그인 확인. (main 브랜치의 auth.py 에서 이 브랜치에 필요한 것만 옮겼어요)

화면(웹·앱)이 구글 로그인으로 받은 토큰을 `Authorization: Bearer <토큰>` 으로 보내면,
서버가 Supabase 에 "이 토큰 주인이 누구냐"고 물어 사용자를 확인합니다.
화면이 보낸 사용자 ID 를 그대로 믿지 않는 것이 핵심입니다.
"""

import httpx
from fastapi import Depends, Header, HTTPException

from config import settings
from schemas import User

# 연결은 한 번만 만들어 계속 씁니다. 부를 때마다 새로 만들면 매번 0.2초쯤 더 걸립니다.
_http = httpx.Client(timeout=5)


def verify_token(token: str) -> User | None:
    """Supabase 에 토큰을 확인받습니다. 틀리거나 만료됐으면 None."""
    if not settings.supabase_url:
        return None
    try:
        response = _http.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={"apikey": settings.supabase_service_role_key, "Authorization": f"Bearer {token}"},
        )
    except httpx.HTTPError:
        return None
    if response.status_code != 200:
        return None
    data = response.json()
    if not data.get("id"):
        return None
    return User(id=data["id"], email=data.get("email"))


def get_current_user(authorization: str | None = Header(default=None)) -> User:
    """로그인이 필요한 주소에 붙이는 문지기. 통과 못 하면 401."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
    user = verify_token(authorization[7:].strip())
    if user is None:
        raise HTTPException(status_code=401, detail="로그인 정보가 올바르지 않거나 만료되었습니다.")
    return user


def get_optional_user(authorization: str | None = Header(default=None)) -> User | None:
    """로그인을 해도 되고 안 해도 되는 주소(풍덩이)에 붙입니다. 토큰이 없으면 None.

    토큰을 보냈는데 틀렸으면 익명으로 슬쩍 바꾸지 않고 401 — 화면이 다시 로그인하게 하려고요.
    """
    if not authorization:
        return None
    return get_current_user(authorization)


def is_admin(user: User) -> bool:
    """서버 환경변수 ADMIN_EMAILS 에 적힌 이메일인가. 이메일은 Supabase 가 토큰으로 확인해 준 값만 씁니다."""
    return bool(user.email) and user.email.lower() in settings.admin_emails


def get_admin_user(user: User = Depends(get_current_user)) -> User:
    """관리자 주소에 붙이는 문지기. 로그인 안 했으면 401(get_current_user), 관리자가 아니면 403.

    화면에서 관리자 메뉴를 숨기는 것은 편의일 뿐이고, 실제로 막는 일은 여기서 합니다.
    """
    if not is_admin(user):
        raise HTTPException(status_code=403, detail="관리자만 쓸 수 있습니다.")
    return user
