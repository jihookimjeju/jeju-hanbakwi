// 개인정보 처리방침 · 동의서의 글. 전문은 docs/privacy-policy.md, 웹은 web/src/lib/privacy.ts (같은 내용).
// 방침을 바꾸면 docs · 서버(api/services/consent.py 의 CONSENT_VERSION) · 웹의 버전을 함께 올립니다.
// 그러면 로그인한 모든 사람에게 동의 창이 다시 뜹니다.

const String privacyVersion = '2026-12-04';
const String privacyEffective = '2026-12-04';
const String privacyContactUrl = 'https://github.com/jihookimjeju/jeju-hanbakwi/issues';

/// 동의 창의 필수 항목 둘 (서버의 privacy · age14)
const String consentCheckPrivacy = '[필수] 개인정보 수집 · 이용에 동의합니다.';
const String consentCheckAge14 = '[필수] 만 14세 이상입니다.';

/// 동의 창에 한눈에 보이는 요약 (항목 · 목적 · 보관)
const List<({String label, String text})> consentSummary = [
  (label: '모으는 것', text: '이메일, 계정 고유 번호(구글 로그인), 동의 기록, 풍덩이 이용 기록(물은 시각 · 키 종류)'),
  (label: '쓰는 곳', text: '로그인 확인, 풍덩이 무료 3번 세기'),
  (label: '보관', text: '삭제를 요청하거나 동의를 철회할 때까지'),
  (label: '동의하지 않으면', text: '구글 로그인만 못 써요. 지도 · 3D · 이야기와 풍덩이 3번은 로그인 없이 쓸 수 있어요.'),
];

const String consentNote = '묻는 글 · 답, 내 Gemini 키는 저장하지 않아요. 풍덩이에 쓴 글은 AI 답을 위해 Google 로 보내져요.';

const String policyIntro = '이 서비스는 학습용 샘플이에요. 아래는 실제 코드가 하는 일을 있는 그대로 적은 것이며, 실제 서비스로 운영하기 전에는 법률 전문가의 검토를 받으세요.';

class PolicyTable {
  const PolicyTable({required this.head, required this.rows});
  final List<String> head;
  final List<List<String>> rows;
}

class PolicySection {
  const PolicySection({required this.title, this.table, this.bullets = const []});
  final String title;
  final PolicyTable? table;
  final List<String> bullets;
}

const List<PolicySection> policySections = [
  PolicySection(
    title: '1. 모으는 것과 쓰는 곳',
    table: PolicyTable(
      head: ['구분', '모으는 항목', '쓰는 곳', '보관 기간'],
      rows: [
        ['회원 가입(구글 로그인) — 필수', '이메일, 계정 고유 번호(구글이 알려 줌)', '로그인한 사람 확인', '삭제를 요청할 때까지'],
        ['동의 기록 — 필수', '계정 고유 번호, 동의한 방침 버전, 동의한 시각', '동의를 받았음을 보여 주기', '동의를 철회할 때까지'],
        ['풍덩이 이용 기록(로그인함)', '계정 고유 번호, 물은 시각, 답에 쓴 키 종류(무료 · 내 키 · AI 안 씀)', '무료 3번 세기, 1분 5번 · 하루 100번 막기', '동의를 철회할 때까지'],
        [
          '풍덩이 이용 기록(로그인 안 함)',
          '기기 임의 번호와 접속 IP 의 해시값(원래 번호 · IP 는 저장하지 않음), 물은 시각, 키 종류',
          '무료 3번 세기, 호출 막기',
          '무료 횟수를 계속 세려고 따로 지우는 날이 없음',
        ],
      ],
    ),
    bullets: [
      '풍덩이에 묻는 글 · 답은 저장하지 않아요. 내 Gemini 키도 저장하지 않아요(그 요청에만 쓰고 버려요. 앱은 기기 보안 저장소에만 둬요).',
      '로그인하지 않아도 지도 · 3D · 이야기 · 풍덩이 3번은 쓸 수 있어요. 개인정보 수집에 동의하지 않을 권리가 있고, 동의하지 않으면 구글 로그인(계정으로 쓰는 기능)만 쓸 수 없어요.',
      "바당마당의 '함께 보기'는 접속자끼리 임의 번호 · 별명 · 동작 · 위치를 실시간으로 주고받을 뿐 서버에 저장하지 않아요.",
    ],
  ),
  PolicySection(
    title: '2. 다른 곳으로 넘어가는 것',
    table: PolicyTable(
      head: ['받는 곳', '무엇을', '왜', '어디서'],
      rows: [
        ['Google (Gemini)', '풍덩이에 쓴 질문 글과 앞선 대화(최근 10개)', 'AI 답 만들기', '미국 등 Google 서버'],
        ['Google (구글 로그인)', '로그인 요청', '구글 계정 확인', '미국 등 Google 서버'],
        ['Supabase', '로그인 정보, 위의 기록', '로그인 · 데이터 보관', '프로젝트를 만든 지역의 서버'],
        ['Vercel', '접속 기록(IP 포함, 호스팅 서비스가 남김)', '서버 · 웹 운영', '미국 등'],
      ],
    ),
    bullets: ['질문 글에 이름 · 연락처 같은 개인정보를 쓰지 마세요. 쓴 글은 Google 로 가요.'],
  ),
  PolicySection(
    title: '3. 내 권리',
    bullets: [
      '언제든지 내 정보의 열람 · 정정 · 삭제 · 처리 정지를 요청할 수 있어요.',
      "동의 철회: 풍덩이 창의 '동의 철회'를 누르면 동의 기록과 내 풍덩이 이용 기록이 바로 지워지고 로그아웃돼요. 계정(이메일) 자체의 삭제는 아래 문의 창구로 요청하세요.",
      '만 14세 미만은 가입할 수 없어요. 가입 전에 만 14세 이상인지 확인해요.',
    ],
  ),
  PolicySection(
    title: '4. 안전하게 지키기',
    bullets: [
      '비밀 키는 서버에만 두고 화면에는 두지 않아요.',
      '화면은 DB 를 직접 읽지 않고 서버를 거치며, 서버는 로그인한 계정의 것만 읽고 써요.',
      'IP · 기기 번호는 서버만 아는 비밀 값을 섞어 해시로만 저장해요.',
    ],
  ),
  PolicySection(
    title: '5. 문의 · 변경',
    bullets: [
      "개인정보 문의 창구는 아래 깃허브 이슈예요. 이슈에 '개인정보 문의'라고 쓰고, 이메일 같은 개인정보는 적지 마세요 — 공개되는 곳이에요.",
      '방침이 바뀌면 시행 7일 전에 이 화면에서 알리고, 내용이 달라지면 다시 동의를 받아요.',
    ],
  ),
];
