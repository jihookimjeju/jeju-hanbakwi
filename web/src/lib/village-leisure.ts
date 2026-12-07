// 마을 해양레저스포츠 체험장 (제주관광공사, 2022-09-30 기준 80곳. scripts/make-village-leisure.mjs 로 만듦)
// 지키는 것
// - 자료에 있는 값(이름 · 유형 · 주소 · 전화 · 안전 · 편의시설)만 보여 줍니다. 요금 · 운영시간 · 영업 여부는 자료에 없고, 지어내지도 않습니다.
// - 기준일이 3년 넘게 지난 자료라 화면에 기준일과 '지금은 달라졌을 수 있다'는 안내를 늘 붙입니다.
// 왜 서버가 아니라 여기? 화장실 자료(toilets.ts)처럼 한 번 만들어 두는 공공데이터 표라서요.
import data from "./village-leisure.json";
import { COAST_SPOTS } from "./coast-data";

export type VillageKind = "서핑·보드" | "다이빙·스노클링" | "낚시·요트" | "카약" | "보트·제트" | "기타";

export interface VillagePlace {
  id: string;
  name: string;
  village: string; // 마을 이름 (예: 월정리마을)
  city: string; // 제주시 · 서귀포시
  dong: string; // 읍 · 면 · 동
  ri: string;
  types: string[]; // 자료에 적힌 레저 유형 그대로
  kinds: VillageKind[]; // 화면에서 거르려고 큰 갈래로 묶은 것
  tel: string;
  road: string;
  jibun: string;
  lat: number;
  lon: number;
  env: string[]; // 주변 환경 (해변 · 포구 …)
  safety: string[]; // 안전시설
  amenity: string[]; // 편익시설
  parking: number | null;
}

export const VILLAGE_PLACES = data.places as VillagePlace[];
export const VILLAGE_SOURCE = data.source;
export const VILLAGE_BASE_DATE = data.baseDate; // "2022-09-30"

export const VILLAGE_KINDS: VillageKind[] = ["서핑·보드", "다이빙·스노클링", "낚시·요트", "카약", "보트·제트", "기타"];

/** 해양레저 체험장을 해안 장소와 이어 줄 때 쓰는 거리 (m) */
export const VILLAGE_NEAR_RADIUS = 2000;

/** 두 지점 사이 거리(m) — 하버사인 */
export function metersBetween(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

/** 갈래 · 읍면동으로 거릅니다. "전체" 면 거르지 않아요. */
export function filterVillage(places: VillagePlace[], kind: VillageKind | "전체", dong: string): VillagePlace[] {
  return places.filter((p) => (kind === "전체" || p.kinds.includes(kind)) && (dong === "전체" || p.dong === dong));
}

/** 체험장이 많은 읍면동부터 (같으면 가나다순) */
export function dongOptions(places: VillagePlace[]): { dong: string; count: number }[] {
  const count = new Map<string, number>();
  for (const p of places) count.set(p.dong, (count.get(p.dong) ?? 0) + 1);
  return [...count]
    .map(([dong, n]) => ({ dong, count: n }))
    .sort((a, b) => b.count - a.count || a.dong.localeCompare(b.dong, "ko"));
}

/** 갈래별 곳 수 (갈래가 겹치는 곳은 각각 센다) */
export function kindCounts(places: VillagePlace[]): Record<VillageKind, number> {
  const out = Object.fromEntries(VILLAGE_KINDS.map((k) => [k, 0])) as Record<VillageKind, number>;
  for (const p of places) for (const k of p.kinds) out[k] += 1;
  return out;
}

/** 해안 장소 둘레(기본 2km) 체험장을 가까운 순서로. 거리(m)를 함께 돌려줍니다. */
export function villageNear(
  center: { lat: number; lon: number },
  radius = VILLAGE_NEAR_RADIUS,
  places: VillagePlace[] = VILLAGE_PLACES,
): { place: VillagePlace; meters: number }[] {
  return places
    .map((place) => ({ place, meters: metersBetween(center, place) }))
    .filter((x) => x.meters <= radius)
    .sort((a, b) => a.meters - b.meters);
}

/** 해안 장소 id → 둘레 체험장 곳 수 (지도 화면의 '근처 체험장 N곳') */
export function villageCountNear(spotId: string): number {
  const spot = COAST_SPOTS.find((s) => s.id === spotId);
  return spot ? villageNear(spot).length : 0;
}

/** 지도에서 보기 링크 (OpenStreetMap) */
export function mapLink(p: { lat: number; lon: number }) {
  return `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=17/${p.lat}/${p.lon}`;
}

/** 전화번호 → tel: 링크용 (숫자와 + 만) */
export function telHref(tel: string) {
  return `tel:${tel.replace(/[^\d+]/g, "")}`;
}
