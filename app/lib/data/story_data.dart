// 웹(web/src/lib/sea-life.ts · haenyeo.ts · coast-data.ts)의 내용을 그대로 옮긴 데이터입니다. 웹과 앱이 같은 글을 보여 주도록, 웹을 고치면 여기도 함께 고칩니다.
// 왜 서버가 아니라 앱에? 웹도 이 글들을 화면 쪽(web/src/lib)에 두고 있어서 같은 자리에 맞췄습니다.

import '../models/content.dart';

/// 바다 생물 무리 (도감의 칩)
const List<String> kLifeGroups = [
  '물고기',
  '바다 동물',
  '바닥 생물',
  '해조류 · 산호',
];

/// 제주 바다 생물 도감
const List<SeaLife> kSeaLife = [
  SeaLife(id: 'dolphin', name: '남방큰돌고래', emoji: '🐬', group: '바다 동물', what: '제주 바닷가 가까이에 무리 지어 사는 돌고래예요. 해양보호생물로 정해져 있어요. 대정읍 신도리 바닷가(노을해안로)와 김녕 앞바다에서 자주 보인다고 알려져 있어요.', tip: '배로 쫓아가거나 가까이 다가가지 말고, 해안에서 멀리 바라봐요. 해안 지도의 \'돌고래 보이는 곳\'을 참고하세요.'),
  SeaLife(id: 'turtle', name: '바다거북', emoji: '🐢', group: '바다 동물', what: '제주 바다에서 가끔 만날 수 있는 거북이에요. 해양보호생물이에요.', tip: '만지거나 따라가지 말고, 다쳤거나 그물에 걸렸다면 122(해양경찰)에 알려요.'),
  SeaLife(id: 'squid', name: '한치', emoji: '🦑', group: '바다 동물', what: '여름밤 불을 밝힌 배로 잡는 오징어 무리예요. 다리가 \'한 치\'만큼 짧아 붙은 이름이라는 이야기가 있어요.', tip: '수평선의 환한 불빛이 바로 한치잡이 배예요. 밤바다를 바라보며 찾아보세요.'),
  SeaLife(id: 'jari', name: '자리돔', emoji: '🐟', group: '물고기', what: '제주 바다에 떼 지어 사는 손바닥만 한 물고기. 여름에 자리물회로 먹어요.', tip: '스노쿨링할 때 바위 둘레에서 떼로 만날 수 있어요.'),
  SeaLife(id: 'okdom', name: '옥돔', emoji: '🐠', group: '물고기', what: '제주를 대표하는 분홍빛 생선이에요. 말려서 구워 먹어요.', tip: '포구 시장에서 말린 옥돔을 볼 수 있어요.'),
  SeaLife(id: 'galchi', name: '갈치', emoji: '🗡️', group: '물고기', what: '은빛으로 길게 빛나는 생선이에요. 제주 은갈치로 알려져 있어요.', tip: '밤바다에 불을 켠 고깃배는 갈치를 잡는 배일 때도 있어요.'),
  SeaLife(id: 'urchin', name: '성게', jeju: '구살', emoji: '🟣', group: '바닥 생물', what: '가시투성이 껍데기 속에 노란 알이 들어 있어요.', tip: '맨손 · 맨발로 밟으면 다쳐요. 아쿠아슈즈를 신어요.'),
  SeaLife(id: 'conch', name: '소라', jeju: '구쟁기', emoji: '🐚', group: '바닥 생물', what: '뿔 달린 단단한 껍데기. 해녀가 많이 잡는 것 가운데 하나예요.', tip: '마을어장의 소라는 해녀의 몫이라 따지 않아요.'),
  SeaLife(id: 'abalone', name: '전복', jeju: '점복', emoji: '🦪', group: '바닥 생물', what: '바위에 붙어 사는 조개. 해녀는 빗창으로 떼어 내요.', tip: '보기만 하고 바위에서 떼지 않아요.'),
  SeaLife(id: 'octopus', name: '문어', jeju: '뭉게', emoji: '🐙', group: '바닥 생물', what: '바위 틈에 숨어 사는 영리한 바다 친구예요.', tip: '틈에 손을 넣지 말고 멀리서 봐요.'),
  SeaLife(id: 'jellyfish', name: '해파리', emoji: '🪼', group: '바다 동물', what: '따뜻한 철에 늘어나는 바다 생물. 쏘이면 아파요.', tip: '만지지 말고 물 밖으로 나와 안전요원에게 알려요.'),
  SeaLife(id: 'coral', name: '연산호', emoji: '🪸', group: '해조류 · 산호', what: '말랑한 산호. 서귀포 문섬 · 범섬 둘레의 연산호 군락은 천연기념물이에요.', tip: '만지거나 오리발로 차지 않게 거리를 둬요.'),
  SeaLife(id: 'seaweed', name: '감태 숲', emoji: '🌿', group: '해조류 · 산호', what: '바다속 숲을 이루는 갈색 해조류. 물고기의 집이에요.', tip: '숲 사이로 헤엄칠 때 잎을 뜯지 않아요.'),
];

/// 해녀가 캐는 바다 것들
const List<Seafood> kSeafood = [
  Seafood(name: '전복', jeju: '점복', emoji: '🐚', what: '바위에 붙어 사는 조개. 빗창이라는 쇠붙이로 떼어 냅니다.'),
  Seafood(name: '소라', jeju: '구쟁기', emoji: '🐌', what: '뿔 달린 단단한 껍데기. 해녀가 가장 많이 잡는 것 가운데 하나.'),
  Seafood(name: '성게', jeju: '구살', emoji: '🟣', what: '가시투성이 껍데기 속 노란 알. 맨손으로 만지면 찔려요.'),
  Seafood(name: '문어', jeju: '뭉게', emoji: '🐙', what: '바위 틈에 숨어 사는 영리한 바다 친구.'),
  Seafood(name: '미역', jeju: '메역', emoji: '🌿', what: '얕은 바다 바위에서 자라는 해조류.'),
  Seafood(name: '톳', jeju: '톨', emoji: '🌱', what: '작은 알갱이가 달린 해조류. 무침으로 먹어요.'),
  Seafood(name: '우뭇가사리', jeju: '우미', emoji: '🪸', what: '붉은 해조류. 끓여서 우무(묵)를 만듭니다.'),
];

/// 한치배 밤바다
const NightStory kNightSquid = NightStory(
  title: '한치배가 밝히는 제주 밤바다',
  body: [
    '여름밤 제주 바닷가에 서면 수평선을 따라 하얗게 빛나는 불빛이 줄지어 보여요.',
    '한치나 갈치를 잡는 배들이 \'집어등\'이라는 밝은 등을 켜고 고기를 모으는 모습이에요.',
    '바닷가 카페나 해안도로에서 바라보는 밤 풍경으로 사랑받아요.',
  ],
  note: '배가 나가는 철과 날은 날씨 · 물때에 따라 달라요. 밤바다에서는 갯바위 · 방파제에 가까이 가지 않아요.',
);

/// 제주 바다 축제. 날짜는 해마다 바뀌어 예년 무렵만 적습니다
const List<Festival> kFestivals = [
  Festival(name: '제주레저힐링축제', place: '함덕해수욕장 일대', usually: '늦여름 ~ 가을 무렵', what: '투명 카약 · 패들보드 같은 바다 레저 체험과 쉼(웰니스) 프로그램, 밤 공연', inSea: true),
  Festival(name: '이호 필터 페스티벌', place: '이호테우해수욕장', usually: '한여름 밤 무렵', what: '해변에서 요가 · 훌라 · 플로깅을 함께하는 친환경 야간 해변 축제', inSea: true),
  Festival(name: '삼양검은모래축제', place: '삼양해수욕장', usually: '여름 무렵', what: '검은 모래 해변에서 여는 마을 바다 축제', inSea: true),
  Festival(name: '표선해변 하얀모래축제', place: '표선해수욕장', usually: '여름 무렵', what: '넓은 백사장에서 즐기는 해변 놀이 축제', inSea: true),
  Festival(name: '성산일출축제', place: '성산일출봉 일대', usually: '한 해의 마지막 날 ~ 새해 첫날 무렵', what: '새해 첫 해돋이를 함께 맞는 축제', inSea: false),
  Festival(name: '보목자리돔축제', place: '서귀포 보목포구', usually: '늦봄 ~ 초여름 무렵', what: '제철 자리돔과 포구 마을 이야기', inSea: false),
  Festival(name: '이호테우축제', place: '이호테우해변', usually: '여름 무렵', what: '옛 뗏목 \'테우\'와 바다 놀이', inSea: false),
  Festival(name: '제주해녀축제', place: '해녀박물관 일대(구좌)', usually: '가을 무렵', what: '해녀 문화와 물질 이야기를 나누는 축제', inSea: false),
  Festival(name: '최남단 방어축제', place: '모슬포항', usually: '늦가을 무렵', what: '겨울 제철 방어와 항구 체험', inSea: false),
];
