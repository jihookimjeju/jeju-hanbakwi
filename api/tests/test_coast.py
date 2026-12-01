"""해안 장소 주소 (제주바당풍덩). docs/api.md 의 '/coast/spots' 약속을 지키는지 확인합니다."""

COAST_FIELDS = {
    "id", "num", "name", "kind", "area", "sido_nm", "gugun_nm", "beach_knd", "beach_wid", "beach_len",
    "lat", "lng", "one_liner", "plogging", "view_only", "story", "link_addr", "link_nm",
    "image_url", "image_credit", "image_source_url", "image_is_example", "source",
}


def test_coast_list_is_in_round_order(client):
    body = client.get("/coast/spots").json()
    assert body["total"] == 5
    # 북 → 동 → 남 → 서, 같은 지역 안에서는 num 순서
    assert [s["id"] for s in body["items"]] == ["hamdeok", "dodu", "seongsan", "bomok", "hyeopjae"]
    assert set(body["items"][0]) == COAST_FIELDS


def test_coast_filters(client):
    north = client.get("/coast/spots", params={"area": "북쪽"}).json()
    assert [s["id"] for s in north["items"]] == ["hamdeok", "dodu"]
    ports = client.get("/coast/spots", params={"kind": "포구"}).json()
    assert {s["id"] for s in ports["items"]} == {"bomok", "dodu"}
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
