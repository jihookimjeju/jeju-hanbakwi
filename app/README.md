# 제주바당풍덩 — 앱 (Flutter)

my-jeju 웹(`web/`)의 화면을 앱으로 옮긴 것입니다. 제주 해변 · 포구를 지도와 사진으로 먼저 둘러보고, 바당마당(3D)에서 줍깅 · 물질 · 서핑 · 요트를 미리 해 봅니다.
(main 브랜치의 앱 샘플 '제주 한 바퀴'의 뼈대 — 층 나누기, 설정 읽기, 테마, 상태 화면 — 를 가져와 my-jeju 화면에 맞게 바꿨습니다)

## 실행 방법

준비물: Flutter 3.50 이상 · Android Studio(에뮬레이터) · 안드로이드 SDK 의 **NDK 28.2.13676358**
(NDK 가 없으면 빌드가 "sdkmanager did not install NDK" 로 멈춥니다. 설치 명령은 아래 "처음 한 번")

```powershell
cd app
flutter pub get
copy env.example.json env.json      # 서버 · 웹 주소를 채웁니다 (아래 "설정 값")

# 에뮬레이터 켜기 → 켜졌는지 보기 → 앱 실행
flutter emulators --launch Medium_Phone_API_37.0
flutter devices
flutter run -d emulator-5554 --dart-define-from-file=env.json

# 크롬으로 실행
flutter run -d chrome --dart-define-from-file=env.json
```

실행 중 터미널에서 `r` 은 화면만 다시 그리기(핫 리로드), `R` 은 처음부터 다시 시작, `q` 는 끝내기입니다.

처음 한 번 — NDK 설치 (PowerShell, 2GB 정도 내려받음):

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat" --install "ndk;28.2.13676358"
```

- 에뮬레이터 이름은 `flutter emulators` 로 확인합니다. 켜지다 바로 꺼지면 Android Studio 의 Device Manager 에서 Cold Boot 로 켜 보세요.
- 안드로이드 빌드 설정은 Java 25(Android Studio 에 들어 있는 JDK)로 빌드되도록 Gradle 9.5 · AGP 9.3.1 · Kotlin 2.4.20 을 씁니다.
  (예전 Gradle 8.12 는 Java 25 를 몰라 "Java/Gradle incompatibility" 로 빌드가 멈췄습니다)

## 설정 값 (`env.json`)

- `API_URL`: 서버(FastAPI) 주소. 에뮬레이터는 `http://10.0.2.2:8000`, 크롬은 `http://localhost:8000` (크롬이면 `10.0.2.2` 를 알아서 `localhost` 로 바꿉니다)
- `WEB_URL`: 웹(Next.js) 주소. 해안 사진(`web/public/coast`)과 바당마당 3D(`/coast/3d`)를 여기서 받아 옵니다.
- 배포한 주소로 쓰려면 두 값을 배포 주소(https://…)로 바꿉니다. 이 앱에는 비밀 값이 없습니다.
- 서버가 꺼져 있으면 앱에 든 샘플로 화면을 보여 주고(“샘플을 보여 줘요 · 다시 시도”), 웹이 꺼져 있으면 사진 자리에 바다색 그림이 나옵니다.

## 검사 명령

```bash
flutter analyze   # 정적 분석
flutter test      # 단위·위젯 테스트
```

## 화면 (웹과 같은 다섯 메뉴)

| 탭 | 웹 주소 | 앱 화면 |
|---|---|---|
| 홈 | `/` | `screens/home_screen.dart` — 인사, '바당 미리 보기' 카드, 입구 네 개 |
| 해안 지도 | `/coast` | `screens/coast_map_screen.dart` — 칩 · 지역 거르기, 모식도 지도(핀 누르기), 고른 장소(사진 · 돌고래 · 해수욕장 정보 · 근처 화장실), 섬 한 바퀴 순서 목록 |
| 바당마당 | `/coast/3d` | `screens/sea_screen.dart` — 장소 · 동작 · 하늘을 골라 3D 열기(`sea_3d_screen.dart` 가 웹 3D 를 웹뷰로), 줍깅 나누기 연습, 물멍 숨쉬기, 해녀 숨비 · 바당이와 이야기 |
| 바다 이야기 | `/coast/story` | `screens/story_screen.dart` — 생물 도감, 해녀가 캐는 것, 한치배 밤바다, 바다 축제 |
| 바다 지키기 | `/coast/guide` · `/coast/cleanup` | `screens/keep_screen.dart` 의 작은 탭 두 개 → `keep/guide_view.dart`(안전 · 매너) · `keep/cleanup_view.dart`(줍깅 방법) |

3D 는 앱에서 다시 만들지 않고 웹 화면을 웹뷰로 띄웁니다. 그래서 바당마당 3D 는 웹이 켜져 있어야 보입니다.

## 폴더 안내 (`lib/`)

| 폴더·파일 | 하는 일 |
|---|---|
| `main.dart`, `app.dart` | 앱 시작점과 기본 틀. `app_scope.dart` 는 화면 어디서든 api · 탭 이동 · 해안 장소를 꺼내 쓰는 통로 |
| `screens/` | 화면. `home_shell.dart` 가 하단 탭(넓은 화면은 왼쪽 메뉴)을 맡음 |
| `controllers/` | 화면 상태를 가진 `ChangeNotifier`: `coast_controller`(해안 장소 불러오기 · 샘플로 바꾸기 · 거르기 · 고르기), `plogging_controller`(줍깅 나누기 연습) |
| `widgets/` | 여러 화면이 쓰는 조각: 지도 모식도, 장소 자세히, 사진, 링크, 캐릭터 이야기 등 |
| `models/` | 서버 응답(`coast_place.dart`)과 안내 글(`content.dart`)의 모양 |
| `data/` | 웹 `web/src/lib/*.ts` 에서 옮긴 글(도감 · 안내 · 단체 · 화장실)과 서버가 꺼졌을 때 쓰는 샘플 장소. **웹을 고치면 여기도 함께 고칩니다** |
| `api/api_client.dart` | 서버와 통하는 **유일한 문** (`GET /coast/spots`, `GET /coast/spots/{id}`). 화면과 컨트롤러는 http 를 직접 부르지 않음 |
| `coast.dart` | 계산 순수 함수(거르기 · 묶기 · 지도 좌표 · 화장실 · 숨쉬기 · 줍깅 점수 · 3D 주소). 웹 `lib/coast.ts` 와 같은 규칙 |
| `config.dart`, `brand.dart`, `theme.dart` | 설정 값 읽기 / 서비스 이름 · 문구 / 색 · 모서리 (웹 `globals.css` 와 같은 값) |

## 이걸 바꾸려면 어디를 고치나

| 바꾸고 싶은 것 | 고칠 곳 |
|---|---|
| 서비스 이름, 인사말, 학습용 문구 | `lib/brand.dart` (웹은 `web/src/lib/brand.ts`) |
| 브랜드 색, 모서리 둥글기 | `lib/theme.dart` — 값은 이 한 곳에서만 정의 |
| 하단 탭(이름 · 아이콘 · 순서) | `lib/screens/home_shell.dart` 의 `_tabs` 와 `lib/app_scope.dart` 의 `AppTab` |
| 도감 · 안전 안내 · 단체 소개 같은 글 | `lib/data/*.dart` (웹 `web/src/lib/*.ts` 와 같게) |
| 새 서버 주소 쓰기 | ① `docs/api.md` ② `lib/models/` ③ `lib/api/api_client.dart` ④ 컨트롤러 ⑤ `test/api_client_test.dart` |
