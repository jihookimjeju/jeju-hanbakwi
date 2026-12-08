// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
// 여러 언어로 보이는 문구는 { ko, en, zh, ja } 표(…_TEXT)로 두고, 화면은 useLang() 의 lang 으로 고릅니다.
// 한국어만 있는 옛 이름(BRAND 등)은 서버에서 만드는 제목(metadata)처럼 언어를 모르는 곳에서 씁니다.
import type { Lang } from "./i18n";
export const BRAND = {
  name: "제주바당풍덩",
  tagline: "가기 전에 미리 풍덩, 제주 해안 미리 보기",
  description:
    "제주 해변과 포구를 사진과 3D 로 먼저 둘러보고, 직접 와서 풍덩 빠져 보세요.",
  greeting: "어느 바당에 풍덩할까요?",
};

// 기업 과제(트윈쉽스) '제주 해안 관광, 미리 보고 즐기기' 화면의 문구
export const COAST = {
  title: "바당 미리 보기",
  tagline: "가기 전에 먼저 걷고, 줍고, 떠 보는 제주 바다",
  description:
    "제주 해안을 3D 로 미리 둘러보고, 아바타로 줍깅 · 물질 · 서핑 · 요트를 해 보세요. 마음에 들면 직접 와서 해 보는 거예요.",
  learningNote: "학습용 결과물입니다 — 트윈쉽스 과제 '제주 해안 관광, 미리 보고 즐기기'를 위해 만든 교육용 화면이에요.",
  storyNote: "이 화면이 담은 제주 이야기: 해녀와 제주어",
};

// 마을 해양레저 체험장 화면 (app/coast/village, components/VillageLeisure.tsx)
export const VILLAGE = {
  title: "마을 해양레저 체험장",
  lead: "마을이 함께하는 서핑 · 다이빙 · 카약 · 낚시 체험장 80곳을 공공데이터로 모았어요.",
  oldNote: "2022년 9월 30일 기준 자료라 지금은 문을 닫았거나 바뀌었을 수 있어요. 요금 · 운영시간 · 예약은 자료에 없어서 적지 않았어요. 가기 전에 업체에 전화하거나 공식 안내에서 꼭 확인하세요.",
  empty: "이 조건에 맞는 체험장이 없어요. 다른 갈래나 지역을 골라 보세요.",
  safetyNote: "물놀이는 구명조끼를 입고, 파도 · 바람이 센 날은 쉬어요. 안전시설 칸은 자료에 적힌 것만 옮겼고, 없다는 뜻이 아니에요.",
};

// 풍덩이 챗봇 문구 (components/ChatBot.tsx)
export const CHAT = {
  name: "풍덩이",
  tagline: "제주 바다라면 뭐든지 물어보세요",
  greeting: "안녕하세요, 풍덩이예요! 🐬 바다, 레저, 줍깅, 해녀, 추천 장소… 제주 바다라면 뭐든지 물어봐 주세요. 원하면 하루 코스도 짜 드릴게요!",
  note: "학습용 AI 안내예요. 운항 · 요금 · 개방 여부는 공식 링크에서, 안전은 현장 안내와 전문가 확인이 우선이에요.",
  anonFree: "처음 3번은 로그인 없이 무료예요",
  privacyNote: "무료 횟수를 세려고 기기 번호 · IP 를 해시로만 기록해요.",
  privacyLink: "개인정보 처리방침",
  withdraw: "동의 철회",
  withdrawAsk: "동의를 철회하면 동의 기록과 내 풍덩이 이용 기록이 지워지고 로그아웃돼요. 계속할까요?",
  usedUpAnon: "무료 3번을 다 썼어요. 구글로 로그인하면 3번 더, 아래에 내 Gemini 키를 넣으면 계속 물어볼 수 있어요.",
  keyNote: "무료 3번을 다 쓰면 내 키로 계속 물어볼 수 있어요. 키는 이 브라우저에만 저장되고, 서버는 답할 때만 쓰고 저장하지 않아요.",
};

// 관리자 화면 문구 (app/admin/page.tsx)
export const ADMIN = {
  title: "관리자 — 해안 장소",
  description: "바다 지도와 풍덩이가 쓰는 해안 장소의 소개 · 줍깅 · 안전 안내 · 공식 링크 · 사진 출처를 고쳐요. 저장하면 바로 반영돼요.",
  signedOut: "관리자 화면이에요. 관리자 계정으로 로그인해 주세요.",
  denied: "이 계정은 관리자가 아니에요. 관리자 이메일은 서버 설정(ADMIN_EMAILS)에서 정해요.",
  aiTitle: "AI 에게 시키기",
  aiNote: "글로 시키면 AI(Gemini)가 바꿀 내용을 제안해요. 바로 바뀌지 않고, 아래에서 확인하고 고른 것만 반영돼요. 사진 · 출처는 AI 가 바꾸지 못해요.",
  aiPlaceholder: "예: 서쪽 해변들 한 줄 소개를 20자 안쪽으로 다듬어 줘 / 김녕 성세기해변 줍깅 표시를 켜 줘",
};

// 머리글 문구 (components/Header.tsx). 서비스 이름은 다른 언어에서 소리대로 적어 알아보게 합니다.
export const HEADER_TEXT: Record<
  Lang,
  { name: string; mainMenu: string; mapButton: string; openMenu: string; closeMenu: string; language: string }
> = {
  ko: { name: BRAND.name, mainMenu: "주 메뉴", mapButton: "해안 지도 보기", openMenu: "메뉴 열기", closeMenu: "메뉴 닫기", language: "언어" },
  en: { name: "Jeju Badang Pungdeong", mainMenu: "Main menu", mapButton: "Open coast map", openMenu: "Open menu", closeMenu: "Close menu", language: "Language" },
  zh: { name: "济州海边扑通", mainMenu: "主菜单", mapButton: "查看海岸地图", openMenu: "打开菜单", closeMenu: "关闭菜单", language: "语言" },
  ja: { name: "済州バダン・プンドン", mainMenu: "メインメニュー", mapButton: "海岸マップを見る", openMenu: "メニューを開く", closeMenu: "メニューを閉じる", language: "言語" },
};
