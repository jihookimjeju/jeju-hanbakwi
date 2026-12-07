// 해녀 이야기 데이터: 해녀 '숨비'의 제주어 대답 · 해녀가 캐는 해산물 · 바다속 생물 · 물놀이 안전. (학습용 샘플)
// 제주어는 교재용으로 쓴 표현이라 실제 마을 말과 다를 수 있어 늘 표준어 풀이를 함께 보여 줍니다.
// 날짜 · 요금 · 체험 일정처럼 바뀌는 정보는 적지 않고 공식 안내로 보냅니다.

export interface Talk {
  q: string; // 여행자가 누르는 질문(표준어)
  jeju: string; // 해녀 숨비의 대답(제주어)
  standard: string; // 표준어 풀이
}

export const HAENYEO_GREETING = {
  jeju: "혼저 옵서예! 나 해녀 숨비우다. 궁금헌 거 물어봅서.",
  standard: "어서 오세요! 나는 해녀 숨비예요. 궁금한 것 물어보세요.",
};

export const HAENYEO_TALKS: Talk[] = [
  {
    q: "해녀는 무슨 일을 해요?",
    jeju: "우린 바당에 들엉 숨 촘앙 점복이영 구쟁기영 구살을 잡는 사름이우다. 이걸 물질이렌 햄수다.",
    standard: "우리는 바다에 들어가 숨을 참고 전복이랑 소라랑 성게를 잡는 사람이에요. 이걸 물질이라고 해요.",
  },
  {
    q: "숨비소리가 뭐예요?",
    jeju: "물속에서 오래 숨 촘당 물 우티 올라왕 '호오이~' 허멍 내쉬는 소리우다.",
    standard: "물속에서 오래 숨을 참다가 물 위로 올라와 '호오이~' 하며 내쉬는 소리예요.",
  },
  {
    q: "주황색 공은 뭐예요?",
    jeju: "그건 테왁이우다. 물 우티서 몸 기대영 쉬곡, 밑에 망사리 둘앙 잡은 걸 담읍주.",
    standard: "그건 테왁이에요. 물 위에서 몸을 기대어 쉬고, 아래에 그물 자루(망사리)를 달아 잡은 것을 담아요.",
  },
  {
    q: "불턱은 어디예요?",
    jeju: "물질 허기 전이영 후제 불 초멍 쉬던 돌담 자리우다. 요샌 탈의장을 쓰는 디가 하우다.",
    standard: "물질 하기 전과 후에 불을 쬐며 쉬던 돌담 자리예요. 요즘은 탈의장을 쓰는 곳이 많아요.",
  },
  {
    q: "해녀 문화는 유명해요?",
    jeju: "제주 해녀문화는 2016년에 유네스코 인류무형문화유산이 되었수다. 할망부터 손지까지 이어온 거우다.",
    standard: "제주 해녀문화는 2016년에 유네스코 인류무형문화유산이 되었어요. 할머니부터 손녀까지 이어 온 것이에요.",
  },
  {
    q: "가까이 가서 봐도 돼요?",
    jeju: "멀리서 보는 건 좋수다게. 경헌디 마을어장은 우리 일터난, 들어가거나 해산물 따민 안 됩니다예.",
    standard: "멀리서 보는 건 좋아요. 그런데 마을어장은 우리 일터라서, 들어가거나 해산물을 따면 안 돼요.",
  },
  {
    q: "물질을 배워 볼 수 있어요?",
    jeju: "해녀학교나 체험 프로그램이 이수다. 여는 날이영 값은 공식 안내 보앙 확인헙서.",
    standard: "해녀학교나 체험 프로그램이 있어요. 여는 날과 값은 공식 안내를 보고 확인하세요.",
  },
  {
    q: "바당 쓰레기는 어떡해요?",
    jeju: "바당이 아프민 우리도 아프우다. 줍깅허영 쓰레기 나눵 버려 주민 고맙수다.",
    standard: "바다가 아프면 우리도 아파요. 줍깅하고 쓰레기를 나눠 버려 주면 고마워요.",
  },
];

export interface Seafood {
  name: string;
  jeju: string; // 제주어 이름
  emoji: string;
  what: string;
}

// 해녀가 캐는 바다 것들. 잡는 철과 금채기(잡지 않는 기간)는 마을마다 달라 적지 않았습니다.
export const SEAFOOD: Seafood[] = [
  { name: "전복", jeju: "점복", emoji: "🐚", what: "바위에 붙어 사는 조개. 빗창이라는 쇠붙이로 떼어 냅니다." },
  { name: "소라", jeju: "구쟁기", emoji: "🐌", what: "뿔 달린 단단한 껍데기. 해녀가 가장 많이 잡는 것 가운데 하나." },
  { name: "성게", jeju: "구살", emoji: "🟣", what: "가시투성이 껍데기 속 노란 알. 맨손으로 만지면 찔려요." },
  { name: "문어", jeju: "뭉게", emoji: "🐙", what: "바위 틈에 숨어 사는 영리한 바다 친구." },
  { name: "미역", jeju: "메역", emoji: "🌿", what: "얕은 바다 바위에서 자라는 해조류." },
  { name: "톳", jeju: "톨", emoji: "🌱", what: "작은 알갱이가 달린 해조류. 무침으로 먹어요." },
  { name: "우뭇가사리", jeju: "우미", emoji: "🪸", what: "붉은 해조류. 끓여서 우무(묵)를 만듭니다." },
];

export interface Creature {
  id: string;
  name: string;
  jeju?: string;
  what: string;
}

// 스노쿨 모드의 바다속에서 눌러 볼 수 있는 것들
export const CREATURES: Creature[] = [
  { id: "jari", name: "자리돔", what: "제주 바다에 떼 지어 사는 손바닥만 한 물고기. 여름에 자리물회로 먹어요." },
  { id: "coral", name: "연산호", what: "말랑한 산호. 서귀포 문섬 · 범섬 둘레의 연산호 군락은 천연기념물이에요. 만지지 말고 보기만." },
  { id: "seaweed", name: "감태 숲", what: "바다속 숲을 이루는 갈색 해조류. 물고기의 집이에요." },
  { id: "urchin", name: "성게", jeju: "구살", what: "가시가 날카로워 맨손이나 맨발로 밟으면 다쳐요." },
  { id: "abalone", name: "전복", jeju: "점복", what: "마을어장의 전복은 해녀의 소득이에요. 보기만 합니다." },
  { id: "conch", name: "소라", jeju: "구쟁기", what: "바위 위를 천천히 기어 다녀요. 마을어장에서 따면 안 돼요." },
  { id: "octopus", name: "문어", jeju: "뭉게", what: "바위 틈에 숨어 살며 몸 색을 바꿔요." },
  { id: "turtle", name: "바다거북", what: "가끔 제주 바다를 지나가는 해양보호생물이에요." },
  { id: "jellyfish", name: "해파리", what: "물에 둥둥 떠다녀요. 쏘이면 아프니 가까이 가지 않아요." },
  { id: "okdom", name: "옥돔", what: "모래 바닥 가까이 사는 분홍빛 물고기예요." },
  { id: "wrasse", name: "용치놀래기", what: "길쭉하고 알록달록한 물고기. 얕은 바위 바다에서 흔히 보여요." },
  { id: "bluedamsel", name: "파랑돔", what: "파란 몸에 노란 배를 가진 작은 물고기. 따뜻한 남쪽 바다에서 자주 보여요." },
  { id: "starfish", name: "불가사리", what: "팔 다섯 개로 바닥을 천천히 기어 다녀요." },
  { id: "seacucumber", name: "해삼", what: "모래 바닥을 기며 모래 속 찌꺼기를 먹어요." },
];

export function creatureById(id: string) {
  return CREATURES.find((c) => c.id === id) ?? null;
}

// 바당마당 3D 에서 눌러 볼 수 있는 해녀의 물건 · 자리 (이름표 모양은 바다 생물 도감과 같게)
export interface HaenyeoThing {
  id: string;
  name: string;
  jeju?: string;
  emoji: string;
  what: string;
  tip: string;
}

export const HAENYEO_THINGS: HaenyeoThing[] = [
  {
    id: "tewak",
    name: "테왁 · 망사리",
    emoji: "🟠",
    what: "테왁은 물 위에 띄워 두는 둥근 뜸이에요. 해녀는 물질하다 올라와 테왁에 몸을 기대 숨을 고르고, 아래 매단 그물 자루 '망사리'에 잡은 것을 담아요. 옛날에는 박을 말려 만들었고 요즘은 스티로폼으로 만들어요.",
    tip: "바다에 떠 있는 주황 테왁 둘레에는 해녀가 물속에 있어요. 배나 수상 레저로 가까이 가지 않아요.",
  },
  {
    id: "bulteok",
    name: "불턱",
    emoji: "🔥",
    what: "물질하기 전에 옷을 갈아입고, 물질 뒤에 불을 피워 언 몸을 녹이던 돌담 자리예요. 해녀들이 모여 물질 요령과 마을 일을 나누던 곳이기도 해요. 요즘은 따뜻한 물이 나오는 탈의장을 쓰는 마을이 많아요.",
    tip: "남아 있는 옛 불턱은 마을의 유산이에요. 안에 들어가거나 불을 피우지 말고 밖에서 둘러봐요.",
  },
];

export function haenyeoThingById(id: string) {
  return HAENYEO_THINGS.find((t) => t.id === id) ?? null;
}

// 물놀이 · 다이빙 사고가 잦은 '곳의 유형'. 장소별 사고 통계는 확인된 자료가 없어 특정 장소를 적지 않았습니다.
export const RISKY_PLACES = [
  { title: "갯바위 · 현무암 해안", why: "미끄럽고 날카로워 넘어지거나 파도에 휩쓸리기 쉬워요. 물이 들어오는 때(밀물)를 꼭 확인합니다." },
  { title: "방파제 · 테트라포드(삼발이)", why: "틈에 빠지면 혼자 나오기 어렵습니다. 올라가지 않아요." },
  { title: "이안류가 생기는 파도 높은 해변", why: "바다 쪽으로 빠르게 끌고 가는 물살. 휩쓸리면 해변과 나란히 헤엄쳐 벗어납니다." },
  { title: "수심이 갑자기 깊어지는 포구 · 항구", why: "배가 드나들고 바닥이 보이지 않아요. 포구에서는 다이빙 · 수영을 하지 않습니다." },
  { title: "물살이 빠른 섬 사이 · 곶 끝", why: "조류가 세서 숙련자도 위험해요. 스노쿨링은 정해진 구역에서만 합니다." },
];

export const DIVE_RULES = [
  "혼자 들어가지 않고, 구명조끼를 입습니다.",
  "물놀이 구역 · 안전요원이 있는 시간에만 들어갑니다.",
  "술을 마셨거나 너무 피곤하면 들어가지 않습니다.",
  "바다 날씨 · 풍랑 특보 · 물때를 확인합니다.",
  "사고를 보면 직접 뛰어들지 말고 119 · 122(해양경찰)에 알립니다.",
];

export const SAFETY_LINKS = [
  { label: "해양경찰청", what: "연안 안전 · 사고 신고(122) 안내", url: "https://www.kcg.go.kr" },
  { label: "생활안전지도 (행정안전부)", what: "지역의 안전 정보 지도", url: "https://www.safemap.go.kr" },
  { label: "바다누리 해양정보 서비스", what: "물때 · 파도 · 바다 상황", url: "https://www.khoa.go.kr/oceangrid/khoa/intro.do" },
  { label: "기상청 날씨누리", what: "풍랑 · 강풍 특보 (종합)", url: "https://www.weather.go.kr/w/special-report/overall.do" },
];

// 해녀 이야기 — 사실만, 출처와 함께. (2026-12-07 확인)
// 숫자는 발표한 때가 바뀌면 달라지므로 "언제 기준"을 늘 같이 적습니다.
export interface HaenyeoFact {
  year: string; // 언제 (예: "2016")
  title: string;
  body: string;
  source: { label: string; url: string };
}

export const HAENYEO_FACTS: HaenyeoFact[] = [
  {
    year: "1932",
    title: "제주해녀항일운동",
    body: "일제의 하수인이 된 해녀조합이 해산물을 빼앗자, 1932년 1월 해녀들이 세화 장터에서 시위를 시작했어요. 1,000명 넘는 해녀가 함께한, 1930년대 가장 큰 항일운동 가운데 하나예요.",
    source: { label: "문화체육관광부 정책기자단 기사", url: "https://www.mcst.go.kr/site/s_policy/comm/studentNews/studentNewsView.jsp?pSeq=4993" },
  },
  {
    year: "2015",
    title: "국가중요어업유산 제1호",
    body: "'제주해녀어업'이 우리나라 국가중요어업유산 제1호로 지정됐어요.",
    source: { label: "뉴스서울 — 해양수산부 '제주해녀어업' 세계중요농어업유산 등재", url: "https://newsseoul.co.kr/news/view/1065604214137382" },
  },
  {
    year: "2016",
    title: "유네스코 인류무형문화유산",
    body: "'제주해녀문화'가 유네스코 인류무형문화유산에 올랐어요. 물질 기술뿐 아니라 안녕을 비는 잠수굿, 배 위에서 부르던 해녀노래, 어머니에서 딸로 이어지는 앎이 함께 인정받았어요.",
    source: { label: "UNESCO — Culture of Jeju Haenyeo (women divers)", url: "https://ich.unesco.org/en/RL/culture-of-jeju-haenyeo-women-divers-01068" },
  },
  {
    year: "2017",
    title: "국가무형유산 '해녀'",
    body: "2017년 5월 '해녀'가 국가무형문화재(지금 이름: 국가무형유산) 제132호가 됐어요.",
    source: { label: "국가기록원 기록으로 보는 해녀", url: "https://theme.archives.go.kr/next/koreaOfRecord/SeaLady.do" },
  },
  {
    year: "2023",
    title: "세계중요농업유산 (FAO)",
    body: "2023년 11월 '제주해녀어업'이 유엔식량농업기구(FAO) 세계중요농업유산에 올랐어요. 주로 여성이 산소통 없이 숨을 참고 들어가 해산물을 따는 전통 어업으로 인정받았어요.",
    source: { label: "FAO 세계중요농업유산 — Jeju Haenyeo Fisheries System", url: "https://sfcs.fao.org/giahs/giahs-around-the-world/korea-jeju-haenyeo-fisheries-system/en" },
  },
  {
    year: "2025",
    title: "줄어드는 해녀",
    body: "2025년 말 제주의 현직 해녀는 2,371명으로, 2015년 4,377명에서 크게 줄었어요. 10명 중 6명 넘게(63%)가 70세 이상이에요.",
    source: { label: "파이낸셜뉴스 (제주도해녀협회 등 자료)", url: "https://www.fnnews.com/news/202608301236440073" },
  },
];
