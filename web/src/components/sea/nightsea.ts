// 바당마당에 더하는 제주 바다 풍경: 밤 수평선의 한치배 불빛 · 달 · 별, 그리고 뛰어오르는 남방큰돌고래.
// 화면 상태와 상관없는 그림 도구만 모았습니다. (보이기 · 숨기기는 SeaScene 이 정합니다)
import * as THREE from "three";

/** 빛 번짐(glow)을 그린 동그란 스프라이트 그림 한 장을 만들어 모든 불빛이 같이 씁니다. */
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(240,255,220,1)");
  g.addColorStop(0.3, "rgba(210,255,180,0.6)");
  g.addColorStop(1, "rgba(200,255,170,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/** 수평선의 한치잡이 배들: 작은 배 + 줄지어 매단 집어등 + 바다에 비친 빛 기둥 */
export function makeSquidBoats() {
  const group = new THREE.Group();
  const glow = new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true });
  const hullMat = new THREE.MeshBasicMaterial({ color: "#1e293b", fog: false });
  const lampMat = new THREE.MeshBasicMaterial({ color: "#f0ffd8", fog: false });
  const streakMat = new THREE.MeshBasicMaterial({ color: "#d9ffc0", transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const lamps: THREE.Sprite[] = [];
  const spots = [-58, -40, -24, -6, 12, 30, 47, 64];
  spots.forEach((x, i) => {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.6, 1), hullMat);
    boat.add(hull);
    // 배 위에 줄줄이 매단 집어등
    for (let k = 0; k < 5; k++) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), lampMat);
      lamp.position.set(-1.2 + k * 0.6, 1.2, 0);
      const halo = new THREE.Sprite(glow);
      halo.scale.setScalar(2.2);
      halo.position.copy(lamp.position);
      boat.add(lamp, halo);
      lamps.push(halo);
    }
    // 바다에 길게 비친 불빛
    const streak = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 9).rotateX(-Math.PI / 2), streakMat);
    streak.position.set(0, 0.05, 4.5);
    boat.add(streak);
    boat.position.set(x, 0.2, -78 - (i % 3) * 4);
    group.add(boat);
  });

  // 달과 별
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 16), new THREE.MeshBasicMaterial({ color: "#fdf6d8", fog: false }));
  moon.position.set(-30, 26, -85);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: "#fffbe6", blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.6 }));
  moonGlow.scale.setScalar(14);
  moonGlow.position.copy(moon.position);
  const starPos: number[] = [];
  for (let i = 0; i < 260; i++) {
    const a = Math.PI * (0.15 + Math.random() * 0.7); // 바다 쪽 하늘 반원
    const h = 8 + Math.random() * 45;
    starPos.push(Math.cos(a) * 110, h, -Math.sin(a) * 110);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.5, fog: false, transparent: true, opacity: 0.85 }));
  group.add(moon, moonGlow, stars);

  /** 매 프레임: 배가 물결에 살짝 흔들리고 집어등이 반짝입니다 */
  function update(t: number) {
    group.children.forEach((b, i) => {
      if (b.type !== "Group") return;
      b.position.y = 0.2 + Math.sin(t * 1.3 + i) * 0.12;
      b.rotation.z = Math.sin(t * 0.9 + i) * 0.04;
    });
    lamps.forEach((l, i) => l.scale.setScalar(2.1 + Math.sin(t * 3 + i * 1.7) * 0.25));
  }

  return { group, update };
}

/** 남방큰돌고래 무리: 가끔 물 위로 둥글게 뛰어올랐다 들어갑니다. 누르면 이름표(userData.creature)를 보여 줍니다. */
export function makeDolphins() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#7b8794", roughness: 0.45 });
  const belly = new THREE.MeshStandardMaterial({ color: "#d6dde4", roughness: 0.5 });
  const pod = [0, 1, 2].map((i) => {
    const d = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 2.2, 6, 12), skin);
    body.rotation.z = Math.PI / 2;
    const under = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.6, 4, 10), belly);
    under.rotation.z = Math.PI / 2;
    under.position.y = -0.18;
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 4), skin);
    fin.position.set(-0.1, 0.55, 0);
    fin.rotation.z = -0.4;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.9), skin);
    tail.position.set(-1.65, 0, 0);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 8), skin);
    snout.rotation.z = -Math.PI / 2;
    snout.position.set(1.7, -0.05, 0);
    d.add(body, under, fin, tail, snout);
    d.userData.creature = "dolphin";
    d.userData.offset = i * 0.7; // 한 마리씩 조금 늦게 뛰기
    d.scale.setScalar(1.25);
    group.add(d);
    return d;
  });
  group.position.set(6, 0, -18); // 잘 보이도록 너무 멀지 않게

  const JUMP = 1.6; // 한 번 뛰는 시간
  const EVERY = 7; // 이만큼마다 한 번
  /** 매 프레임: 무리가 천천히 헤엄쳐 지나가며 차례로 뛰어오릅니다 */
  function update(t: number) {
    group.position.x = 6 + Math.sin(t * 0.05) * 8;
    pod.forEach((d, i) => {
      const local = ((t - d.userData.offset) % EVERY + EVERY) % EVERY;
      const x = i * 2.6;
      if (local < JUMP) {
        const k = local / JUMP;
        d.position.set(x + k * 4, -0.6 + Math.sin(k * Math.PI) * 3, i * 1.4);
        d.rotation.z = Math.cos(k * Math.PI) * 0.9; // 오를 땐 머리 위로, 내려올 땐 머리 아래로
        d.visible = true;
      } else {
        d.position.set(x, -1.5, i * 1.4);
        d.visible = false; // 물속에 있을 때는 숨김
      }
    });
  }

  return { group, update };
}
