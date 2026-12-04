# 제주바당풍덩

제주 해변과 포구를 **사진 · 지도 · 3D** 로 먼저 둘러보고, 직접 와서 풍덩 빠져 보게 돕는 여행 서비스입니다. (교재 '제주 한 바퀴'를 내 주제로 바꾼 `my-jeju` 브랜치)
화면이 **서버를 거쳐 DB** 를 쓰는 구조를 처음부터 끝까지 따라 만들며 완성했습니다.

## 목차

1. [무엇을 만들었나](#무엇을-만들었나)
2. [제출물 — 영상 · 포트폴리오 · 배포 주소 · QR](#제출물--영상--포트폴리오--배포-주소--qr)
3. [다시 열었을 때 — 빠른 시작](#다시-열었을-때--빠른-시작)
4. [문서](#문서) · [일차별 브랜치](#일차별-브랜치) · [지키는 규칙](#지키는-규칙)
5. [처음 실행하기 (자세히)](#처음-실행하기) · [VS Code 에서 작업하기](#vs-code-에서-작업하기)
6. [내 주제로 바꾸기](#내-주제로-바꾸기--두-가지만) · [쓰는 외부 서비스](#쓰는-외부-서비스-모두-무료-등급)

## 무엇을 만들었나

| 화면 (웹 · 앱 같은 구성) | 하는 일 |
|---|---|
| 홈 | 서비스 소개와 어디로 갈지 고르기 |
| 해안 지도 | 해변 · 포구 16곳을 지도와 사진으로 보기, 줍깅 좋은 곳 · 돌고래 보이는 곳 걸러 보기 |
| 바당마당 | 3D 바다에서 줍깅 · 물질 · 서핑 · 요트 · 스노쿨을 미리 해 보기 (웹은 '함께 보기'로 접속자끼리 위치 공유) |
| 바다 이야기 | 해녀 문화 · 제주 바다 이야기 · 축제 |
| 바다 지키기 | 안전 · 매너, 해변별 줍깅 코스와 쓰레기 버리는 곳 |
| 🐬 풍덩이 (챗봇) | 해양레저 · 줍깅 · 해녀 · 좋은 달을 물으면 Gemini 가 답함. **로그인 없이 처음 3번 무료**, 그 뒤는 로그인(3번 더) 또는 내 Gemini 키 |

```
[web  Next.js] ─┐
                ├─→ [api  FastAPI] ──→ Supabase (PostgreSQL · 구글 로그인)
[app  Flutter] ─┘            └──────→ Gemini (풍덩이 답)
```

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js, Tailwind) |
| `app/` | 앱 화면 (Flutter) — 웹의 다섯 메뉴를 옮긴 것. 실행법은 [app/README.md](app/README.md) |
| `api/` | 서버 (FastAPI) · 테스트 |
| `supabase/` | DB 테이블 정의 (SQL) |
| `docs/` | 문서 (아래 "문서" 표) |
| `dev/` | (강사용) Docker 로 띄우는 로컬 DB |

## 제출물 — 영상 · 포트폴리오 · 배포 주소 · QR

| 번호 | 무엇 | 어디 |
|---|---|---|
| 1 | 포트폴리오 PPT 파일 | [portfolio/jeju-badang-pungdeong.pptx](portfolio/jeju-badang-pungdeong.pptx) (33장 · 받아서 PowerPoint 로 열기) |
| 2 | 기능 소개 영상 파일 | [portfolio/jeju-badang-pungdeong-intro.mp4](portfolio/jeju-badang-pungdeong-intro.mp4) (1분 32초 · 1080p · 소리 없음 · 배포 웹 화면으로 만듦) |
| 3 | Vercel 배포 주소 | 웹 <https://jeju-hanbakwi-git-my-jeju-analoghooji-7405.vercel.app> (`my-jeju` 브랜치 미리 보기 배포) · 서버 <https://jeju-hanbakwi-api-weld.vercel.app/docs> |
| 4 | 배포 주소의 QR 코드 | 아래 그림 ([portfolio/qr_web.png](portfolio/qr_web.png)) |

<img src="portfolio/qr_web.png" alt="배포한 웹으로 가는 QR 코드" width="180">

- 주소 확인: 2026-12-04 에 웹 · 서버 `/health` 가 모두 응답(200)했습니다. 미리 보기 배포 주소는 브랜치마다 달라서, 정식 주소로 바꾸면 QR 도 다시 만들어야 합니다.
- QR 그림은 주소를 다시 읽어 맞는지까지만 확인했고, ⏳ 휴대폰으로 찍어 보는 확인은 아직 못 했습니다.

## 다시 열었을 때 — 빠른 시작

처음이 아니라 **이미 설치해 둔 PC 에서 다시 켜는 순서**입니다. (설치가 안 되어 있으면 아래 [처음 실행하기](#처음-실행하기))

**방법 A. 배포된 것 바로 보기** — 설치 없이 위 웹 주소(또는 QR)를 엽니다. 서버가 한동안 잠들어 있으면 첫 화면이 몇 초 늦을 수 있습니다.

**방법 B-1. 한 줄로 켜고 끄기** — 저장소 폴더에서 PowerShell 로:

```powershell
.\start.ps1    # 서버(8000) + 웹(3000)을 뒤에서 켜고 브라우저를 엽니다 (처음이면 설치도 해 줌)
.\stop.ps1     # 끄기
```

**방법 B-2. 직접 켜기** — 터미널(PowerShell) 두 개를 엽니다.

```powershell
# 터미널 1: 서버 (http://localhost:8000/docs)
cd C:\work\jeju\jeju-hanbakwi\api
.venv\Scripts\activate
uvicorn main:app --reload
```

```powershell
# 터미널 2: 웹 (http://localhost:3000)
cd C:\work\jeju\jeju-hanbakwi\web
npm run dev
```

1. 서버를 먼저, 웹을 나중에 켭니다. 서버가 꺼져 있어도 웹은 샘플 데이터로 열리고, 풍덩이는 '서버가 꺼져 있어요'를 보여 줍니다.
2. 브라우저에서 `http://localhost:3000` → 오른쪽 아래 🐬 풍덩이를 눌러 물어봅니다.
3. 앱은 서버를 켠 뒤 `cd app` → `flutter run -d chrome --dart-define-from-file=env.json` (자세한 것은 [app/README.md](app/README.md)).
4. 고친 뒤 확인: `api` 에서 `pytest`, `web` 에서 `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build`, `app` 에서 `flutter analyze` · `flutter test`.

막힐 때:

| 증상 | 확인할 것 |
|---|---|
| `uvicorn` 을 못 찾음 | `.venv\Scripts\activate` 를 했는지 (프롬프트 앞에 `(.venv)`) |
| 웹 3000 이 이미 사용 중 | 다른 `npm run dev` 가 켜져 있는지 → 끄거나 그 주소를 그대로 씀 |
| 풍덩이가 '서버가 꺼져 있거나 닿지 않아요' | 서버(8000)가 켜져 있는지, `web/.env.local` 의 `NEXT_PUBLIC_API_URL=http://localhost:8000` |
| 풍덩이가 '간단 안내'만 함 | `api/.env` 의 `GEMINI_API_KEY` 가 비어 있음 (없어도 정해진 안내로 답함) |
| 풍덩이가 '사용 기록을 확인하지 못했어요'(503) | DB 에 `supabase/migrations/005`, `006` 을 실행했는지, Supabase 에 닿는지 |

## 문서

| 문서 | 내용 |
|---|---|
| [구조와 설계](docs/architecture.md) | 층 나누기, 쓰인 설계 패턴, 자료가 흐르는 길, 테스트 전략 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (웹·앱이 함께 쓰는 약속) |
| [화면·디자인 기준](docs/design.md) | 디자인 토큰, 화면 구성 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급에 올리는 순서 |
| [운영과 수정](docs/operations.md) | 올린 뒤 살펴보기, 데이터 바꾸기, "이걸 바꾸려면 어디를", 사고 대응 |
| [일차별 브랜치](docs/steps.md) | `step-1` ~ `step-6` 쓰는 방법 |
| [체크리스트](docs/CHECKLIST.md) | 무엇을 확인했고 무엇이 남았는지 |
| [코드 분석 기록](docs/code-analysis-2026-11-20.md) | 고친 것, 보류·기각한 것과 이유 |
| [사진 출처](docs/photo-credits.md) | 샘플 사진의 저작자와 라이선스 |

## 일차별 브랜치

`main` 은 완성본이고, `step-1` ~ `step-6` 은 각 일차 수업이 끝났을 때의 상태입니다. 전날 다 못 끝냈으면 그날 브랜치에서 다시 시작할 수 있습니다. 쓰는 방법은 [docs/steps.md](docs/steps.md).

| 브랜치 | 그날까지 있는 것 |
|---|---|
| `step-1` | Next.js 첫 화면 한 장 |
| `step-2` | 홈·탐색·상세(임시 데이터), DB 테이블, 서버 첫 API |
| `step-3` | 외부 데이터 가공·적재, 날씨, 웹과 서버 연결 |
| `step-4` | 구글 로그인, 찜 |
| `step-5` | AI 일정, 일정 저장, 앱 홈·탐색·상세 |
| `step-6` | 앱 로그인·찜·AI 플래너 (= `main`) |

## 지키는 규칙

1. 화면(web, app)은 DB · AI · 외부 API 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.** 예외는 구글 로그인과, 웹 바당마당 '함께 보기'의 실시간 접속자 표시(Supabase Presence)뿐입니다.
2. **비밀 키는 `api/.env` 에만** 둡니다. `.env` 파일은 git 에 올라가지 않습니다. 풍덩이에서 사용자가 넣는 **자기 Gemini 키**는 그 사람 기기에만 두고, 물을 때만 서버로 보냅니다(서버는 저장하지 않음).
3. 풍덩이 무료 3번은 **로그인 없이도** 셉니다. 접속 IP 와 기기 임의 id 는 원본이 아니라 **해시로만** 기록합니다.

## 처음 실행하기

준비물: Node.js 22 이상 · Python 3.12 이상 · Supabase 프로젝트
폴더는 `C:\work\jeju-hanbakwi` 처럼 **영문 경로**에 두세요.

### 1. DB 만들기

Supabase 대시보드 > SQL Editor 에 [`supabase/migrations/`](supabase/migrations) 의 SQL 파일을 **번호 순서대로**(001 → 006) 붙여 넣고 실행합니다. (005 는 풍덩이 사용 기록, 006 은 로그인 없는 무료 3번) 이어서 [`supabase/seed_step2.sql`](supabase/seed_step2.sql)(임시 관광지 12건)과 [`supabase/seed_coast.sql`](supabase/seed_coast.sql)(해안 장소 16곳)을 실행합니다.

### 2. 서버 (api)

```bash
cd api
python -m venv .venv
.venv\Scripts\activate            # macOS·Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env            # 그다음 .env 를 열어 값을 채웁니다
uvicorn main:app --reload
```

`http://localhost:8000/docs` 에서 주소를 직접 눌러 볼 수 있습니다. 테스트는 `pytest`.

### 2-1. 로컬 도커 DB 로 해 보기 (Supabase 없이, 제주바당풍덩 해안 장소 16곳 포함)

Docker Desktop 을 켠 뒤, 저장소 맨 위 폴더에서:

```powershell
docker compose -f dev/docker-compose.yml up -d
```

처음 만들 때 001 → 002 → 003(해안 장소 표) → 004(돌고래 안내 칸)가 자동으로 실행됩니다. 이어서 데이터를 넣습니다.

```powershell
Get-Content supabase/seed_step2.sql | docker compose -f dev/docker-compose.yml exec -T db psql -U postgres
Get-Content supabase/seed_coast.sql | docker compose -f dev/docker-compose.yml exec -T db psql -U postgres
```

`api/.env` 에는 `SUPABASE_URL=http://localhost:54321`, `SUPABASE_SERVICE_ROLE_KEY=local.dev.key` 를 넣고 서버를 켭니다.
확인: `http://localhost:8000/coast/spots` (해안 장소 16곳), `?dolphin=true` 면 돌고래 보이는 곳만. 끌 때는 `docker compose -f dev/docker-compose.yml down`(데이터는 남음).

해안 장소 데이터를 고쳤다면(웹의 `src/lib/coast-data.ts` 등) `web` 폴더에서 `node scripts/export-coast-seed.mjs` 로 `supabase/seed_coast.sql` 을 다시 만들고 위 명령으로 다시 넣습니다.
이미 만들어 둔 도커 DB 에 003 · 004 가 없으면 `Get-Content supabase/migrations/003_coast.sql | docker compose -f dev/docker-compose.yml exec -T db psql -U postgres` 처럼 003 · 004 를 차례로 한 번씩 실행합니다.

### 3. 웹 (web)

```bash
cd web
npm install
copy .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000 을 채웁니다
npm run dev
```

`http://localhost:3000`

## VS Code 에서 작업하기

1. VS Code 에서 **이 저장소 폴더 하나**를 엽니다. (`파일 > 폴더 열기`) 오른쪽 아래에 뜨는 "권장 확장 설치"를 누릅니다.
2. `Ctrl+Shift+P` → `Tasks: Run Task` 에서 고릅니다.

| 작업 | 하는 일 |
|---|---|
| 서버 + 웹 함께 실행 | 터미널 두 개에 서버(8000)와 웹(3000)을 띄움 |
| 검사: 서버 테스트 / 웹 | 고친 뒤 깨진 곳이 없는지 확인 |

3. 로컬에서 확인하는 주소: 웹 `http://localhost:3000` · 서버 `http://localhost:8000/docs`

## 내 주제로 바꾸기 — 두 가지만

| 바꾸는 것 | 고치는 파일 |
|---|---|
| ① 데이터 | `api/constants.py`(테마 목록) · `web/src/lib/sample-spots.json`(임시 관광지) · `supabase/seed_step2.sql` |
| ② 브랜드 | `web/src/lib/brand.ts` · `web/src/app/globals.css`(색) |

더 많은 "이걸 바꾸려면 어디를"은 [운영과 수정](docs/operations.md)에, 올리는 방법은 [배포 안내](docs/deploy.md)에 있습니다.

## 쓰는 외부 서비스 (모두 무료 등급)

Supabase · Vercel · Google Gemini(풍덩이) · Open-Meteo
