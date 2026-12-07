"""해안 장소 주소 (제주바당풍덩). docs/api.md 의 '/coast/spots' 약속을 지키는지 확인합니다."""

COAST_FIELDS = {
    "id", "num", "name", "kind", "area", "sido_nm", "gugun_nm", "beach_knd", "beach_wid", "beach_len",
    "lat", "lng", "one_liner", "plogging", "view_only", "story", "dolphin", "designated", "link_addr", "link_nm",
    "image_url", "image_credit", "image_source_url", "image_is_example", "source",
}


def test_coast_list_is_in_round_order(client):
    body = client.get("/coast/spots").json()
    assert body["total"] == 6
    # 북 → 동 → 남 → 서, 같은 지역 안에서는 num 순서
    assert [s["id"] for s in body["items"]] == ["hamdeok", "dodu", "seongsan", "bomok", "sindo", "hyeopjae"]
    assert set(body["items"][0]) == COAST_FIELDS


def test_coast_filters(client):
    north = client.get("/coast/spots", params={"area": "북쪽"}).json()
    assert [s["id"] for s in north["items"]] == ["hamdeok", "dodu"]
    ports = client.get("/coast/spots", params={"kind": "포구"}).json()
    assert {s["id"] for s in ports["items"]} == {"bomok", "dodu", "sindo"}
    plog = client.get("/coast/spots", params={"plogging": "true"}).json()
    assert all(s["plogging"] for s in plog["items"]) and plog["total"] == 2
    both = client.get("/coast/spots", params={"area": "북쪽", "kind": "해변"}).json()
    assert [s["id"] for s in both["items"]] == ["hamdeok"]


def test_coast_bad_values_are_rejected(client):
    assert client.get("/coast/spots", params={"area": "가운데"}).status_code == 422
    assert client.get("/coast/spots", params={"kind": "산"}).status_code == 422


def test_coast_detail_and_404(client):
    spot = client.get("/coast/spots/seongsan").json()
    assert spot["name"] == "성산일출봉"
    assert spot["view_only"] == "자연유산 보호구역이에요."
    assert spot["beach_wid"] is None  # 샘플은 지어내지 않고 비움
    missing = client.get("/coast/spots/없는곳")
    assert missing.status_code == 404
    assert "detail" in missing.json()


def test_coast_dolphin_filter(client):
    """dolphin=true 면 돌고래 안내가 있는 곳만, false 면 없는 곳만"""
    yes = client.get("/coast/spots", params={"dolphin": "true"}).json()
    assert [s["id"] for s in yes["items"]] == ["sindo"]
    assert yes["items"][0]["dolphin"] == "돌고래가 자주 보여요."
    no = client.get("/coast/spots", params={"dolphin": "false"}).json()
    assert "sindo" not in {s["id"] for s in no["items"]} and no["total"] == 5


def test_coast_migration_008_is_safe_to_rerun():
    """008 은 SQL Editor 에서 여러 번 실행해도 안전해야 합니다: 칸 추가는 if not exists, 장소는 같은 id 를 덮어쓰기."""
    from pathlib import Path

    sql = (Path(__file__).parents[2] / "supabase" / "migrations" / "008_coast_more_spots.sql").read_text(encoding="utf-8")
    assert "add column if not exists designated" in sql
    assert "on conflict (id) do update set" in sql
    assert sql.count("\n  ('") == 40                  # 40곳
    assert sql.count("'해변', ") >= 20 and "'화순금모래해수욕장'" in sql and "'신양섭지해수욕장'" in sql
    assert "OpenStreetMap" in sql and "15058519" in sql   # 출처 표기
