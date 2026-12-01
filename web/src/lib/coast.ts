// 해안 화면의 계산을 모은 순수 함수입니다. 화면 없이 테스트할 수 있게 따로 뺐습니다.
import type { Area, CoastSpot } from "./coast-data";

// ── 지도 모식도 ───────────────────────────────────────────
// 지도 라이브러리 없이 SVG 로 그리기 위해 경위도를 화면 좌표로 바꿉니다.
// 제주도가 들어가는 네모 범위입니다.
export const MAP_BOUNDS = { west: 126.12, east: 127.0, south: 33.17, north: 33.6 };

/** 경위도 → SVG 좌표(가로 width, 세로 height). 북쪽이 위로 가도록 y 를 뒤집습니다. */
export function project(lon: number, lat: number, width: number, height: number) {
  const { west, east, south, north } = MAP_BOUNDS;
  const x = ((lon - west) / (east - west)) * width;
  const y = ((north - lat) / (north - south)) * height;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

// 제주 해안선을 대충 따라 찍은 점들 (정밀 지도가 아닌 모식도)
export const JEJU_OUTLINE: [number, number][] = [
  [126.16, 33.3], [126.18, 33.36], [126.24, 33.41], [126.3, 33.45], [126.38, 33.48],
  [126.47, 33.51], [126.56, 33.53], [126.66, 33.545], [126.76, 33.56], [126.86, 33.53],
  [126.93, 33.48], [126.96, 33.45], [126.9, 33.4], [126.85, 33.33], [126.75, 33.3],
  [126.62, 33.25], [126.5, 33.235], [126.4, 33.24], [126.3, 33.215], [126.22, 33.22], [126.17, 33.26],
];

/** 해안선 점들을 SVG polygon 의 points 문자열로 */
export function outlinePoints(width: number, height: number) {
  return JEJU_OUTLINE.map(([lon, lat]) => {
    const p = project(lon, lat, width, height);
    return `${p.x},${p.y}`;
  }).join(" ");
}

// ── 목록 거르기 ───────────────────────────────────────────
export type SpotTab = "전체" | "플로깅" | "포구" | "보기만";

// <T extends CoastSpot>: 사진 · 공공데이터 항목이 더 붙은 장소(CoastPlace)도 그대로 받아 그대로 돌려줍니다
export function filterSpots<T extends CoastSpot>(spots: T[], tab: SpotTab, area: Area | "전체"): T[] {
  return spots.filter((s) => {
    if (area !== "전체" && s.area !== area) return false;
    if (tab === "플로깅") return s.plogging;
    if (tab === "포구") return s.kind === "포구";
    if (tab === "보기만") return Boolean(s.viewOnly);
    return true;
  });
}

// 섬 한 바퀴 순서(북 → 동 → 남 → 서)로 묶어서 보여 줍니다. (Wanderlog 의 '일자별 묶음'처럼)
export const AREA_ORDER: Area[] = ["북쪽", "동쪽", "남쪽", "서쪽"];

export function groupByArea<T extends CoastSpot>(spots: T[]) {
  return AREA_ORDER.map((area) => ({ area, spots: spots.filter((s) => s.area === area) })).filter(
    (g) => g.spots.length > 0,
  );
}

// ── 줍깅(플로깅) 분리배출 ─────────────────────────────────
export type TrashKind = "페트병" | "음료 캔" | "유리병" | "담배꽁초" | "비닐봉지";
export type Bin = "플라스틱" | "캔" | "유리" | "일반";
export const BINS: Bin[] = ["플라스틱", "캔", "유리", "일반"];

const BIN_OF: Record<TrashKind, Bin> = {
  페트병: "플라스틱",
  "음료 캔": "캔",
  유리병: "유리",
  담배꽁초: "일반",
  비닐봉지: "일반", // 젖고 모래 묻은 비닐은 재활용이 어려워 일반 쓰레기로
};

export function binFor(kind: TrashKind): Bin {
  return BIN_OF[kind];
}

export const TRASH_KINDS = Object.keys(BIN_OF) as TrashKind[];

/** 걸은 칸 수와 주운 개수로 '착한 걸음' 점수를 냅니다. 맞게 나누면 두 배. */
export function ploggingScore(picked: number, sortedRight: number) {
  return picked * 10 + sortedRight * 10;
}

// ── 물멍 숨쉬기 (숨비소리 호흡) ──────────────────────────
// 4초 들이쉬기 → 4초 멈추기 → 6초 내쉬기(숨비소리처럼 길게) 를 되풀이합니다.
export const BREATH_STEPS = [
  { label: "들이쉬기", seconds: 4 },
  { label: "멈추기", seconds: 4 },
  { label: "호오이~ 내쉬기", seconds: 6 },
] as const;

/** 지난 시간(초)으로 지금 숨쉬기 단계와 남은 초를 구합니다. */
export function breathAt(elapsed: number) {
  const cycle = BREATH_STEPS.reduce((sum, s) => sum + s.seconds, 0);
  let t = ((elapsed % cycle) + cycle) % cycle;
  for (const step of BREATH_STEPS) {
    if (t < step.seconds) return { label: step.label, left: Math.ceil(step.seconds - t) };
    t -= step.seconds;
  }
  return { label: BREATH_STEPS[0].label, left: BREATH_STEPS[0].seconds };
}

/** 초 → "3:05" */
export function clock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ── 장소 근처 지도 ───────────────────────────────────────
/**
 * 가운데 장소에서 radius 미터까지를 size×size 정사각형에 담을 때, point 가 놓일 자리.
 * 좁은 범위라 지구를 평면으로 보고 계산합니다(위도 1도 ≈ 111km, 경도 1도 ≈ 111km × cos(위도)).
 */
export function projectAround(
  center: { lat: number; lon: number },
  point: { lat: number; lon: number },
  radius: number,
  size: number,
) {
  const mPerLat = 111_320;
  const mPerLon = 111_320 * Math.cos((center.lat * Math.PI) / 180);
  const dx = (point.lon - center.lon) * mPerLon;
  const dy = (point.lat - center.lat) * mPerLat;
  const half = size / 2;
  // "+ 0" 은 -0 을 0 으로 맞추려는 것(비교할 때 헷갈리지 않게)
  return { x: Math.round(half + (dx / radius) * half) + 0, y: Math.round(half - (dy / radius) * half) + 0 };
}

// ── 사진에서 바다 · 모래 색 뽑기 ─────────────────────────
// 3D 장면의 바다와 모래를 그 해변 사진의 색으로 칠하려고, 사진 아래쪽 픽셀의 평균색을 구합니다.
const hex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/** RGBA 픽셀(가로 width) → { sea, sand } 색. 해당 픽셀이 너무 적으면 null. */
export function sampleColors(pixels: ArrayLike<number>, width: number) {
  const height = Math.floor(pixels.length / 4 / width);
  const sea = [0, 0, 0, 0];
  const sand = [0, 0, 0, 0];
  let total = 0;
  for (let y = Math.floor(height * 0.4); y < height; y++) {
    // 위쪽 40% 는 하늘일 때가 많아 건너뜁니다
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      const light = (r + g + b) / 3;
      total++;
      if (b > r + 20 && b >= g - 25 && light > 50 && light < 215) {
        sea[0] += r; sea[1] += g; sea[2] += b; sea[3]++;
      } else if (r >= g && g >= b && r - b > 15 && r - b < 110 && light > 130) {
        sand[0] += r; sand[1] += g; sand[2] += b; sand[3]++;
      }
    }
  }
  const avg = (c: number[]) => (c[3] >= total * 0.03 ? hex(c[0] / c[3], c[1] / c[3], c[2] / c[3]) : null);
  return { sea: avg(sea), sand: avg(sand) };
}
