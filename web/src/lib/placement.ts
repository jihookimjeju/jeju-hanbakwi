// 3D 장면에서 구조물(새활용 공방 좌판 등)을 다른 것과 겹치지 않는 자리에 두는 계산.
// 위에서 내려다본 바닥 평면(x, z)의 사각형끼리 겹치는지만 봅니다. 3D 없이 테스트할 수 있게 순수 함수로 둡니다.

export interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Spot {
  x: number;
  z: number;
}

/** 가운데(x, z)와 너비 · 깊이로 사각형 만들기 */
export function rectAt(spot: Spot, width: number, depth: number): Rect {
  return { minX: spot.x - width / 2, maxX: spot.x + width / 2, minZ: spot.z - depth / 2, maxZ: spot.z + depth / 2 };
}

/** 두 사각형이 겹치는지 (margin 만큼 띄워야 겹치지 않은 것으로) */
export function overlaps(a: Rect, b: Rect, margin = 0): boolean {
  return a.minX < b.maxX + margin && a.maxX > b.minX - margin && a.minZ < b.maxZ + margin && a.maxZ > b.minZ - margin;
}

/**
 * 후보 자리 가운데 어떤 장애물과도 겹치지 않는 첫 자리를 고릅니다.
 * 모두 겹치면 가장 덜 겹치는(겹치는 장애물 수가 가장 적은) 자리를 돌려줘요.
 */
export function pickFreeSpot(candidates: Spot[], width: number, depth: number, obstacles: Rect[], margin = 0.6): Spot {
  let best = candidates[0];
  let bestHits = Infinity;
  for (const c of candidates) {
    const r = rectAt(c, width, depth);
    const hits = obstacles.filter((o) => overlaps(r, o, margin)).length;
    if (hits === 0) return c;
    if (hits < bestHits) {
      best = c;
      bestHits = hits;
    }
  }
  return best;
}
