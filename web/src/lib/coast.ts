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
/** 지도 핀의 바탕색(종류마다). 아이콘 모양은 components/CoastMap.tsx 에 있고, 범례도 이 색을 씁니다. */
export const MARKER_COLOR: Record<CoastSpot["kind"], string> = { 해변: "#0a7fa6", 포구: "#1f2430", 명소: "#f26b1d" };

export type SpotTab = "전체" | "해수욕장" | "플로깅" | "포구" | "돌고래";

// <T extends CoastSpot>: 사진 · 공공데이터 항목이 더 붙은 장소(CoastPlace)도 그대로 받아 그대로 돌려줍니다
export function filterSpots<T extends CoastSpot>(spots: T[], tab: SpotTab, area: Area | "전체"): T[] {
  return spots.filter((s) => {
    if (area !== "전체" && s.area !== area) return false;
    if (tab === "해수욕장") return Boolean(s.designated); // 지정 해수욕장만
    if (tab === "플로깅") return s.plogging;
    if (tab === "포구") return s.kind === "포구";
    if (tab === "돌고래") return Boolean(s.dolphin);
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
// 앞의 다섯은 여행자가 두고 간 쓰레기, 뒤의 다섯은 바다에서 떠밀려 오는 해양쓰레기예요.
export type TrashKind =
  | "페트병" | "음료 캔" | "유리병" | "담배꽁초" | "비닐봉지"
  | "스티로폼 부표" | "그물 조각" | "밧줄" | "낚싯줄" | "외국 글자 페트병";
export type Bin = "플라스틱" | "캔" | "유리" | "스티로폼" | "어구" | "일반";
// 수거함 이름은 cleanup.ts 의 SORT_GUIDE(나눠 담기 표)와 같게 맞춥니다.
export const BINS: Bin[] = ["플라스틱", "캔", "유리", "스티로폼", "어구", "일반"];

export interface TrashInfo {
  kind: TrashKind;
  bin: Bin;
  drift: boolean; // 바다에서 떠밀려 온 해양쓰레기인가
  from: string; // 어디서 오나
  tip: string; // 주울 때 요령
}

// 숫자(몇 % 등)는 해마다 · 조사마다 달라 적지 않았습니다.
export const TRASH_INFO: TrashInfo[] = [
  { kind: "페트병", bin: "플라스틱", drift: false, from: "해변에서 마시고 두고 간 것", tip: "물을 비우고 모래를 털어요." },
  { kind: "음료 캔", bin: "캔", drift: false, from: "해변에서 마시고 두고 간 것", tip: "찌그러진 캔 테두리에 손을 베지 않게 장갑을 껴요." },
  { kind: "유리병", bin: "유리", drift: false, from: "해변에서 마시고 두고 간 것", tip: "깨진 병은 맨손으로 잡지 말고 싸서 담아요." },
  { kind: "담배꽁초", bin: "일반", drift: false, from: "모래에 비벼 끄고 묻은 것", tip: "작아서 놓치기 쉬워요. 집게로 하나씩." },
  { kind: "비닐봉지", bin: "일반", drift: false, from: "바람에 날려 오거나 두고 간 것", tip: "젖고 모래 묻은 비닐은 재활용이 어려워 일반 쓰레기로." },
  { kind: "스티로폼 부표", bin: "스티로폼", drift: true, from: "바다 양식장 · 고깃배에서 쓰던 하얀 부표", tip: "부서지면 알갱이가 돼 줍기 어려워요. 통째로 담고, 조각은 체로 걸러요." },
  { kind: "그물 조각", bin: "어구", drift: true, from: "고깃배가 잃어버렸거나 버린 그물(폐어구)", tip: "모래에 묻혔으면 둘레를 헤쳐 빼요. 너무 크면 관리사무소에 알려요." },
  { kind: "밧줄", bin: "어구", drift: true, from: "배를 묶거나 양식장에서 쓰던 줄(폐어구)", tip: "끊어 당기면 더 작은 쓰레기가 돼요. 감아서 묶어 담아요." },
  { kind: "낚싯줄", bin: "어구", drift: true, from: "갯바위 · 방파제 낚시에서 끊어진 줄", tip: "바늘이 달려 있을 수 있어요. 바늘 끝을 감싸서 담아요." },
  { kind: "외국 글자 페트병", bin: "플라스틱", drift: true, from: "해류를 타고 이웃 나라에서 밀려온 병", tip: "제주 바다가 세계 바다와 이어져 있다는 증거예요. 플라스틱으로 나눠요." },
];

export function trashInfo(kind: TrashKind): TrashInfo {
  return TRASH_INFO.find((t) => t.kind === kind)!;
}

export function binFor(kind: TrashKind): Bin {
  return trashInfo(kind).bin;
}

export const TRASH_KINDS = TRASH_INFO.map((t) => t.kind);
export const DRIFT_KINDS = TRASH_INFO.filter((t) => t.drift).map((t) => t.kind);

/**
 * 한 판에 뿌릴 쓰레기 n 개를 고릅니다. 떠밀려 온 해양쓰레기가 절반은 섞이도록 번갈아 뽑아요.
 * 새활용 공방 재료가 되는 밧줄 · 페트병은 한 판에 꼭 두 개씩 넣어요(어느 해변에서든 재료를 모을 수 있게).
 */
export function pickTrashRound(n: number, rand: () => number = Math.random): TrashKind[] {
  const left = TRASH_KINDS.filter((k) => !DRIFT_KINDS.includes(k));
  const out: TrashKind[] = [];
  for (let i = 0; i < n; i++) {
    const pool = i % 2 === 0 ? DRIFT_KINDS : left;
    out.push(pool[Math.floor(rand() * pool.length) % pool.length]);
  }
  // 짝수 자리(해양쓰레기)에 밧줄, 홀수 자리(여행자 쓰레기)에 페트병을 앞에서부터 두 개씩 채워 넣어요
  const isBottle = (k: TrashKind) => k === "페트병" || k === "외국 글자 페트병";
  for (let i = 0; i < Math.min(n, 4); i++) {
    if (i % 2 === 0 && out.filter((k) => k === "밧줄").length < 2 && out[i] !== "밧줄") out[i] = "밧줄";
    if (i % 2 === 1 && out.filter(isBottle).length < 2 && !isBottle(out[i])) out[i] = "페트병";
  }
  return out;
}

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
