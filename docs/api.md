# API 명세 — 제주 한 바퀴

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs`
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`).
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### CoastSpot (해안 장소 — 제주바당풍덩)

기업 과제 '제주 해안 관광, 미리 보고 즐기기'용 해안 장소 40곳(지정 해수욕장 12곳 전부 · 알려진 해변 · 주요 포구, `008_coast_more_spots.sql`). 항목 일부는 공공데이터 '해양수산부_해수욕장정보 서비스'와 같은 이름을 snake_case 로 씁니다(`gugun_nm`, `beach_knd`, `beach_wid`, `beach_len`).

```json
{
  "id": "hamdeok",
  "num": 1,
  "name": "함덕해수욕장",
  "kind": "해변",
  "area": "북쪽",
  "sido_nm": "제주",
  "gugun_nm": "제주시",
  "beach_knd": "모래",
  "beach_wid": null,
  "beach_len": null,
  "lat": 33.543,
  "lng": 126.669,
  "one_liner": "옥빛 얕은 바다와 서우봉이 함께 보이는 해변",
  "plogging": true,
  "view_only": null,
  "story": null,
  "dolphin": null,
  "designated": true,
  "link_addr": "https://www.visitjeju.net",
  "link_nm": "비짓제주",
  "image_url": "/coast/free/hamdeok.jpg",
  "image_credit": "Hong Da Hyeon · CC0",
  "image_source_url": "https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg",
  "image_is_example": false,
  "source": "sample"
}
```

- `kind`: 해변 · 명소 · 포구 / `area`: 북쪽 · 동쪽 · 남쪽 · 서쪽
- `beach_wid` · `beach_len`(m)은 샘플이라 `null`. 공공데이터를 연결하면 채워집니다.
- `image_url` 은 웹(`web/public`)에 있는 사진 경로입니다. `image_is_example` 이 `true` 면 그 장소가 아닌 예시 사진입니다.
- `view_only`: 보기만 해야 하는 까닭(해녀 작업장 · 보호구역 등), 없으면 `null`
- `dolphin`: 남방큰돌고래가 자주 보인다고 알려진 곳이면 그 안내, 없으면 `null`
- `designated`: 제주특별자치도 지정 해수욕장(12곳)이면 `true` (008 에서 추가. 관리자 고치기 `PATCH` 에서도 보낼 수 있음)
- 출처: 지정 해수욕장 목록 — 해양수산부_해수욕장정보 서비스(공공데이터포털 15058519) · 제주특별자치도 개장 발표 / 위치 — © OpenStreetMap 기여자(ODbL). 화면의 지도 아래에 늘 보여 줍니다.

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 (커서 페이징 `cursor` · `size`) |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/coast/spots` | - | 해안 장소 목록 (`area` · `kind` · `plogging` 으로 거르기) |
| GET | `/coast/spots/{id}` | - | 해안 장소 한 곳 (`id` 는 `hamdeok` 같은 글자, 없으면 404) |
| POST | `/chat` | 선택 | 풍덩이 챗봇 (해양레저 · 줍깅 · 쓰레기 버리는 곳 · 해녀 · 좋은 달). 로그인 없이 무료 3번, 로그인하면 계정마다 3번, 그 뒤는 내 키 |
| GET | `/chat/usage` | 선택 | 풍덩이 무료 횟수 (`free_limit` · `free_used` · `free_left`) |
| POST | `/chat/key-check` | 필요 | 내 Gemini 키가 쓸 수 있는 키인지 (`X-Gemini-Key` 머리말) |
| GET | `/consent` | 필요 | 개인정보 수집 · 이용 동의 상태 (`version` · `agreed` · `agreed_at`) |
| POST | `/consent` | 필요 | 동의를 기록 (`version` · `privacy` · `age14`) |
| DELETE | `/consent` | 필요 | 동의 철회 — 동의 기록과 내 풍덩이 사용 기록을 지움 |
| GET | `/admin/me` | 필요 | 내가 관리자인지 (`email` · `admin`) |
| GET | `/admin/coast/spots` | 관리자 | 해안 장소 목록 · 검색 (`q` · `area` · `kind`, 커서 페이징 `cursor` · `size`) |
| POST | `/admin/coast/spots` | 관리자 | 해안 장소 추가 (같은 `id` 가 있으면 409) |
| PATCH | `/admin/coast/spots/{id}` | 관리자 | 해안 장소 고치기 (보낸 칸만, 없으면 404) |
| DELETE | `/admin/coast/spots/{id}` | 관리자 | 해안 장소 지우기 (없으면 404) |
| POST | `/admin/ai/plan` | 관리자 | AI(Gemini)에게 지시 → 바꿀 내용 **미리 보기** (DB 는 그대로) |
| POST | `/admin/ai/apply` | 관리자 | 미리 보기에서 고른 바꿀 내용을 반영 |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | - | AI 일정 짜기 |
| GET | `/me` | 필요 | 로그인한 사용자 |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |

### GET /status

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

my-jeju(제주바당풍덩) 서버는 아래 모양입니다. (교재 전체판의 `ai` · `login` · `photos` 는 이 서버에 없습니다)

```json
{ "database": "ok", "coast_spots": 16, "supabase_url": true, "service_role_key": true, "error": null }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 표가 없음). `error` 면 `coast_spots` 는 `null`.
- `coast_spots`: 해안 장소 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `supabase_url` · `service_role_key`: 환경변수가 들어 있는지(`true`/`false`)만. 값은 보여 주지 않습니다.
- `error`: `database` 가 `error` 일 때 오류의 종류 이름(예: `RuntimeError`). 오류 내용은 키가 섞일 수 있어 보내지 않고, 자세한 것은 서버 로그에서 봅니다.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]
}
```

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `cursor` | `20` | 앞 묶음의 `next_cursor`(그 id 다음부터). 처음에는 비움 |
| `size` | `20` | 한 묶음 개수(1~50, 기본 20) |

응답 (커서 페이징 — 아래 "커서 페이징" 참고):

```json
{ "items": [ Spot, ... ], "next_cursor": 20, "size": 20 }
```

### GET /coast/spots

| 인자 | 기본값 | 설명 |
|---|---|---|
| `area` | - | 북쪽 · 동쪽 · 남쪽 · 서쪽 (다른 값이면 422) |
| `kind` | - | 해변 · 명소 · 포구 (다른 값이면 422) |
| `plogging` | - | `true` 면 줍깅하기 좋은 곳만 |
| `dolphin` | - | `true` 면 돌고래가 자주 보이는 곳만, `false` 면 그 밖의 곳 |

응답: `{ "items": [CoastSpot, ...], "total": 40 }` — 섬 한 바퀴 순서(북 → 동 → 남 → 서), 같은 지역 안에서는 `num` 순서

페이지를 나누지 않습니다. 지도에 모든 장소를 한꺼번에 찍어야 하고, 장소가 수십 곳뿐이라서요.

### 바다 레저 (주소 없음 — 검토만)

장소별 요트 · 서핑 · 카약 · 스노클링 · 잠수함 안내는 지금 **서버 주소가 없고** 웹의 `web/src/lib/leisure.ts` 에 있습니다. 공식 링크(`spot-links.ts`)처럼 사람이 여러 자료로 확인해 엮은 글이고, 요금 · 운영 시간은 적지 않고 '대한민국 구석구석' 검색 · 비짓제주로 보냅니다.

TourAPI 로 서버에서 불러오는 방식 검토 (2026-12-07):

- 쓸 수 있는 것: 한국관광공사 국문 관광정보 서비스의 지역 기반 목록에서 `areaCode=39`(제주) · `contentTypeId=28`(레포츠)을 받으면 업체 이름 · 주소 · 좌표 · 대표 사진이 옵니다. 상세 소개에서 이용 시간 · 요금 글을 받을 수 있지만 업체가 고친 때를 알 수 없어 화면에는 '공식 링크'로만 쓰는 것이 안전합니다.
- 만든다면: `services/leisure.py` 가 TourAPI 를 불러 해안 장소 좌표에서 가까운(예: 2km) 레포츠만 골라 하루 동안 기억(캐시)하고, `GET /coast/spots/{id}/leisure` 로 돌려줌. 키가 없거나 TourAPI 가 실패하면 빈 목록 + 지금의 손으로 엮은 안내.
- 지금 만들지 않은 까닭: `api/.env` 의 `TOUR_API_KEY` 가 비어 있어 실제 응답을 확인할 수 없음 (확인하지 못한 코드를 넣지 않기). 키를 받으면 위 방식으로 더할 수 있습니다.

### 줍깅 일정 (주소 없음 — 원문 링크로 대신)

제주플로깅(jejuplogging.kr)의 단체 플로깅 일정은 **서버가 가져오지 않습니다.** 웹 `/coast/cleanup#schedule` 에 원문 링크(`lib/cleanup.ts` 의 `PLOGGING_SCHEDULE`)만 둡니다.

검토 (2026-12-07):

- `robots.txt` 는 `User-agent: * / Allow: /` 로 막지 않음.
- 그러나 이용약관(2025-06-04 시행) 제9조 ①나 — '서비스에서 얻은 정보를 플랫폼의 사전승낙 없이 회원의 이용 이외의 목적으로 복제하거나 … 타인에게 제공하는 행위'를 금지. 일정 제목 · 장소 · 날짜를 우리 화면에 옮겨 싣는 것이 여기에 걸릴 수 있어 하지 않음.
- 목록은 '내 위치정보 기준 한 달 안' 단체 플로깅이고 쪽 넘김이 자바스크립트라, 긁어 와도 보는 사람과 다른 목록이 될 수 있음.
- 승낙을 받으면: `services/plogging.py` 가 목록 쪽을 하루 몇 번만 받아(캐시) 제목 · 날짜 · 장소 · 상태 · 원문 링크(`?act=view&seq=`)만 뽑고, `GET /plogging/schedules` → `{ "items": [...], "source": "제주플로깅", "fetched_at": "..." }`. 실패하면 빈 목록 + 원문 링크. 화면은 서버가 꺼져도 원문 링크를 보여 줌.

### 커서 페이징

목록이 길어질 수 있는 주소(`GET /spots`, `GET /admin/coast/spots`)는 쪽 번호(page) 대신 **커서**로 나눕니다.

- 처음에는 `cursor` 없이 부르고, 응답의 `next_cursor` 를 다음 요청의 `cursor` 로 그대로 보냅니다. `next_cursor` 가 `null` 이면 끝입니다.
- 서버는 `size + 1` 개를 가져와 하나가 더 오면 "뒤에 더 있다"고 판단합니다(전체 개수를 세지 않아도 됨).
- 쪽 번호 방식과 달리, 넘겨 보는 사이에 앞쪽에 장소가 더해지거나 지워져도 같은 것이 두 번 나오거나 빠지지 않습니다. 커서가 "몇 번째"가 아니라 "어느 것 다음"이기 때문입니다.
- 커서 모양이 틀리면 `422`.

### POST /chat

풍덩이 챗봇. 서버가 Gemini 를 부르고, 화면은 이 주소만 부릅니다. (서버 키는 `api/.env` 의 `GEMINI_API_KEY` 에만)

로그인 · 횟수 · 내 키:

- **로그인은 선택**: `Authorization: Bearer <구글 로그인 토큰>` 을 보내면 로그인한 사람으로, 안 보내면 로그인 안 한 사람으로 셉니다. 토큰을 보냈는데 틀리거나 만료됐으면 `401`(조용히 익명으로 바꾸지 않음 — 화면이 다시 로그인하게). 서버는 Supabase 가 확인해 준 사용자 ID 만 씁니다.
- **로그인 안 한 사람 — 무료 3번**: 화면이 브라우저 · 기기마다 만든 임의 id 를 `X-Anon-Id` 머리말로 보냅니다(영문 · 숫자 · `-` · `_` 16~64자, 모양이 틀리면 없는 것으로 봄). 서버는 이 id 와 접속 IP(`x-forwarded-for` 의 첫 값, 없으면 연결 주소)를 **각각 해시로만** 적습니다 — 원래 IP · id 는 저장하지 않습니다. id 로 센 횟수와 IP 로 센 횟수 중 **하나라도** 3번이면 다 쓴 것입니다(브라우저를 바꿔도, 같은 브라우저로 IP 를 바꿔도 더 받지 못하게).
- **로그인한 사람 — 계정마다 3번**: 로그인 전에 익명으로 쓴 횟수와 **합치지 않습니다**. 그래서 "무료를 다 썼어요 → 로그인하면 3번 더"가 됩니다. 로그인한 요청은 IP 를 적지 않습니다.
- 서버 키로 AI 가 답한 횟수만 셉니다(간단 안내 · 내 키는 세지 않음).
- **내 키**: `X-Gemini-Key: <내 Gemini 키>` 머리말을 보내면 그 키로 답하고 무료 횟수를 쓰지 않습니다. 서버는 그 요청에만 쓰고 저장 · 기록하지 않습니다. 화면은 키를 그 기기에만 둡니다(웹: 브라우저 localStorage, 앱: 기기 보안 저장소).
- **무분별한 호출 막기**: 1분에 5번, 하루(한국 날짜)에 100번까지(내 키 · 간단 안내도 셈). 로그인했으면 계정마다, 안 했으면 익명 id 마다 · IP 마다(하나라도 넘으면). 넘으면 `429`.
- 무료 3번을 다 쓰고 내 키도 없으면 `402` — `{"detail": {"code": "free_used_up", "message": "..."}}`. 화면은 '로그인하기(로그인 안 했을 때) · 내 키 넣기' 안내를 엽니다.
- 내 키가 틀렸으면 `400` — `{"detail": {"code": "bad_key", "message": "..."}}`.

요청:

```json
{ "message": "월정리에서 뭐 할 수 있어요?", "history": [ { "role": "user", "text": "..." }, { "role": "bot", "text": "..." } ] }
```

- `message` 필수(1~500자). `history` 는 앞선 대화(최대 10개, `role` 은 `user` 또는 `bot`, `text` 1~2000자). 화면은 최근 것만 보냅니다.

응답:

```json
{
  "mode": "ai",
  "answer": "월정리해변에서는 ... (공식 링크에서 확인하세요)",
  "spots": [ { "id": "woljeong", "name": "월정리해변" } ],
  "links": [ { "label": "월정리 투명카약 · SUP", "url": "https://www.visitjeju.net/..." } ],
  "key_source": "server",
  "free_left": 2
}
```

- `key_source`: `server`(무료 횟수로 답함) · `user`(내 키로 답함) · `none`(AI 를 쓰지 않은 간단 안내).
- `free_left`: 남은 무료 횟수(0~3).

- `mode`: `ai`(Gemini 가 답함) 또는 `guide`(키가 없거나 Gemini 가 응답하지 않아 정해진 안내로 답함). 화면은 `guide` 일 때 "간단 안내" 표시를 붙입니다.
- `spots`: 답에 나온 해안 장소(DB 에 있는 곳만). 화면은 `/coast?spot={id}` 로 이어 줍니다.
- `links`: 답에 나온 장소 · 주제의 공식 링크. 운항 시간 · 요금 · 결항 · 개방 여부는 답에 적지 않고 이 링크로 보냅니다.
- 안내 주제: 해양레저 · 줍깅 · 쓰레기 버리는 곳 · 해녀 · **용천수** · 바다 보기 좋은 달. 용천수는 '용천수 · 노천탕 · 물칸'이 질문에 나오면 `guide` 로도 정해진 안내를 보여 줍니다. 요청 · 응답 모양은 바뀌지 않았습니다.
- 용천수는 마셔도 되는지 · 들어가도 되는지 · 여는 기간을 자료에 두지 않고 "현장 안내를 따라요"로 답합니다. 남은 개수는 자료마다 달라 단정하지 않습니다.
- 지키는 것(트윈쉽스 참고자료): 운항 · 요금 · 결항 · 개방 여부는 추측하지 않고 공식 링크 안내 / 안전 · 건강 · 법규는 일반 정보만, "현장 안내와 전문가 확인이 우선" / 자료에 없는 장소 · 사실은 "자료에 없어요", 해녀 작업장 · 마을어장 · 보호구역은 보기만.

### GET /chat/usage

로그인 선택 — `POST /chat` 과 같은 방법(토큰 또는 `X-Anon-Id` + IP)으로 셉니다. `{ "free_limit": 3, "free_used": 1, "free_left": 2 }`

### 개인정보 수집 · 이용 동의 (GET · POST · DELETE /consent)

구글 로그인이 곧 회원가입입니다. 화면은 **로그인 전에** 동의 창(필수 항목 2개: 개인정보 수집 · 이용 동의, 만 14세 이상 확인)을 띄우고, 둘 다 체크해야 구글로 보냅니다. 로그인하고 돌아오면 화면이 `POST /consent` 로 동의를 기록합니다. 방침의 전문은 [privacy-policy.md](privacy-policy.md), 화면의 `/privacy` 쪽.

- 모두 로그인 필요(`401`). 서버는 Supabase 가 확인해 준 사용자 ID 만 씁니다(요청 본문의 ID 를 믿지 않음).
- **방침 버전**: 서버의 `CONSENT_VERSION`(날짜 글자, 예 `2026-12-04`). 방침을 바꾸면 이 값을 올리고, 그러면 모두 다시 동의를 받습니다.
- `GET /consent` → `{ "version": "2026-12-04", "agreed": true, "agreed_at": "2026-12-04T01:02:03+00:00" }`. `agreed` 는 **지금 버전**에 동의했는지입니다(옛 버전만 동의했으면 `false`, `agreed_at` 은 `null`).
- `POST /consent` 요청 `{ "version": "2026-12-04", "privacy": true, "age14": true }` → 위와 같은 모양(`agreed: true`). `privacy` · `age14` 가 하나라도 `true` 가 아니면 `422`, `version` 이 서버의 지금 버전과 다르면 `409`(화면이 오래된 방침을 보여 준 것 — 새로 고쳐 다시 동의). 이미 동의한 사람이 또 보내도 오류 없이 처음 시각을 그대로 돌려줍니다.
- `DELETE /consent` → `{ "deleted": true }`. 이 계정의 동의 기록과 **풍덩이 사용 기록**을 지웁니다. (계정 자체의 삭제는 처리방침의 문의 창구로 요청 — 서버가 로그인 계정을 지우지는 않습니다.)
- **POST /chat 과의 관계**: 로그인한 사람이 지금 버전에 동의하지 않았으면 `403` — `{"detail": {"code": "consent_required", "message": "..."}}`. 화면은 동의 창을 다시 엽니다. 로그인하지 않은 사람은 동의 대상이 아니며(익명 id · IP 는 해시로만 기록 — 방침에 알림), 막지 않습니다.

### 관리자 — 해안 장소 고치기 (/admin)

관리자가 화면(`/admin`)에서 해안 장소(`CoastSpot`)의 소개 · 줍깅 여부 · 보기만 할 까닭 · 돌고래 안내 · 공식 링크 · 사진 출처를 직접 고칩니다. 고친 내용은 바다 지도(`/coast`)와 풍덩이 답에 곧바로 쓰입니다.

- **관리자 판별은 서버가 합니다.** 서버 환경변수 `ADMIN_EMAILS`(쉼표로 구분)에 적힌 이메일로 구글 로그인한 사람만 통과합니다. 이메일은 Supabase 가 토큰으로 확인해 준 값만 씁니다. 화면에서 메뉴를 숨기는 것은 편의일 뿐입니다.
- 토큰이 없거나 틀리면 `401`, 로그인했지만 관리자가 아니면 `403` (`/admin/me` 만 예외 — 누구나 로그인하면 `admin: false/true` 로 답).
- `GET /admin/me` → `{ "email": "a@b.com", "admin": false }`
- `GET /admin/coast/spots?q=함덕&area=북쪽&kind=해변&size=20&cursor=…` → `{ "items": [CoastSpot…], "total": n, "next_cursor": "1:14:samyang" }`. `q`(최대 40자)는 `id` · 이름 · 한 줄 소개 · 이야기 · 돌고래 안내에 그 글자가 들어 있는지(대소문자 무시). 섬 한 바퀴 순서. `total` 은 조건에 맞는 전체 수, `items` 는 그중 한 묶음(`size` 1~50, 기본 20). 커서는 `지역순서:num:id` 글자(마지막 장소 다음부터).
- `POST /admin/coast/spots` 요청 = `CoastSpot` 모양(`id` · `num` · `name` · `kind` · `area` · `gugun_nm` · `lat` · `lng` 는 꼭). → 만든 `CoastSpot` (`201`). 같은 `id` 가 있으면 `409`.
- `PATCH /admin/coast/spots/{id}` 요청 = 바꿀 칸만 (`id` 는 못 바꿈). → 고친 `CoastSpot`. 없으면 `404`.
- `DELETE /admin/coast/spots/{id}` → `{ "deleted": "hamdeok" }`. 없으면 `404`. 되돌릴 수 없으니 화면은 한 번 더 묻습니다.
- 값 검사(어기면 `422`): `id` 는 영어 소문자 · 숫자 · `-` 2~40자, `kind` 는 해변 · 명소 · 포구, `area` 는 북쪽 · 동쪽 · 남쪽 · 서쪽, `gugun_nm` 은 제주시 · 서귀포시, `lat` 33.0~34.0 · `lng` 126.0~127.0(제주 둘레), `link_addr` · `image_source_url` 은 `https://` 로 시작하거나 빈칸, `image_url` 은 `/` 또는 `https://` 로 시작하거나 빈칸.
- 고치면 풍덩이가 기억해 둔 장소 목록을 비워 다음 답부터 새 내용을 씁니다.

### 관리자 — AI 에게 시키기 (POST /admin/ai/plan · /admin/ai/apply)

관리자가 "함덕 한 줄 소개를 더 짧게", "서쪽 포구들 줍깅 표시 정리" 처럼 글로 시키면, 서버가 Gemini(서버 키 `GEMINI_API_KEY`)에 지금 DB 의 해안 장소 목록과 함께 묻고 **바꿀 내용 목록**을 돌려줍니다. 화면은 Gemini 를 직접 부르지 않습니다.

- 두 주소 모두 관리자만(`401` · `403`, 위 관리자 규칙과 같음). 서버에 Gemini 키가 없으면 `503`, AI 가 응답하지 않거나 답을 읽지 못하면 `502`.
- **두 단계**: `plan` 은 DB 를 바꾸지 않습니다. 관리자가 미리 보기에서 고른 것만 `apply` 로 보내야 바뀝니다.
- `POST /admin/ai/plan` 요청 `{ "instruction": "…" }`(1~500자) → 

```json
{
  "summary": "AI 가 한 일 한두 줄",
  "changes": [
    { "action": "update", "id": "hamdeok", "fields": { "one_liner": "…" }, "reason": "…" },
    { "action": "create", "id": "gimnyeong2", "fields": { "num": 41, "name": "…", "kind": "해변", "area": "동쪽", "gugun_nm": "제주시", "lat": 33.5, "lng": 126.7 }, "reason": "…" },
    { "action": "delete", "id": "dodu", "fields": {}, "reason": "…" }
  ],
  "dropped": [ { "action": "update", "id": "nowhere", "why": "없는 장소예요" } ]
}
```

- 서버가 AI 의 답을 다시 검사해 어긋난 것은 `changes` 에서 빼고 `dropped` 에 까닭을 적습니다: 없는 장소를 고치거나 지우기, 이미 있는 id 로 추가, 값 규칙(위 관리자 값 검사와 같음) 위반, **AI 가 바꿀 수 없는 칸**(사진 `image_*` · `source` — 출처를 지어낼 수 있어서), 바꿀 칸이 없는 고치기. 한 번에 최대 20개.
- `POST /admin/ai/apply` 요청 `{ "changes": [ 위 changes 중 고른 것 ] }`(1~20개) → `{ "results": [ { "action": "update", "id": "hamdeok", "ok": true, "error": null } ] }`. 반영 직전에 같은 검사를 다시 합니다(그사이 지워진 장소 등). 하나가 실패해도 나머지는 반영하고 `ok: false` 와 까닭을 돌려줍니다.

### POST /chat/key-check

로그인 필요. 머리말 `X-Gemini-Key` 의 키로 Gemini 모델 목록을 한 줄 받아 봅니다(글을 만들지 않아 요금 없음). `{ "valid": true }`. 키 모양이 틀리면 `{ "valid": false }`. Gemini 에 닿지 못하면 `503`.

### GET /weather

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ]
}
```

- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com" }
```

### 찜

- `GET /me/favorites` → `[ Spot, ... ]` (최근에 찜한 순)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정

- `GET /me/trips` → `[ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ]`
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)
