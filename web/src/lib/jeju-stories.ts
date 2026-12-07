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
