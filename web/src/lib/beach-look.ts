// 바당마당 3D 에서 해변마다 다르게 보이게 하는 '모습' 데이터: 물빛 · 모래색 · 풍경 요소.
// 실제 모습을 세밀하게 옮긴 것이 아니라, 그 해변 하면 떠오르는 특징을 단순하게 골랐어요. (학습용)

export type Feature =
  | "서우봉" // 함덕 오른쪽 바닷가 오름
  | "비양도" // 협재 · 금능 앞바다의 작은 섬
  | "현무암 해안" // 검은 바위가 물가에 많이 깔린 곳
  | "이끼 바위" // 광치기: 물이 빠지면 드러나는 초록 이끼 바위
  | "성산일출봉" // 멀리 보이는 분화구 모양 오름
  | "산방산 · 형제섬" // 사계: 종 모양 산과 바다 위 두 바위섬
  | "말 등대" // 이호테우: 빨간 · 하얀 말 모양 등대
  | "테우" // 통나무 뗏목
  | "카페 거리" // 월정리: 바닷가의 알록달록한 낮은 건물
  | "파라솔" // 넓은 백사장의 파라솔
  | "절벽" // 중문 · 쇠소깍: 해안 절벽
  | "계곡" // 쇠소깍: 양옆 절벽 사이 물길과 숲
  | "방파제 · 빨간 등대" // 포구
  | "고깃배"
  | "무지개 해안도로" // 도두: 알록달록 해안 방호벽
  | "도두봉" // 도두 뒤 작은 오름
  | "곶 · 하얀 등대" // 섭지코지: 바다로 뻗은 언덕 위 등대
  | "용천수 노천탕"; // 곽지: 돌담 두른 용천수

export interface BeachLook {
  deep: string; // 먼바다 색
  shallow: string; // 물가 얕은 물 색
  sand: string; // 모래 · 바닥 색
  features: Feature[];
  note: string; // 화면에 보여 줄 한 줄 특징
}

const DEFAULT_LOOK: BeachLook = {
  deep: "#1a8fb0",
  shallow: "#86dcd6",
  sand: "#efe3c8",
  features: [],
  note: "제주 바닷가",
};

export const BEACH_LOOKS: Record<string, BeachLook> = {
  hamdeok: { deep: "#1b9aaa", shallow: "#7fe3cf", sand: "#f3ead6", features: ["서우봉", "현무암 해안"], note: "옥빛 얕은 물 · 오른쪽 서우봉" },
  gimnyeong: { deep: "#1a8fb0", shallow: "#9be8e2", sand: "#f7f3e6", features: ["현무암 해안"], note: "흰 모래와 검은 현무암이 맞닿은 물가" },
  woljeong: { deep: "#1c9fc0", shallow: "#a8eee6", sand: "#f1e6cc", features: ["카페 거리"], note: "투명한 물빛 · 바닷가 카페 거리" },
  gwangchigi: { deep: "#1a7f9c", shallow: "#5fb9a8", sand: "#a89c80", features: ["이끼 바위", "성산일출봉"], note: "초록 이끼 바위 · 멀리 성산일출봉" },
  pyoseon: { deep: "#2a9fbd", shallow: "#bdf1ea", sand: "#f6efdc", features: ["파라솔"], note: "둥글고 넓은 백사장 · 아주 얕은 물" },
  soesokkak: { deep: "#1f6f6a", shallow: "#3f9a86", sand: "#4a4a4c", features: ["계곡", "절벽", "테우"], note: "민물과 바다가 만나는 검은 자갈 · 계곡" },
  jungmun: { deep: "#1677a8", shallow: "#6cc9d6", sand: "#e9dcc0", features: ["절벽", "파라솔"], note: "짙은 파란 바다 · 해안 절벽" },
  sagye: { deep: "#1a86a6", shallow: "#6fd0cc", sand: "#c9b89a", features: ["산방산 · 형제섬", "현무암 해안"], note: "산방산과 바다 위 형제섬" },
  sindo: { deep: "#1a6e9a", shallow: "#5fb7c4", sand: "#3b3b40", features: ["방파제 · 빨간 등대", "고깃배", "현무암 해안"], note: "검은 바위 해안 · 작은 포구" },
  hyeopjae: { deep: "#13a6a6", shallow: "#8ff2d8", sand: "#fbf6ea", features: ["비양도"], note: "에메랄드빛 물 · 앞바다 비양도" },
  gwakji: { deep: "#1997b0", shallow: "#9be6dc", sand: "#f2e8d2", features: ["용천수 노천탕"], note: "해변의 돌담 용천수 노천탕" },
  iho: { deep: "#1c8db0", shallow: "#8adbd8", sand: "#8a8070", features: ["말 등대", "테우"], note: "빨간 · 하얀 말 등대 · 회색빛 모래" },
  dodu: { deep: "#1b7ea6", shallow: "#5ab4c8", sand: "#5a5a5e", features: ["방파제 · 빨간 등대", "고깃배", "무지개 해안도로", "도두봉"], note: "포구 · 무지개 해안도로 · 도두봉" },
  samyang: { deep: "#1a86aa", shallow: "#6cc8cc", sand: "#3a3634", features: ["현무암 해안"], note: "검은 모래 해변" },
  seopjikoji: { deep: "#1a7fa8", shallow: "#62c2c8", sand: "#6b6256", features: ["곶 · 하얀 등대", "현무암 해안", "성산일출봉"], note: "바다로 뻗은 언덕과 하얀 등대" },
  geumneung: { deep: "#18a8a2", shallow: "#9af2dc", sand: "#fbf5e6", features: ["비양도", "파라솔"], note: "얕고 잔잔한 물빛 · 앞바다 비양도" },
};

export function lookFor(spotId: string): BeachLook {
  return BEACH_LOOKS[spotId] ?? DEFAULT_LOOK;
}

/** 물가(z = 0)에서 먼바다로 갈수록 얕은 물 색 → 깊은 물 색. 0(물가) ~ 1(깊음) 사이 비율 */
export function depthMix(z: number, shoreWidth = 18): number {
  const t = Math.min(Math.max(-z / shoreWidth, 0), 1);
  return t * t * (3 - 2 * t); // 부드럽게(smoothstep)
}
