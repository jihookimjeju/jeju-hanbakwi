// 새활용 공방 좌판을 둘 자리 고르기. 해변마다 풍경(용천수 · 파라솔 · 현무암 · 오름 …)이 달라서,
// 해변을 바꿀 때마다 풍경 조각 · 불턱 · 쓰레기가 깔리는 곳과 겹치지 않는 자리를 고릅니다.
// 그림(렌더링) 없이 도형의 크기만 재므로 테스트에서도 그대로 돌릴 수 있어요.
import * as THREE from "three";
import { pickFreeSpot, type Rect, type Spot } from "@/lib/placement";

// 후보는 모두 모래밭 왼쪽 (쓰레기가 깔리는 가운데 · 불턱이 있는 오른쪽은 피함)
export const WORKSHOP_SPOTS: Spot[] = [
  { x: -10.5, z: 6.5 }, { x: -13.5, z: 3 }, { x: -10.5, z: 12.5 }, { x: -16, z: 7.5 }, { x: -19, z: 3.5 }, { x: -15, z: 12.5 },
];
export const WORKSHOP_SIZE = 3.6; // 좌판(차양 포함)이 차지하는 바닥 크기 — 비스듬히 놓아도 들어가게 넉넉히
export const TRASH_AREA: Rect = { minX: -7.5, maxX: 4.5, minZ: 1, maxZ: 12 }; // SeaScene 의 spreadTrash 가 뿌리는 곳

export function rectOf(obj: THREE.Object3D): Rect {
  const b = new THREE.Box3().setFromObject(obj);
  return { minX: b.min.x, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z };
}

/**
 * 장애물 목록: 풍경 묶음은 넓게 퍼져 있어서(파라솔 다섯 개 등) 묶음 하나가 아니라 조각 하나하나로,
 * 모래밭 가까이(z > -6) 있는 것만 (먼바다의 섬 · 오름은 상관없음)
 */
export function workshopObstacles(sceneryGroup: THREE.Object3D, others: THREE.Object3D[]): Rect[] {
  sceneryGroup.updateWorldMatrix(true, true);
  others.forEach((o) => o.updateWorldMatrix(true, true));
  const pieces = sceneryGroup.children.flatMap((part) => part.children);
  return [...pieces, ...others].map(rectOf).filter((r) => r.maxZ > -6);
}

export function chooseWorkshopSpot(sceneryGroup: THREE.Object3D, others: THREE.Object3D[]): Spot {
  return pickFreeSpot(WORKSHOP_SPOTS, WORKSHOP_SIZE, WORKSHOP_SIZE, [...workshopObstacles(sceneryGroup, others), TRASH_AREA]);
}
