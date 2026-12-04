// 해안 장소에 샤워실(샤워장)이 있는지. 제주도 '지정 해수욕장' 12곳인지로 나눕니다.
// 왜 이렇게 하나: OpenStreetMap 에는 제주 전체에 샤워장이 5곳만 올라 있어(2026-12-04) 있다 · 없다를 가를 수 없어요.
// 지정 해수욕장은 개장 기간(여름)에 샤워장 · 탈의장을 운영하고, 그 밖의 곳은 공공 샤워장 안내가 없어요.
// 운영 날짜 · 시간은 해마다 바뀌어 적지 않고 공식 안내로 보냅니다.

/** 제주 지정 해수욕장 12곳 중 이 사이트에 있는 10곳 (화순금모래 · 신양섭지는 장소 목록에 없음) */
export const DESIGNATED_BEACHES = new Set([
  "hamdeok",
  "gimnyeong",
  "woljeong",
  "samyang",
  "iho",
  "gwakji",
  "hyeopjae",
  "geumneung",
  "jungmun",
  "pyoseon",
]);

export interface ShowerInfo {
  has: boolean; // 샤워실이 있다고 안내할 수 있는지
  text: string;
}

export function showerInfo(spotId: string): ShowerInfo {
  if (DESIGNATED_BEACHES.has(spotId)) {
    return { has: true, text: "있어요 — 지정 해수욕장이라 개장 기간(여름)에 샤워장 · 탈의장을 운영해요. 운영 날짜는 공식 안내에서 확인하세요." };
  }
  return { has: false, text: "없어요 — 지정 해수욕장이 아니라 공공 샤워실 안내가 없어요. 가까운 지정 해수욕장이나 숙소를 이용하세요." };
}
