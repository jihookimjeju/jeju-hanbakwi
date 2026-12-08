// 제주 바다 이야기 한 꼭지 — 트윈쉽스 참고자료(R1) 3.6절을 옮겼어요. 전승은 이야기마다 조금 달라요.
// 그리고 참고자료 4.1절의 예시 이미지(AI 실사화 근사 이미지): 이번 과제 결과물에만 쓰고, 출처 표기를 그대로 넣어야 해요.

export interface JejuStory {
  title: string;
  emoji: string;
  places: string; // 어울리는 장소 (우리 바당마당 장소 이름으로)
  story: string;
  caution?: string;
  source: { label: string; url: string };
}

export const JEJU_STORIES: JejuStory[] = [
  {
    title: "해녀",
    emoji: "🤿",
    places: "바당마당 해녀 숨비 · 불턱",
    story: "산소통 없이 바다에 들어가 해산물을 캐는 제주 해녀 문화는 2016년 유네스코 인류무형문화유산에 올랐어요.",
    caution: "생업임을 존중하고, 작업 촬영은 동의를 받아요.",
    source: { label: "UNESCO", url: "https://ich.unesco.org/en/RL/culture-of-jeju-haenyo-women-divers-01068" },
  },
  {
    title: "영등할망",
    emoji: "🌬️",
    places: "제주 바닷가 마을",
    story: "음력 2월 초하루께 바람과 함께 제주에 들어와 바다에 씨를 뿌려 풍요를 주고, 보름께 돌아간다고 전해지는 바람의 신이에요(자료마다 날짜는 조금 달라요).",
    caution: "마을 전승이에요.",
    source: { label: "한국민족문화대백과", url: "https://encykorea.aks.ac.kr/Article/E0051466" },
  },
  {
    title: "설문대할망",
    emoji: "⛰️",
    places: "광치기해변 · 섭지코지에서 보이는 성산일출봉",
    story: "치마에 흙을 담아 날라 제주를 빚었고, 치마폭에서 흘러내린 흙이 오름이 되었다고 전해지는 여신이에요(이야기마다 조금 달라요).",
    caution: "설화와 과학적인 지질 설명은 구분해요.",
    source: { label: "한국민족문화대백과", url: "https://encykorea.aks.ac.kr/Article/E0028698" },
  },
  {
    title: "테우",
    emoji: "🛶",
    places: "쇠소깍 · 이호테우해변",
    story: "통나무를 엮어 만든 제주 전통 뗏목배예요. 이런 떼배는 육지에 가까운 바다에서 고기잡이 · 해초 거두기에 쓰였다고 전해져요.",
    source: { label: "한국민족문화대백과 '떼배'", url: "https://encykorea.aks.ac.kr/Article/E0017208" },
  },
  {
    title: "도대불",
    emoji: "🔥",
    places: "김녕",
    story: "전기 등대가 생기기 전, 포구로 돌아오는 배를 위해 돌탑 위에 불을 밝혔어요.",
    caution: "이름의 뜻(어원)은 여러 설이 있어요.",
    source: { label: "한국문화원연합회", url: "https://ncms.nculture.org/stonecraft/story/6830" },
  },
  {
    title: "원담 · 불턱",
    emoji: "🪨",
    places: "바당마당 불턱",
    story: "썰물에 물고기를 가두는 돌담(원담), 물질 뒤 몸을 녹이던 돌울타리(불턱)예요.",
    caution: "들어가거나 오르지 않아요.",
    source: { label: "한국문화원연합회", url: "https://ncms.nculture.org/stonecraft/story/6900" },
  },
];

// 용천수 이야기 — '바다 이야기' 화면의 용천수 묶음. 개수 · 이용 방법처럼 자료마다 다르거나 바뀌는 것은 적지 않았어요.
export const SPRING_STORIES: JejuStory[] = [
  {
    title: "용천수(산물)",
    emoji: "💧",
    places: "바당마당 곽지 용천수 노천탕 · 논짓물",
    story:
      "한라산에서 스며든 물이 바닷가와 마을에서 솟아나는 샘이에요. 제주에서는 산물, 곧 '살아 있는 물'이라고도 불렀고, 소원을 빌던 곳도 여럿 남아 있어요. 개발로 많이 줄어, 2019년 자료에는 한때 천 개가 넘던 것이 700개도 남지 않았다고 적혀 있어요.",
    caution: "개수는 자료와 조사 시점마다 달라요. 2019년 자료 기준이에요.",
    source: { label: "제주환경운동연합 '제주의 용천수 이야기'(2019)", url: "https://cpmadang.org/collection/240968" },
  },
  {
    title: "옛 생활용수",
    emoji: "🪣",
    places: "곽지 과물노천탕",
    story:
      "상수도가 들어오기 전인 1980년대 이전까지 용천수는 마시는 물이자 빨래 · 설거지 · 목욕 · 농사에 쓰는 물이었어요. 무더운 여름에는 멱을 감으며 더위를 식히는 곳이기도 했어요.",
    caution: "지금 마셔도 되는지, 들어가도 되는지는 현장 안내를 따라요.",
    source: { label: "서울신문 '제주의 여름은 용천수로 빛난다'(2023)", url: "https://go.seoul.co.kr/news/newsView.php?id=20230816014001" },
  },
  {
    title: "물칸 — 쓰임을 나눈 물통",
    emoji: "🧱",
    places: "삼양 샛도리물(검은모래해변 동쪽 포구)",
    story:
      "옛 사람들은 용천수 물통을 식수 · 채소 씻는 곳 · 남녀 목욕 공간으로 나눠 썼어요. 이 칸 나눔(물칸)이 지금도 돌담 구조로 남아 있는 곳이 있어요.",
    caution: "물통 안에 들어가거나 물을 더럽히지 않고, 이용 방법은 현장 안내를 따라요.",
    source: { label: "오마이뉴스 '바다 옆 냉탕에서 즐기는 제주도 피서법'", url: "https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0003258338" },
  },
  {
    title: "조근돈지물 — 연북정 앞 산물",
    emoji: "🏯",
    places: "조천포구 연북정(바당마당 3D 연북정)",
    story:
      "조천은 섬에 드나드는 사람을 살피던 관문이었고, 이곳에 용천수가 많았던 것도 큰 몫을 했다고 해요. 연북정 앞 조근돈지물은 남자들이 쓰던 물이고, 곁의 여자용 물은 목욕을 하면서 물통 전체를 식수통으로도 썼어요.",
    caution: "이름의 뜻은 설이 여러 가지예요.",
    source: { label: "제주환경운동연합 '제주 용천수 이야기: 조천리의 산물'", url: "https://cpmadang.org/collection/235102" },
  },
];

// 참고자료 4.1 예시 이미지 — 표기할 출처를 그대로 옮겼어요
const DEM = "Copernicus DEM(*)";
export const AI_IMAGE_NOTE =
  "트윈쉽스가 지도 · 위성 · 지형 자료로 만든 장면을 AI 로 실사처럼 다듬은 근사 이미지예요. 실제 풍경과 다를 수 있어요. 이번 과제 결과물에만 쓸 수 있어요.";
// 3D 바당마당과의 관계: 해변 풍경(산방산 · 형제섬 · 포구 등)을 꾸밀 때 이 실사화 이미지를 참고했어요.
export const AI_IMAGE_3D_NOTE = "3D 바당마당의 바다 · 해안 풍경은 트윈쉽스의 AI 실사화 이미지를 참고해 만들었어요.";
export const DEM_FOOTNOTE =
  "(*) produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved";

export const AI_IMAGES = [
  { file: "/coast/ai/sanbang-hyeongje.jpg", title: "남쪽 바다 위에서 본 산방산과 형제섬", credit: `AI 실사화(근사) · © 국토교통부 브이월드 · © OpenStreetMap contributors (ODbL) · ${DEM}` },
  { file: "/coast/ai/hyeongje-sunrise.jpg", title: "사계해안에서 본 형제섬 위 일출", credit: `AI 실사화(근사) · © 국토교통부 브이월드 · © OpenStreetMap contributors (ODbL) · ${DEM}` },
  { file: "/coast/ai/pogu.jpg", title: "제주 포구의 작은 어선", credit: "AI 실사화(근사) · © 국토교통부 브이월드 · © OpenStreetMap contributors (ODbL)" },
];
