// 비치코밍 발견물을 3D 로: 바다유리 · 조개껍데기 · 빈 소라 껍데기 · 현무암 몽돌 · 유목 · 빈 성게 껍데기.
// 줍깅하다 이벤트로 모래 위에 나타나고, 반짝이(✨)가 돌며 "여기 뭔가 있어요" 하고 알려 줍니다.
// userData.find 에 id 를 붙여 두어, 누르면 어떤 발견인지 알 수 있어요.
import * as THREE from "three";

const smooth = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.45, ...extra });

/** 바다유리: 둥글게 닳은 반투명 초록 조각 두세 개 */
function seaGlass() {
  const g = new THREE.Group();
  const colors = ["#86efac", "#a5f3fc", "#bbf7d0"];
  colors.forEach((c, i) => {
    const piece = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 18, 12),
      new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, transmission: 0.5, thickness: 0.3, transparent: true, opacity: 0.85, emissive: c, emissiveIntensity: 0.15 }),
    );
    piece.scale.set(1.2 - i * 0.2, 0.45, 0.9);
    piece.position.set(i * 0.32 - 0.3, 0.1, (i % 2) * 0.2);
    piece.rotation.y = i;
    g.add(piece);
  });
  return g;
}

/** 조개껍데기: 부채꼴 판 + 결을 따라 솟은 줄무늬 */
function shell() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24, 0, Math.PI), smooth("#fde2e4", { side: THREE.DoubleSide }));
  base.rotation.x = -Math.PI / 2 + 0.25;
  base.position.y = 0.08;
  g.add(base);
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * Math.PI;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.44, 6), smooth("#f9a8d4"));
    rib.position.set(Math.cos(a) * 0.22, 0.12, -Math.sin(a) * 0.22);
    rib.rotation.z = Math.PI / 2;
    rib.rotation.y = a;
    g.add(rib);
  }
  const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), smooth("#f9a8d4"));
  hinge.position.y = 0.08;
  g.add(hinge);
  return g;
}

/** 빈 소라 껍데기: 아래가 넓고 위로 갈수록 좁아지는 고리 + 뿔 */
function conchShell() {
  const g = new THREE.Group();
  const mat = smooth("#d6a35c");
  for (let i = 0; i < 4; i++) {
    const r = 0.3 - i * 0.065;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09 - i * 0.015, 10, 20), mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.12 + i * 0.13;
    g.add(ring);
    // 소라의 뿔
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + i;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 5), smooth("#b7791f"));
      spike.position.set(Math.cos(a) * (r + 0.07), ring.position.y, Math.sin(a) * (r + 0.07));
      spike.rotation.z = -Math.cos(a) * 1.2;
      spike.rotation.x = Math.sin(a) * 1.2;
      g.add(spike);
    }
  }
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 10), mat);
  tip.position.y = 0.68;
  // 입구(속이 빈 곳)
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), smooth("#fff1e6", { side: THREE.DoubleSide }));
  mouth.position.set(0, 0.2, 0.31);
  g.add(tip, mouth);
  g.rotation.z = 1.2; // 옆으로 누운 모습
  g.position.y = 0.2;
  const wrap = new THREE.Group();
  wrap.add(g);
  return wrap;
}

/** 현무암 몽돌: 파도에 닳아 매끈한 검은 타원 돌 */
function pebble() {
  const g = new THREE.Group();
  const stone = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), smooth("#3f3f46", { roughness: 0.3, metalness: 0.05 }));
  stone.scale.set(1.3, 0.55, 1);
  stone.position.y = 0.16;
  const small = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 14), smooth("#52525b", { roughness: 0.3 }));
  small.scale.set(1.2, 0.6, 1);
  small.position.set(0.45, 0.1, 0.15);
  g.add(stone, small);
  return g;
}

/** 유목: 하얗게 바랜 굽은 나무 + 작은 가지 */
function driftwood() {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.8, 0.1, 0),
    new THREE.Vector3(-0.3, 0.16, 0.15),
    new THREE.Vector3(0.2, 0.12, -0.05),
    new THREE.Vector3(0.8, 0.08, 0.1),
  ]);
  const wood = smooth("#d6cfc4", { roughness: 0.9 });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.09, 8), wood));
  const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.45, 6), wood);
  twig.position.set(0.1, 0.25, 0);
  twig.rotation.z = -0.8;
  g.add(twig);
  return g;
}

/** 빈 성게 껍데기: 납작한 보라 공 + 줄줄이 찍힌 점무늬 */
function urchinShell() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), smooth("#c4b5fd", { roughness: 0.5 }));
  body.scale.set(1, 0.6, 1);
  body.position.y = 0.17;
  g.add(body);
  const dotMat = smooth("#7c3aed");
  for (let row = 0; row < 5; row++) {
    const a = (row / 5) * Math.PI * 2;
    for (let k = 1; k <= 3; k++) {
      const phi = (k / 4) * (Math.PI / 2);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), dotMat);
      dot.position.set(Math.cos(a) * Math.sin(phi) * 0.3, 0.17 + Math.cos(phi) * 0.18, Math.sin(a) * Math.sin(phi) * 0.3);
      g.add(dot);
    }
  }
  return g;
}

const MAKERS: Record<string, () => THREE.Group> = {
  seaglass: seaGlass,
  shell,
  conchshell: conchShell,
  pebble,
  driftwood,
  urchinshell: urchinShell,
};

/** 발견물 하나. 아바타 옆에서 실제처럼 작게(0.7배) 보이게 하고, 찾기는 반짝이로 돕습니다 */
export function makeFindModel(id: string) {
  const model = (MAKERS[id] ?? pebble)();
  model.scale.setScalar(0.7);
  // 작아도 누르기 쉽게: 보이지 않는 조금 큰 공을 '누르는 자리'로 덧댐
  const hitArea = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hitArea.position.y = 0.3;
  model.add(hitArea);
  model.userData.find = id;
  return model;
}

/** 반짝이: 십자 모양 빛 조각이 커졌다 작아지며 돕니다 */
export function makeSparkle() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: "#fff7c2", transparent: true, opacity: 0.95, depthWrite: false });
  for (let i = 0; i < 2; i++) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.9), mat);
    ray.rotation.z = (i * Math.PI) / 2;
    g.add(ray);
  }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat);
  g.add(glow);
  g.raycast = () => {}; // 반짝이가 누르기를 가리지 않게
  g.children.forEach((c) => (c.raycast = () => {}));
  return {
    group: g,
    update(t: number, camera: THREE.Camera) {
      g.quaternion.copy(camera.quaternion); // 늘 카메라를 보게
      g.rotateZ(t * 2);
      g.scale.setScalar(0.5 + Math.abs(Math.sin(t * 4)) * 0.5); // 작아진 발견물에 맞춰 반짝이도 작게
    },
  };
}

/** 누른 물체에서 위로 올라가며 발견물 id 를 찾습니다 */
export function findIdOf(obj: THREE.Object3D | null): string | null {
  for (let o = obj; o; o = o.parent) if (o.userData.find) return o.userData.find as string;
  return null;
}
