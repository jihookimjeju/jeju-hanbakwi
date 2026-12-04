// 새활용 공방 좌판: 모래사장 뒤쪽 나무 탁자. 만든 작품(목걸이 · 썬캐처 · 키링 · 모자이크)이 탁자 위에 놓여요.
// 탁자 어디를 눌러도 공방 창이 열리도록 userData.workshop 을 붙여 둡니다.
import * as THREE from "three";
import { makeLabel } from "./avatar";

const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
const glass = (color: string) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, transmission: 0.4, transparent: true, opacity: 0.9, emissive: color, emissiveIntensity: 0.25 });

/** 바다유리 목걸이: 밧줄 끈 고리 + 초록 바다유리 펜던트 (세워 둔 모습) */
function necklace() {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 32), mat("#d97706"));
  cord.position.y = 0.45;
  const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10), glass("#86efac"));
  pendant.scale.set(1, 1.3, 0.5);
  pendant.position.y = 0.1;
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 0.8, 6), mat("#78350f"));
  stand.position.y = 0.4;
  g.add(stand, cord, pendant);
  return g;
}

/** 바다유리 썬캐처: 둥근 테에 바다유리 세 조각이 매달려 흔들려요 */
function suncatcher() {
  const g = new THREE.Group();
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 32), mat("#a16207"));
  hoop.position.y = 0.9;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 1.2, 6), mat("#78350f"));
  pole.position.set(0, 0.6, -0.05);
  g.add(pole, hoop);
  ["#86efac", "#7dd3fc", "#fde68a"].forEach((c, i) => {
    const x = (i - 1) * 0.18;
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.3), mat("#e5e7eb"));
    line.position.set(x, 0.62, 0);
    const piece = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), glass(c));
    piece.scale.set(1, 1.3, 0.5);
    piece.position.set(x, 0.44, 0);
    piece.name = "dangle";
    g.add(line, piece);
  });
  return g;
}

/** 폐밧줄 키링: 쇠고리 + 밧줄 매듭 + 빨간 병뚜껑 */
function keyring() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 20), mat("#9ca3af", { metalness: 0.7, roughness: 0.3 }));
  ring.position.y = 0.55;
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.09, 0.03, 40, 6), mat("#f59e0b"));
  knot.position.y = 0.33;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 16), mat("#dc2626"));
  cap.rotation.x = Math.PI / 2;
  cap.position.y = 0.14;
  g.add(ring, knot, cap);
  return g;
}

/** 병뚜껑 모자이크: 나무 액자에 색색 병뚜껑으로 만든 물고기 */
function mosaic() {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.05), mat("#92400e"));
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.06), mat("#e0f2fe"));
  const colors = ["#2563eb", "#22c55e", "#f59e0b", "#ef4444", "#2563eb", "#22c55e"];
  // 물고기 모양으로 병뚜껑 배치 (몸통 다섯 + 꼬리)
  [[-0.15, 0], [-0.05, 0.08], [-0.05, -0.08], [0.05, 0], [0.15, 0], [0.26, 0.05]].forEach(([x, y], i) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), mat(colors[i]));
    cap.rotation.x = Math.PI / 2;
    cap.position.set(x, y, 0.05);
    board.add(cap);
  });
  g.add(frame, board);
  g.position.y = 0.35;
  g.rotation.x = -0.2; // 살짝 뒤로 기대 세움
  const wrap = new THREE.Group();
  wrap.add(g);
  return wrap;
}

const MAKERS: Record<string, () => THREE.Group> = { necklace, suncatcher, keyring, mosaic };

/**
 * 아바타 목에 거는 바다유리 목걸이: 목둘레 밧줄 끈 + 가슴께의 초록 바다유리 펜던트.
 * 아바타(avatar.ts)의 몸통 꼭대기 ≈ 1.45, 머리 아래 ≈ 1.15 사이가 목이에요.
 */
export function makeWornNecklace() {
  const g = new THREE.Group();
  // 아바타 몸이 주황이라, 끈은 밝은 밧줄색 · 조금 굵게 해야 어느 쪽에서 봐도 보여요
  // 몸통(반지름 0.45 캡슐)과 머리 밖으로 끈이 보이도록 반지름 0.5, 앞쪽만 살짝 내려오게(0.2) 기울임
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.045, 8, 40), mat("#fef3c7"));
  cord.rotation.x = Math.PI / 2 - 0.2;
  cord.position.y = 1.18;
  const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), glass("#4ade80"));
  pendant.scale.set(1, 1.3, 0.6);
  pendant.position.set(0, 0.98, 0.53); // 가슴 앞으로 나오게
  (pendant.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.6; // 은은하게 빛나 눈에 띄게
  g.add(cord, pendant);
  g.name = "worn-necklace";
  return g;
}

/** 작품 하나의 3D 모형 (공방 탁자 · 크게 보기 창에서 함께 씀) */
export function makeCraftModel(id: string): THREE.Group | null {
  return MAKERS[id] ? MAKERS[id]() : null;
}

/** 썬캐처의 바다유리가 바람에 살랑 (탁자 · 크게 보기 창에서 함께 씀) */
export function swayDangles(root: THREE.Object3D, t: number) {
  root.traverse((o) => {
    if (o.name === "dangle") o.rotation.z = Math.sin(t * 2 + o.position.x * 10) * 0.25;
  });
}
const SLOTS = [-1.05, -0.35, 0.35, 1.05]; // 탁자 위 작품 자리(x)

export function makeWorkshop() {
  const group = new THREE.Group();
  group.userData.workshop = true;
  const wood = mat("#a16207", { roughness: 0.9 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.1), wood);
  top.position.y = 0.8;
  group.add(top);
  [[-1.25, -0.45], [1.25, -0.45], [-1.25, 0.45], [1.25, 0.45]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), wood);
    leg.position.set(x, 0.4, z);
    group.add(leg);
  });
  // 차양 천 (초록 · 하늘 줄무늬)
  const awning = new THREE.Mesh(new THREE.BoxGeometry(3, 0.06, 1.3), mat("#2f9e5b"));
  awning.position.set(0, 2.2, 0);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.07, 0.3), mat("#7dd3fc"));
  stripe.position.set(0, 2.2, 0);
  const poles = [-1.35, 1.35].map((x) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4), wood);
    p.position.set(x, 1.5, 0.5);
    return p;
  });
  group.add(awning, stripe, ...poles);
  const label = makeLabel("새활용 공방", "#2f9e5b");
  label.position.y = 2.75;
  group.add(label);

  const shelf = new THREE.Group();
  shelf.position.y = 0.86;
  group.add(shelf);
  const shown = new Map<string, THREE.Group>();
  group.traverse((o) => (o.userData.workshop = true));

  /** 만든 작품 목록대로 탁자 위를 채웁니다 (같은 작품은 하나만, 옆에 개수 표시 없이) */
  function setCrafts(ids: string[]) {
    const unique = [...new Set(ids)];
    for (const [id, model] of shown) {
      if (!unique.includes(id)) {
        shelf.remove(model);
        shown.delete(id);
      }
    }
    unique.forEach((id, i) => {
      if (shown.has(id) || !MAKERS[id]) return;
      const model = MAKERS[id]();
      model.position.x = SLOTS[i % SLOTS.length];
      model.traverse((o) => {
        o.userData.workshop = true;
        o.userData.craft = id; // 탁자 위 작품을 누르면 그 작품을 크게 보여 주려고
      });
      shelf.add(model);
      shown.set(id, model);
    });
  }

  function update(t: number) {
    swayDangles(shelf, t);
  }

  return { group, setCrafts, update };
}

/** 누른 것이 공방 좌판의 일부인지 */
export function isWorkshop(obj: THREE.Object3D | null): boolean {
  for (let o = obj; o; o = o.parent) if (o.userData.workshop) return true;
  return false;
}

/** 누른 것이 탁자 위 작품이면 그 작품 id */
export function craftIdOf(obj: THREE.Object3D | null): string | null {
  for (let o = obj; o; o = o.parent) if (o.userData.craft) return o.userData.craft as string;
  return null;
}
