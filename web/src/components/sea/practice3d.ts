// '단계별 줍깅 연습'의 3D 모양: 아바타가 낀 준비물과, 모래 위에 놓인 연습 물건들.
// 휴대폰에서도 가볍게 — 작은 기본 도형만 쓰고, 같은 모양은 도형 하나를 나눠 씁니다.
import * as THREE from "three";
import { CLEANUP_GEAR } from "@/lib/cleanup";
import { FIELD_ITEMS } from "@/lib/cleanup-practice";
import { makeTrash, type makeAvatar } from "./avatar";

const mat = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
const [GLOVES, TONGS, BAGS, SIEVE, HAT] = CLEANUP_GEAR.map((g) => g.name);

// 손 자리: 아바타에는 팔이 없어서, 준비물을 든 모습이 보이도록 연습 중에는 짧은 팔을 달아 줍니다.
// 아바타처럼 동글동글하게 — 작은 장식 없이 큰 덩어리 몇 개로만 만들어 귀엽고 가볍게.
const HAND_L = new THREE.Vector3(-0.62, 0.62, 0.15);
const HAND_R = new THREE.Vector3(0.62, 0.62, 0.15);

/** 어깨에서 손까지 이어지는 짧은 팔 */
function makeArm(color: string, hand: THREE.Vector3) {
  const shoulder = new THREE.Vector3(Math.sign(hand.x) * 0.38, 1.05, 0.05);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, shoulder.distanceTo(hand) - 0.1, 4, 10), mat(color));
  arm.position.copy(shoulder).lerp(hand, 0.5);
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shoulder.clone().sub(hand).normalize());
  return arm;
}

/** 손: 장갑을 끼면 노란 벙어리장갑(동그란 손 + 작은 엄지), 아니면 살색 동그란 손. 팔 끝에 딱 맞게 손 자리에 둡니다. */
function makeHand(hand: THREE.Vector3, gloved: boolean) {
  const g = new THREE.Group();
  const color = gloved ? "#fbbf24" : "#ffd9b8";
  const palm = new THREE.Mesh(new THREE.SphereGeometry(gloved ? 0.16 : 0.12, 14, 10), mat(color));
  g.add(palm);
  if (gloved) {
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(color));
    thumb.position.set(Math.sign(hand.x) * -0.1, 0.05, 0.1);
    g.add(thumb);
  }
  g.position.copy(hand);
  return g;
}

/** 집게: 굵은 막대 하나 + 동그란 손잡이 + 끝의 동그란 집게 둘 (오른손) */
function makeTongs() {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.8, 4, 8), mat("#94a3b8"));
  stick.position.y = -0.45;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat("#f26b1d"));
  knob.position.y = 0.02;
  const tip = new THREE.SphereGeometry(0.06, 10, 8);
  const tipL = new THREE.Mesh(tip, mat("#94a3b8"));
  const tipR = tipL.clone();
  tipL.position.set(-0.05, -0.9, 0);
  tipR.position.set(0.05, -0.9, 0);
  g.add(stick, knob, tipL, tipR);
  g.position.copy(HAND_R);
  g.rotation.set(-0.5, 0, 0.2); // 앞쪽 모래로 비스듬히
  return g;
}

/** 동그란 봉투: 몸통 + 위쪽 묶은 매듭 */
function makeBag(color: string) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), mat(color));
  body.scale.set(1, 1.15, 0.9);
  body.position.y = -0.3;
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(color));
  knot.position.y = -0.08;
  g.add(body, knot);
  return g;
}

/** 작은 체: 굵은 테두리 + 옅은 바닥, 오른쪽 허리에 */
function makeSieve() {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 20), mat("#2dd4bf"));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.17, 18), new THREE.MeshStandardMaterial({ color: "#ccfbf1", side: THREE.DoubleSide }));
  g.add(rim, floor);
  g.position.set(0.36, 0.4, 0.38);
  g.rotation.y = -0.5;
  return g;
}

/** 동그란 햇빛 모자: 둥근 머리 + 넓은 챙 + 바다색 띠 */
function makeSunHat() {
  const g = new THREE.Group();
  const straw = mat("#f5d58a");
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), straw);
  crown.position.y = 1.95;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.05, 24), straw);
  brim.position.y = 1.95;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 6, 24), mat("#0a7fa6"));
  band.rotation.x = Math.PI / 2;
  band.position.y = 2.0;
  g.add(crown, brim, band);
  return g;
}

/** 물병: 동그란 하늘색 병 + 파란 뚜껑 (왼쪽 허리 앞) */
function makeWater() {
  const g = new THREE.Group();
  const bottle = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.14, 4, 10), mat("#7dd3fc"));
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat("#2563eb"));
  cap.position.y = 0.15;
  g.add(bottle, cap);
  g.position.set(-0.3, 0.4, 0.42);
  return g;
}

/** 낀 준비물만 아바타에 달아 줍니다 (줍깅 기본 소품 대신). */
export function dressGear(avatar: ReturnType<typeof makeAvatar>, worn: string[]) {
  avatar.props.clear();
  const gloved = worn.includes(GLOVES);
  avatar.props.add(makeArm(avatar.bodyColor, HAND_L), makeArm(avatar.bodyColor, HAND_R));
  avatar.props.add(makeHand(HAND_L, gloved), makeHand(HAND_R, gloved));
  if (worn.includes(TONGS)) avatar.props.add(makeTongs());
  if (worn.includes(BAGS)) {
    // 왼손에 봉투 두 개: 재활용(하늘색) · 일반(흰색)
    const recycle = makeBag("#93c5fd");
    const general = makeBag("#f1f5f9");
    recycle.position.copy(HAND_L).add(new THREE.Vector3(-0.06, -0.02, 0.05));
    general.position.copy(HAND_L).add(new THREE.Vector3(0.1, -0.04, -0.15));
    avatar.props.add(recycle, general);
  }
  if (worn.includes(SIEVE)) avatar.props.add(makeSieve());
  if (worn.includes(HAT)) avatar.props.add(makeSunHat(), makeWater());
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
