// '단계별 줍깅 연습'의 3D 모양: 아바타가 낀 준비물과, 모래 위에 놓인 연습 물건들.
// 휴대폰에서도 가볍게 — 작은 기본 도형만 쓰고, 같은 모양은 도형 하나를 나눠 씁니다.
import * as THREE from "three";
import { CLEANUP_GEAR } from "@/lib/cleanup";
import { FIELD_ITEMS } from "@/lib/cleanup-practice";
import { makeTrash, type makeAvatar } from "./avatar";

const mat = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
const [GLOVES, TONGS, BAGS, SIEVE, HAT] = CLEANUP_GEAR.map((g) => g.name);

/** 낀 준비물만 아바타에 달아 줍니다 (줍깅 기본 소품 대신). */
export function dressGear(avatar: ReturnType<typeof makeAvatar>, worn: string[]) {
  avatar.props.clear();
  if (worn.includes(GLOVES)) {
    const glove = new THREE.SphereGeometry(0.16, 10, 8);
    const left = new THREE.Mesh(glove, mat("#7c3aed"));
    const right = left.clone();
    left.position.set(-0.55, 0.6, 0.15);
    right.position.set(0.55, 0.6, 0.15);
    avatar.props.add(left, right);
  }
  if (worn.includes(TONGS)) {
    const tongs = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1), mat("#94a3b8"));
    tongs.position.set(-0.62, 0.3, 0.35);
    tongs.rotation.x = 0.5;
    avatar.props.add(tongs);
  }
  if (worn.includes(BAGS)) {
    // 재활용 봉투(파랑)와 일반 봉투(회색)
    const blue = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.24), mat("#0a7fa6"));
    const gray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.24), mat("#9ca3af"));
    blue.position.set(0.68, 0.45, 0.1);
    gray.position.set(0.68, 0.45, -0.25);
    avatar.props.add(blue, gray);
  }
  if (worn.includes(SIEVE)) {
    // 등에 멘 작은 체: 테두리 + 그물 바닥
    const sieve = new THREE.Group();
    sieve.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 20), mat("#0ea5e9")));
    sieve.add(new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), new THREE.MeshBasicMaterial({ color: "#bae6fd", wireframe: true })));
    sieve.position.set(0, 0.9, -0.5);
    avatar.props.add(sieve);
  }
  if (worn.includes(HAT)) {
    // 챙 넓은 모자와 허리춤 물병
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 20), mat("#facc15"));
    brim.position.y = 1.95;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.3, 16), mat("#facc15"));
    crown.position.y = 2.1;
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 10), mat("#38bdf8"));
    bottle.position.set(-0.45, 0.55, -0.2);
    avatar.props.add(brim, crown, bottle);
  }
}

/** 연습 물건 하나의 모양 */
function makeItemModel(id: string): THREE.Object3D {
  const g = new THREE.Group();
  if (id === "pet") g.add(makeTrash("페트병"));
  if (id === "styro") {
    const bead = new THREE.SphereGeometry(0.06, 6, 5);
    const white = mat("#ffffff");
    for (let i = 0; i < 12; i++) {
      const b = new THREE.Mesh(bead, white);
      b.position.set(Math.cos(i * 2.4) * 0.35 * ((i % 3) / 3 + 0.3), 0.04, Math.sin(i * 2.4) * 0.35 * ((i % 4) / 4 + 0.3));
      g.add(b);
    }
  }
  if (id === "butt") {
    const butt = makeTrash("담배꽁초");
    butt.position.y = 0.02; // 반쯤 묻힘
    g.add(butt);
  }
  if (id === "seaweed") {
    const weed = mat("#3f5f2a");
    for (let i = 0; i < 3; i++) {
      const clump = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 6), weed);
      clump.scale.set(1.2, 0.35, 0.8);
      clump.position.set(i * 0.45 - 0.45, 0.08, (i % 2) * 0.2);
      g.add(clump);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12), mat("#dc2626"));
    cap.position.set(0.1, 0.2, 0.15);
    g.add(cap);
  }
  if (id === "net") {
    const net = makeTrash("그물 조각");
    net.position.y = 0.01;
    g.add(net);
  }
  if (id === "vinyl") {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.5 }));
    puddle.position.y = 0.015;
    g.add(puddle, makeTrash("비닐봉지"));
  }
  if (id === "glass") {
    const shard = new THREE.TetrahedronGeometry(0.14);
    const green = new THREE.MeshStandardMaterial({ color: "#15803d", transparent: true, opacity: 0.85 });
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(shard, green);
      s.position.set((i - 1.5) * 0.18, 0.07, (i % 2) * 0.15);
      s.rotation.set(i, i * 2, 0);
      g.add(s);
    }
  }
  if (id === "hook") {
    g.add(makeTrash("낚싯줄"));
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 4, 10, Math.PI * 1.4), mat("#cbd5e1"));
    hook.position.set(0.3, 0.08, 0);
    g.add(hook);
  }
  if (id === "syringe") {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), new THREE.MeshStandardMaterial({ color: "#f8fafc", transparent: true, opacity: 0.8 }));
    body.rotation.z = Math.PI / 2;
    body.position.y = 0.05;
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 4), mat("#f97316"));
    tip.rotation.z = Math.PI / 2;
    tip.position.set(0.3, 0.05, 0);
    g.add(body, tip);
  }
  if (id === "dune") {
    // 해변 맨 뒤 모래 언덕과 풀, 풀숲 속 빨간 캔
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1.6, 14, 8), mat("#e8d3a3"));
    mound.scale.set(1.4, 0.35, 0.8);
    g.add(mound);
    const grassGeo = new THREE.ConeGeometry(0.08, 0.6, 5);
    const grass = mat("#4d7c0f");
    for (let i = 0; i < 9; i++) {
      const blade = new THREE.Mesh(grassGeo, grass);
      blade.position.set((i - 4) * 0.4, 0.75, Math.sin(i) * 0.35);
      g.add(blade);
    }
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.25, 10), mat("#ef4444"));
    can.position.set(0.2, 0.6, 0);
    can.rotation.z = Math.PI / 2;
    g.add(can);
  }
  return g;
}

/** 모래 위 연습 물건들. 물건마다 노란 고리(아직) → 초록 고리(그대로 둠 · 알림)로 바뀝니다. */
export function makePracticeField() {
  const group = new THREE.Group();
  const todo = new THREE.MeshBasicMaterial({ color: "#facc15", transparent: true, opacity: 0.9 });
  const kept = new THREE.MeshBasicMaterial({ color: "#22c55e", transparent: true, opacity: 0.9 });
  const ringGeo = new THREE.TorusGeometry(0.7, 0.05, 6, 28);
  const hitGeo = new THREE.SphereGeometry(0.75, 8, 6);
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const items = new Map<string, { root: THREE.Group; ring: THREE.Mesh }>();
  for (const f of FIELD_ITEMS) {
    const root = new THREE.Group();
    root.position.set(f.x, 0, f.z);
    root.userData.practiceId = f.id;
    root.add(makeItemModel(f.id));
    const ring = new THREE.Mesh(ringGeo, todo);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;
    ring.scale.setScalar(f.id === "dune" ? 2.4 : 1);
    ring.raycast = () => {};
    // 가는 것도 누르기 쉽게 보이지 않는 공을 덧댑니다
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.scale.setScalar(f.id === "dune" ? 2 : 1);
    root.add(ring, hit);
    group.add(root);
    items.set(f.id, { root, ring });
  }
  return {
    group,
    /** 처리한 것 · 봉투에 담아 모래에서 치운 것을 반영합니다 */
    update(handled: string[], removed: string[]) {
      for (const [id, it] of items) {
        it.root.visible = !removed.includes(id);
        it.ring.material = handled.includes(id) ? kept : todo;
      }
    },
    /** 고리가 숨 쉬듯 커졌다 작아져 '눌러 보세요'를 알려요 */
    tick(t: number) {
      const s = 1 + Math.sin(t * 3) * 0.08;
      for (const [id, it] of items) it.ring.scale.setScalar((id === "dune" ? 2.4 : 1) * s);
    },
  };
}

/** 누른 물체에서 연습 물건 id 를 찾습니다 */
export function practiceIdOf(obj: THREE.Object3D | null): string | null {
  while (obj) {
    if (obj.userData.practiceId) return obj.userData.practiceId as string;
    obj = obj.parent;
  }
  return null;
}
