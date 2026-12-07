"""주소별 동작. docs/api.md 의 약속을 지키는지 확인합니다."""


def test_health_and_meta(client):
    assert client.get("/health").json() == {"status": "ok"}
    meta = client.get("/meta").json()
    assert "바다" in meta["themes"]
    assert meta["areas"] == ["제주시", "서귀포시", "동부", "서부"]
    assert "쇼핑" in meta["categories"]


# ---------------------------------------------------------------- 관광지

def test_spots_default_page(client):
    body = client.get("/spots").json()
    assert body["size"] == 20 and body["next_cursor"] is None  # 12곳뿐이라 한 묶음에 끝
    assert len(body["items"]) == 12
    first = body["items"][0]
    assert set(first) == {"id", "title", "category", "area", "address", "lat", "lng", "image_url", "image_credit", "image_source_url", "overview", "one_liner", "theme_tags", "indoor"}


def test_spots_cursor_paging_walks_all_without_repeats(client):
    seen, cursor = [], None
    for _ in range(10):
        body = client.get("/spots", params={"size": 5, **({"cursor": cursor} if cursor else {})}).json()
        seen += [s["id"] for s in body["items"]]
        cursor = body["next_cursor"]
        if cursor is None:
            break
    assert seen == list(range(1, 13))  # 5 + 5 + 2, 겹치거나 빠진 것 없음


def test_spots_cursor_is_not_shaken_by_inserts_in_front(client, repo):
    first = client.get("/spots", params={"size": 5}).json()
    assert first["next_cursor"] == 5
    repo.spots.insert(0, {**repo.spots[0], "id": 0})  # 넘겨 보는 사이 앞쪽에 하나 더해짐
    second = client.get("/spots", params={"size": 5, "cursor": 5}).json()
    assert [s["id"] for s in second["items"]] == [6, 7, 8, 9, 10]  # 쪽 번호 방식이면 5가 또 나옴


def test_spots_bad_query_is_rejected(client):
    assert client.get("/spots", params={"size": 0}).status_code == 422
    assert client.get("/spots", params={"size": 51}).status_code == 422
    assert client.get("/spots", params={"cursor": -1}).status_code == 422


def test_spot_detail_and_404(client):
    assert client.get("/spots/1").json()["title"] == "성산일출봉"
    missing = client.get("/spots/9999")
    assert missing.status_code == 404
    assert "detail" in missing.json()
