# 제주바당풍덩 — 가기 전에 미리 풍덩, 제주 해안 미리 보기

트윈쉽스 과제 **"제주 해안 명소와 포구를 가기 전에 미리 보고 즐기게 하려면?"** 에 답하는 서비스입니다. 제주 해변 · 포구 40곳을 **사진 · 지도 · 3D** 로 먼저 둘러보고, 아바타로 바다 활동을 미리 해 본 뒤 직접 와서 풍덩 빠져 보게 돕습니다. (학습용 결과물 · 2026. 11. 30 ~ 12. 09)

## 목차

1. [소개](#1-소개)
2. [화면](#2-화면)
3. [주소 (웹 · 서버 · 영상 · 포트폴리오)](#3-주소-웹--서버--영상--포트폴리오)
4. [구조 그림](#4-구조-그림)
5. [내가 바꾼 것](#5-내가-바꾼-것)
6. [막혔던 것과 해결한 방법](#6-막혔던-것과-해결한-방법)
7. [배운 점](#7-배운-점)
8. [출처](#8-출처)

부록: [빠른 시작](#다시-열었을-때--빠른-시작) · [문서](#문서) · [지키는 규칙](#지키는-규칙) · [처음 실행하기](#처음-실행하기)

## 1. 소개

| 화면 (웹 · 앱 같은 구성) | 하는 일 |
|---|---|
| 홈 | 서비스 소개와 어디로 갈지 고르기 |
| 해안 지도 | 해변 · 포구 40곳(지정 해수욕장 12곳 포함)을 지도와 실제 사진으로 보기, 줍깅 좋은 곳 · 돌고래 보이는 곳 걸러 보기, 근처 화장실 위치 |
| 바당마당 (3D) | 물멍 · 줍깅 · 물질 · 서핑 · 요트 · 스노쿨을 미리 해 보기. 해변마다 다른 풍경, 낮 · 노을 · 밤, 한치배 밤바다, 해녀 · 바다 지킴이 · 불턱 (웹은 '함께 보기'로 접속자끼리 위치 공유) |
| 바다 이야기 | 해녀 문화 · 바다 생물 도감 · 한치배 밤바다 · 축제 · 제주 해안 이야기 |
| 바다 지키기 | 안전 · 매너, 해변별 줍깅 코스와 쓰레기 버리는 곳, 함께 줍는 단체 |
| 마을 해양레저 | 서핑 · 다이빙 · 카약 · 낚시 체험장 80곳(제주관광공사 공공데이터, 2022-09-30 기준)을 시별로 보기. 요금 · 운영은 업체에 확인 |
| 관리자 | 관리자 이메일만 장소를 만들기 · 고치기 · 지우기 · 검색(커서 페이지), AI 비서에게 말로 시키고 미리 본 뒤 적용 |
| 🐬 풍덩이 (챗봇) | 해양레저 · 줍깅 · 해녀 · 좋은 달을 물으면 Gemini 가 DB 장소와 공식 링크로만 답함. **로그인 없이 처음 3번 무료**, 그 뒤는 로그인(3번 더) 또는 내 Gemini 키 |

### 쓴 기술

| 층 | 기술 |
|---|---|
| 웹 | Next.js · React · TypeScript · Tailwind CSS · three.js(3D) · Vitest |
| 앱 | Flutter · Dart |
| 서버 | FastAPI(Python) · pytest · Vercel 배포 |
| DB · 로그인 | Supabase (Postgres · 구글 로그인 · Realtime Presence) |
| AI · 데이터 | Google Gemini(풍덩이 · 관리자 비서) · 공공데이터(제주관광공사) · OpenStreetMap |

**만든 계기** — 싱가포르 여행에서 현지 사람들과 플로깅을 하며 바다가 깨끗해지는 보람과 운동까지 되는 매력을 느꼈고, 이 경험을 제주에도 적용할 수 있다고 생각했습니다.

## 2. 화면

배포 웹에서 찍은 화면입니다 (2026-12-04).

| 홈 | 해안 지도 |
|---|---|
| <img src="portfolio/screens/home.jpg" alt="웹 홈" width="420"> | <img src="portfolio/screens/coast.jpg" alt="해안 지도 — 함덕" width="420"> |
| **바당마당 줍깅 — 협재** | **바당마당 스노쿨 — 중문** |
| <img src="portfolio/screens/sea_plogging.jpg" alt="바당마당 줍깅" width="420"> | <img src="portfolio/screens/sea_snorkel.jpg" alt="바당마당 스노쿨" width="420"> |
| **물멍 — 도두 무지개 해안도로** | **밤바다 — 협재** |
| <img src="portfolio/screens/sea_dodu.jpg" alt="도두 무지개 해안도로 3D" width="420"> | <img src="portfolio/screens/sea_night.jpg" alt="밤 바당마당" width="420"> |
| **바다 이야기** | **바다 지키기** |
| <img src="portfolio/screens/story.jpg" alt="바다 이야기" width="420"> | <img src="portfolio/screens/cleanup.jpg" alt="바다 지키기" width="420"> |
| **풍덩이 챗봇** | **휴대폰 홈** |
| <img src="portfolio/screens/chat.jpg" alt="풍덩이" width="300"> | <img src="portfolio/screens/m_home.jpg" alt="휴대폰 홈" width="200"> |

## 3. 주소 (웹 · 서버 · 영상 · 포트폴리오)

| 무엇 | 주소 |
|---|---|
| 웹 (Vercel) | <https://jeju-hanbakwi-git-my-jeju-analoghooji-7405.vercel.app> (`my-jeju` 브랜치 미리 보기 배포) |
| 서버 API (Vercel) | <https://jeju-hanbakwi-api-weld.vercel.app/docs> |
| 기능 소개 영상 ① 화면 녹화 (2분 15초 · 배포 웹 실제 화면 · 1080p · 소리 없음 · 36MB) | [portfolio/jeju-badang-pungdeong-intro.mp4](https://github.com/jihookimjeju/jeju-hanbakwi/blob/main/portfolio/jeju-badang-pungdeong-intro.mp4) · 디스코드용 720p(11MB): [intro-720p.mp4](https://github.com/jihookimjeju/jeju-hanbakwi/blob/main/portfolio/jeju-badang-pungdeong-intro-720p.mp4) |
| 기능 소개 영상 ② 장면 요약 — 바당풍덩 소개영상 (1분 32초 · 1080p · 소리 없음 · 30MB) | [portfolio/jeju-badang-pungdeong-summary.mp4](https://github.com/jihookimjeju/jeju-hanbakwi/blob/main/portfolio/jeju-badang-pungdeong-summary.mp4) — 화면 사진과 3D 움직임을 자막과 함께 이어 붙인 짧은 판 · 디스코드용 720p(5MB): [summary-720p.mp4](https://github.com/jihookimjeju/jeju-hanbakwi/blob/main/portfolio/jeju-badang-pungdeong-summary-720p.mp4) |
| 포트폴리오 PPT (21장 · 2026-12-07 최신) | [portfolio/jeju-badang-pungdeong.pptx](https://github.com/jihookimjeju/jeju-hanbakwi/blob/main/portfolio/jeju-badang-pungdeong.pptx) — 받아서 PowerPoint 로 열기 |
| 웹 QR 코드 | 아래 그림 ([portfolio/qr_web.png](portfolio/qr_web.png)) |

<img src="portfolio/qr_web.png" alt="배포한 웹으로 가는 QR 코드" width="180">

- 주소 확인: 2026-12-04 에 웹 · 서버 `/health` 가 모두 응답(200)했습니다. 미리 보기 배포 주소는 브랜치마다 달라서, 정식 주소로 바꾸면 QR 도 다시 만들어야 합니다.
- QR 그림은 주소를 다시 읽어 맞는지까지만 확인했고, ⏳ 휴대폰으로 찍어 보는 확인은 아직 못 했습니다.

## 4. 구조 그림

```
[web  Next.js · Three.js] ─┐
                           ├─→ [api  FastAPI] ──→ Supabase (PostgreSQL · 구글 로그인)
[app  Flutter]            ─┘            └──────→ Gemini (풍덩이 답)
```

화면(web · app)은 DB · AI · 외부 API 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.** 서버 안은 `routers/`(주소) → `services/`(일) → `repo.py`(DB) 로 층을 나눴습니다. 자세한 것은 [구조와 설계](docs/architecture.md).

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js, Tailwind, Three.js 3D) |
| `app/` | 앱 화면 (Flutter) — 웹의 다섯 메뉴를 옮긴 것. 실행법은 [app/README.md](app/README.md) |
| `api/` | 서버 (FastAPI) · 테스트 |
| `supabase/` | DB 테이블 정의 (SQL) |
| `docs/` | 문서 (아래 "문서" 표) |
| `portfolio/` | 포트폴리오 PPT · 소개 영상 · QR · 화면 사진 |
| `dev/` | (강사용) Docker 로 띄우는 로컬 DB |

## 5. 내가 바꾼 것

교재 '제주 한 바퀴'(관광지 탐색 · 찜 · AI 일정 플래너)의 구조(화면 → 서버 → DB)는 지키고, 주제를 **제주 해안**으로 바꿨습니다.

| 교재 '제주 한 바퀴' | 제주바당풍덩 |
|---|---|
| 관광지 탐색 · 상세 · 찜 | 해변 · 포구 40곳 해안 지도 (DB 표 `coast_spots`, 실제 사진과 출처, 근처 화장실) |
| AI 일정 플래너 · 내 일정 | 🐬 풍덩이 챗봇 — DB 장소 · 공식 링크로만 답, 지어낸 장소는 버림, 무료 3번은 IP · 기기 해시로 셈 |
| (없음) | 바당마당 3D — 활동 6가지, 해변마다 다른 바다, 낮 · 노을 · 밤, 해녀 · 바다 지킴이 · 불턱, 줍깅과 새활용 |
| (없음) | 바다 이야기 · 바다 지키기 화면, 개인정보 처리방침 · 동의 |
| 브랜드 '제주 한 바퀴' | 이름 · 문구 · 색을 `brand.ts` / `brand.dart` · `globals.css` 에서 바꿈 |

## 6. 막혔던 것과 해결한 방법

| 막힌 것 | 해결 |
|---|---|
| Gemini 주 모델이 자주 503 으로 실패 | 실패하면 가벼운 보조 모델로 한 번 더 시도하도록 서버에 넣음. 무료 횟수는 기기 · IP 해시로 세어 한 사람이 여러 번 쓰지 못하게 함 |
| 참고 링크가 기관 대문으로만 이어져 원하는 안내를 찾기 어려움 | 내용이 있는 세부 페이지를 하나씩 열어 확인해 바꾸고, 테스트로 주소에 경로가 있는지 검사. 세부 페이지를 못 찾은 4곳은 그대로 두고 이유를 적음 |
| 비짓제주 사진을 쓰려 했으나 이용약관이 복제 · 배포를 막음 | 되돌리고, 출처를 밝힐 수 있는 사진만 사용. 못 찾은 곳은 지어내지 않고 '사진 없음'으로 둠 |
| 관리자 목록에서 검색 조건을 바꾸면 이전 커서가 남아 목록이 어긋남 | 커서를 조건과 함께 저장하고, 한 건 더 가져와 다음 페이지 유무를 판단 |
| 여러 AI 세션이 한 폴더를 함께 고쳐 빌드가 잠깐씩 깨짐 | 각자 자기 파일만 `git add` 해 커밋하고, 빌드 · 테스트가 통과한 뒤에 푸시 |
| 도청 사이트가 UTF-8 이 아니라 글자가 깨짐 | 내려받을 때 글자 방식을 바꿔 읽고, 깨진 글자는 대체 처리 |

## 7. 배운 점

- 화면 → 서버 → DB 로 층을 나누니, 웹과 앱이 같은 서버 주소 하나를 함께 쓰고 비밀 키는 서버에만 둘 수 있었습니다.
- 기능 하나마다 테스트 → 로컬 실행 → 화면 확인 → 커밋 순서로 하니, 서버가 꺼져 있어도 화면이 죽지 않는 것까지 확인하며 쌓아 갈 수 있었습니다. (자동 테스트: 서버 63 · 웹 156 · 앱 96)
- AI 가 답할 때는 DB 에 있는 장소와 공식 링크만 쓰게 하고, 시간 · 요금처럼 바뀌는 정보는 지어내지 않게 막는 것이 중요했습니다.
- 확인한 것만 ✅, 못 한 것은 ⏳ 와 이유를 [체크리스트](docs/CHECKLIST.md)에 남기며 AI 코딩 도구(Claude Code)와 함께 작업했습니다.

## 8. 출처

- 교재: [lsy3709/jeju-hanbakwi](https://github.com/lsy3709/jeju-hanbakwi) '제주 한 바퀴'
- 사진: 위키미디어 공용 · 한국관광공사 (장소마다 화면에 저작자 · 라이선스 표시, 목록은 [사진 출처](docs/photo-credits.md))
- 화장실 위치: OpenStreetMap 자료를 미리 받아 둔 파일 (`web/src/lib/coast-toilets.json`)
- AI: Google Gemini (풍덩이)
- 배포 · DB: Vercel · Supabase (모두 무료 등급)

---

아래는 직접 실행하고 고칠 때 보는 안내입니다.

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

Supabase · Vercel · Google Gemini(풍덩이) · OpenStreetMap(화장실 위치)
