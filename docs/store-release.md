# 앱 스토어 배포 안내 (구글 플레이 · 앱 스토어)

> 비용 · 심사 조건은 자주 바뀝니다. **올리기 직전에 아래 공식 문서에서 다시 확인**하세요. (이 글은 2026-12-04 기준 알고 있는 내용이고, 이 PC 에서 실제로 올려 본 것은 아닙니다 — ⏳)
> - 구글 플레이: https://support.google.com/googleplay/android-developer
> - 애플: https://developer.apple.com/programs/ · https://developer.apple.com/app-store/review/guidelines/

## 1. 한눈에 비교

| | 구글 플레이 (안드로이드) | 앱 스토어 (iOS) |
|---|---|---|
| 개발자 등록 비용 | 한 번 25달러 | 해마다 99달러 (학교 · 비영리는 면제 신청 가능) |
| 필요한 것 | 구글 계정, 본인 확인(신분증), 결제 수단 | 애플 계정(2단계 인증), 본인 확인, 결제 수단 |
| 빌드에 필요한 PC | Windows · Mac · Linux 어디서나 | **Mac + Xcode 필수** (Windows 에서는 못 만듦) |
| 올리는 파일 | `.aab` (App Bundle) | Xcode 로 만든 아카이브 → App Store Connect |
| 심사 | 보통 며칠 (처음 계정은 더 걸림) | 보통 1~3일, 거절되면 고쳐서 다시 |
| 개인 계정 추가 조건 | 2023-11 이후 만든 **개인 계정**은 정식 출시 전 비공개 테스트(테스터 12명 이상, 14일 이상 유지)를 거쳐야 함 — 숫자는 바뀔 수 있으니 확인 | 없음 (대신 심사가 더 까다로움) |

조직(회사 · 학교) 계정으로 등록하면 D-U-N-S 번호 등 사업자 확인이 더 필요합니다.

## 2. 이 앱을 올리기 전에 고칠 것 (지금 상태 점검)

현재 `app/` 를 살펴본 결과입니다.

- **iOS 폴더가 없습니다**(`app/ios/` 없음). iOS 로 내려면 Mac 에서 `flutter create --platforms=ios .` 로 만들어야 합니다.
- **안드로이드 릴리스 서명이 debug 키입니다**(`android/app/build.gradle.kts` 의 `signingConfig = debug`). 스토어는 debug 서명을 받지 않습니다 → 3-2 에서 업로드 키를 만들어 바꿉니다.
- **앱 ID**: `com.goldmagnet.jeju_hanbakwi`. 스토어에 올린 뒤에는 **바꿀 수 없습니다**. 이대로 갈지 지금 정하세요.
- **버전**: `pubspec.yaml` 의 `version: 1.0.0+1` — `+` 뒤가 빌드 번호이고, 올릴 때마다 **반드시 더 큰 수**여야 합니다.
- **앱 아이콘 · 스플래시**: 기본 Flutter 아이콘이면 거절 사유가 됩니다. 1024×1024 PNG 를 준비하세요.
- **서버 주소**: 릴리스 빌드는 `env.json` 의 `API_URL` 이 **배포한 서버(https)** 여야 합니다. `localhost` 로는 폰에서 안 됩니다. (`docs/deploy.md`)
- **구글 로그인 주소 되돌림(딥링크)**: Supabase 에 앱의 되돌림 주소를 등록했는지 확인 (`app/README.md` 의 로그인 설정).
- **비밀 값**: 키 · `env.json` 은 git 에 올리지 않습니다. 업로드 키(`*.jks`)와 `key.properties` 도 마찬가지 — **잃어버리면 업데이트를 못 올릴 수 있으니 따로 백업**.

### 방금 만든 개인정보 동의와 이어지는 필수 조건

- **개인정보 처리방침 주소(URL)**: 두 스토어 모두 **공개 웹 주소**를 요구합니다. 웹의 `/privacy` 페이지(Vercel 배포 주소 + `/privacy`)를 쓰면 됩니다.
- **데이터 보안 양식**: 구글 "데이터 보안", 애플 "앱 개인정보 보호" 에 수집 항목을 적습니다. `docs/privacy-policy.md` 의 항목 표(구글 계정 이메일 · 이름, 풍덩이 사용 기록, 익명 id 해시)를 그대로 옮기면 됩니다.
- **계정 삭제**: 앱에서 계정을 만들 수 있으면 두 스토어 모두 **앱 안에서 계정(데이터) 삭제를 요청할 수 있어야** 합니다(애플은 앱 안 삭제, 구글은 앱 안 + 웹 링크). 지금은 "동의 철회"(동의 기록 · 사용 기록 삭제 + 로그아웃)까지만 있고 **계정 자체 삭제는 문의 창구로만** 받습니다. ⏳ 올리기 전에 "계정 삭제" 기능을 더할지 정해야 합니다.
- **애플의 로그인 규칙**: 구글 같은 외부 로그인만 쓰는 앱은 심사에서 "Apple 로 로그인" 등 동등한 선택지를 요구받는 일이 많습니다(가이드라인 4.8). 거절되면 추가합니다. ⏳
- **풍덩이는 AI 가 만든 글**입니다. 애플 · 구글 모두 AI 생성물 안내(학습용, 안전 문구)와 신고 수단을 보는 편이라 현재의 안내 문구를 유지하세요.
- **대상 연령**: 처리방침이 "만 14세 이상"이므로 스토어 연령 등급 · 대상 연령도 일반(만 13세 이상 등)으로 맞추고 어린이 전용(가족용)으로 선택하지 마세요.

## 3. 안드로이드 (구글 플레이) 튜토리얼

### 3-1. 계정 만들기
1. https://play.google.com/console 접속 → 개발자 계정 만들기 → 25달러 결제.
2. 본인 확인(신분증)을 마칩니다. 승인까지 며칠 걸릴 수 있습니다.

### 3-2. 업로드 키 만들기 (PowerShell, 한 번만)
```powershell
keytool -genkey -v -keystore $env:USERPROFILE\upload-keystore.jks -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```
`android/key.properties` 파일을 만듭니다(**git 에 올리지 않음**).
```properties
storePassword=<만든 비밀번호>
keyPassword=<만든 비밀번호>
keyAlias=upload
storeFile=C:\\Users\\<이름>\\upload-keystore.jks
```
`android/app/build.gradle.kts` 에서 `release` 의 `signingConfig` 를 이 키로 바꾸는 방법은 공식 문서(https://docs.flutter.dev/deployment/android#sign-the-app)를 따르세요. 구글 플레이 앱 서명(Play App Signing)을 켜면, 내 키는 "업로드용"이 되어 분실 위험이 줄어듭니다.

### 3-3. 빌드
```powershell
cd C:\work\jeju\jeju-hanbakwi\app
flutter build appbundle --release --dart-define-from-file=env.json
```
결과: `build\app\outputs\bundle\release\app-release.aab`

### 3-4. 콘솔에 올리기
1. Play Console → 앱 만들기(이름 · 언어 · 앱/게임 · 무료).
2. **앱 콘텐츠**에서 채우기: 개인정보처리방침 URL, 광고 여부, 앱 액세스 권한(로그인 필요 기능이 있으면 심사용 계정 안내), 콘텐츠 등급 설문, 대상 연령, 데이터 보안, (해당되면) 계정 삭제 URL.
3. **스토어 등록정보**: 앱 이름, 짧은 설명(80자), 전체 설명, 아이콘 512×512, 대표 그래픽 1024×500, 휴대폰 스크린샷 2장 이상.
4. **테스트 → 비공개 테스트**에 `.aab` 올리고 테스터 이메일 목록 등록. (개인 계정이면 12명 이상 · 14일 조건을 채워야 "프로덕션" 신청이 열립니다.)
5. 조건을 채우면 **프로덕션 → 새 버전 만들기 → 검토 → 출시**.

## 4. iOS (앱 스토어) 튜토리얼

### 4-1. 준비
1. Mac + Xcode 설치, https://developer.apple.com/programs/enroll/ 에서 99달러 등록(승인에 1~2일).
2. 이 저장소의 `app/` 에서 `flutter create --platforms=ios .` 로 `ios/` 를 만들고, Xcode 로 `ios/Runner.xcworkspace` 를 열어 **Bundle Identifier**(예: `com.goldmagnet.jejuHanbakwi`) · Team · 앱 이름 · 아이콘을 지정합니다.
3. 구글 로그인 되돌림 주소(URL scheme)를 `Info.plist` 에 등록하고 Supabase 에도 같은 주소를 넣습니다.

### 4-2. 빌드와 업로드
```bash
cd app
flutter build ipa --release --dart-define-from-file=env.json
```
만들어진 `.xcarchive` 를 Xcode 의 Organizer → Distribute App → App Store Connect 로 올리거나, Transporter 앱으로 `.ipa` 를 올립니다.

### 4-3. App Store Connect
1. 새 앱 만들기(이름 · 번들 ID · SKU).
2. 스크린샷(6.7인치 · 6.5인치 등 요구 크기), 설명, 키워드, **개인정보 처리방침 URL**, 지원 URL, 연령 등급, 앱 개인정보 보호 양식.
3. 로그인이 필요한 기능이 있으면 **심사용 계정**(또는 로그인 없이 쓸 수 있다는 설명)을 적습니다. 이 앱은 풍덩이를 로그인 없이 3번 쓸 수 있어 심사 설명에 쓰기 좋습니다.
4. TestFlight 로 먼저 시험한 뒤 "심사에 제출".
5. 거절되면 사유(Resolution Center)를 읽고 고쳐 다시 제출합니다. 자주 나오는 사유: 로그인 방식(4.8), 계정 삭제 없음(5.1.1), 개인정보 안내 부족, 충돌, 서버 꺼짐.

## 5. 올리기 전 체크리스트

- [ ] 개발자 계정 등록(구글 25달러 / 애플 99달러)
- [ ] 앱 ID · 번들 ID 확정
- [ ] 아이콘 · 스크린샷 · 설명 준비
- [ ] 릴리스 서명(안드로이드 업로드 키 / iOS 인증서) 설정, 키 백업
- [ ] `env.json` 의 API 주소가 배포 서버(https)
- [ ] 서버 · Supabase 배포 및 마이그레이션 006 · 007 실행 (`docs/deploy.md`)
- [ ] 개인정보 처리방침 공개 URL 확보(웹 `/privacy`)
- [ ] 계정 삭제 방식 결정 · 구현
- [ ] 실제 폰에서 구글 로그인 · 동의 · 풍덩이 한 바퀴 확인 (⏳ 아직 못 함)
- [ ] 비공개 테스트(안드로이드) / TestFlight(iOS) 후 제출
