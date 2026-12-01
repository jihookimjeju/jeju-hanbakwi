"""운영 확인 /status: DB 에 닿는지 알려 주고, 키 값이나 오류 내용은 내보내지 않는지 확인합니다."""

import main
from routers.system import repo_maker


def test_status_ok_counts_coast_spots(client, repo):
    main.app.dependency_overrides[repo_maker] = lambda: (lambda: repo)
    body = client.get("/status").json()
    assert body["database"] == "ok"
    assert body["coast_spots"] == 6
    assert body["error"] is None
    # 테스트에서는 키를 비워 두므로 '없음'으로 나옴 (conftest.no_real_keys)
    assert body["supabase_url"] is False and body["service_role_key"] is False


def test_status_reports_error_kind_without_message(client):
    def broken():
        raise RuntimeError("secret-looking-value-should-not-leak")

    main.app.dependency_overrides[repo_maker] = lambda: broken
    res = client.get("/status")
    assert res.status_code == 200  # 서버는 죽지 않고 알려 줌
    body = res.json()
    assert body == {"database": "error", "coast_spots": None, "supabase_url": False, "service_role_key": False, "error": "RuntimeError"}
    assert "secret" not in res.text


def test_status_without_keys_is_error_not_500():
    """키가 없으면 진짜 repo 를 만들다 실패 → 500 이 아니라 database: error"""
    from fastapi.testclient import TestClient

    res = TestClient(main.app).get("/status")
    assert res.status_code == 200
    assert res.json()["database"] == "error"
