// 웹사이트 뼈대에 쓰는 내용: 메뉴(머리글 · 바닥글이 함께 씀)와 첫 화면의 소개 글 · 숫자.
// 화면 파일에 흩어 두면 머리글과 바닥글 메뉴가 어긋나기 쉬워서 한 곳에 모았습니다.
import type { CoastSpot } from "./coast-data";
import type { Lang } from "./i18n";

export interface SiteMenu {
  href: string;
  /** 메뉴 이름 — 언어마다 */
  label: Record<Lang, string>;
  /** 이 주소들에서도 이 메뉴를 '지금 보는 곳'으로 표시 (하위 화면) */
  also: string[];
}

export const SITE_MENUS: SiteMenu[] = [
  { href: "/coast", label: { ko: "해안 지도", en: "Coast Map", zh: "海岸地图", ja: "海岸マップ" }, also: [] },
  // 바당마당: 제주어 '바당(바다)' + '마당' — 이름이라 소리대로 적고 뜻을 붙입니다.
  { href: "/coast/3d", label: { ko: "바당마당", en: "Badang Madang 3D", zh: "海边广场 3D", ja: "バダンマダン 3D" }, also: [] },
  {
    href: "/coast/story",
    label: { ko: "바다 이야기", en: "Sea Stories", zh: "大海故事", ja: "海のおはなし" },
    also: ["/coast/festivals", "/coast/village"],
  },
  {
    href: "/coast/guide",
    label: { ko: "바다 지키기", en: "Protect the Sea", zh: "守护大海", ja: "海を守ろう" },
    also: ["/coast/cleanup"],
  },
];

/** 지금 주소가 이 메뉴의 화면인지 */
export function isActiveMenu(menu: SiteMenu, path: string): boolean {
  return path === menu.href || menu.also.includes(path);
}

/** 첫 화면 '이런 점이 편해요' — 이 사이트가 사람들에게 주는 편리함 */
export const HOME_BENEFITS = [
  {
    title: "가기 전에 미리 보고 고르기",
    hl: "미리 보고", // 제목에서 눈에 띄게 할 핵심 낱말
    text: "해변마다 물빛 · 모래 · 바위 · 파도가 달라요. 사진과 3D 로 먼저 둘러보고 우리 일행에 맞는 바다를 골라요.",
  },
  {
    title: "흩어진 정보를 한곳에서",
    hl: "한곳에서", // 제목에서 눈에 띄게 할 핵심 낱말
    text: "화장실 · 샤워실 · 줍깅 코스 · 쓰레기 버리는 곳 · 공식 안내 링크를 장소마다 모아 두었어요.",
  },
  {
    title: "바다 매너를 놀이로 배우기",
    hl: "놀이로", // 제목에서 눈에 띄게 할 핵심 낱말
    text: "아바타로 줍깅 · 물질 · 레저 활동을 해 보고, 해녀와 바다 지킴이와 대화하며 바다 약속을 자연스럽게 익혀요.",
  },
  {
    title: "함께 줍깅할 일정 찾기",
    hl: "일정", // 제목에서 눈에 띄게 할 핵심 낱말
    text: "다른 사람들과 함께하는 줍깅 일정은 제주플로깅 원문으로 바로 이어 드려요. 신청도 그곳에서 해요.",
  },
  {
    title: "바다 레저 체험장 찾기",
    hl: "체험장", // 제목에서 눈에 띄게 할 핵심 낱말
    text: "서핑 · 다이빙 · 카약 · 낚시 체험장 80곳을 공공데이터(제주관광공사)로 모았어요. 해변 둘레 체험장도 볼 수 있고, 요금 · 운영은 업체에 확인해요.",
  },
  {
    title: "풍덩이에게 물어 코스 짜기",
    hl: "코스", // 제목에서 눈에 띄게 할 핵심 낱말
    text: "‘서쪽 바다 줍깅 코스 짜 줘’처럼 물으면 AI 안내원 풍덩이가 자료에 있는 장소로만 하루 코스를 짜 줘요.",
  },
];

export interface HomeStats {
  spots: number; // 해안 장소 수
  designated: number; // 지정 해수욕장 수
  plogging: number; // 줍깅하며 걷기 좋은 곳
  dolphin: number; // 돌고래가 자주 보인다고 알려진 곳
}

/** 첫 화면 숫자 띠. 손으로 적으면 데이터가 늘 때 틀어지니 목록에서 셉니다. */
export function homeStats(spots: Pick<CoastSpot, "designated" | "plogging" | "dolphin">[]): HomeStats {
  return {
    spots: spots.length,
    designated: spots.filter((s) => s.designated).length,
    plogging: spots.filter((s) => s.plogging).length,
    dolphin: spots.filter((s) => s.dolphin).length,
  };
}

/** 첫 화면 '먼저 가 볼 해변' — 지정 해수욕장 중 앞에서부터 n곳 (섬 한 바퀴 순서) */
export function featuredBeaches<T extends Pick<CoastSpot, "designated" | "kind">>(spots: T[], n = 4): T[] {
  return spots.filter((s) => s.kind === "해변" && s.designated).slice(0, n);
}
