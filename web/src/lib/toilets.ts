// 해안 장소 근처 공중화장실 (OpenStreetMap 자료, scripts/make-coast-toilets.mjs 로 만듦)
// 등록되지 않은 화장실도 있고, 개방 여부는 알 수 없으므로 화면에서 '현장 확인' 안내를 함께 붙입니다.
import data from "./coast-toilets.json";

export interface Toilet {
  id: string;
  lat: number;
  lon: number;
  name: string;
  spot: string; // 가장 가까운 해안 장소 id
  meters: number; // 그 장소에서 떨어진 거리
  wheelchair: boolean;
}

export const TOILETS: Toilet[] = data.toilets;
export const TOILET_SOURCE = data.source;
export const TOILET_RADIUS = data.radiusMeters;

/** 이 장소 근처 화장실을 가까운 순서로 */
export function toiletsNear(spotId: string, all: Toilet[] = TOILETS) {
  return all.filter((t) => t.spot === spotId).sort((a, b) => a.meters - b.meters);
}

/** 120 → "120m", 1500 → "1.5km" */
export function distanceText(meters: number) {
  return meters < 1000 ? `${meters}m` : `${(meters / 1000).toFixed(1)}km`;
}
