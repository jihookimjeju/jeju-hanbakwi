// 해녀의 물건과 자리를 3D 로: 테왁(+ 망사리)과 불턱.
// 둘 다 userData.creature 에 id 를 붙여, 누르면 이름표(lib/haenyeo.ts 의 HAENYEO_THINGS)를 보여 줍니다.
import * as THREE from "three";

const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });

/**
 * 테왁: 주황 공 + 흰 띠 + 아래 매단 그물 자루(망사리, 속에 소라 · 전복이 비쳐 보임).
 * 크기 1 기준 지름 약 1m. 물 위에 띄우면 망사리는 물 아래로 늘어집니다.
 */
export function makeTewak(size = 1) {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), mat("#f97316", { roughness: 0.5 }));
  ball.scale.y = 0.8;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 24), mat("#fff7ed"));
  band.rotation.x = Math.PI / 2;
  // 망사리: 그물처럼 보이게 선(wireframe)으로 그린 거꾸로 된 원뿔
  const net = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.9, 10, 3, true),
    new THREE.MeshBasicMaterial({ color: "#14532d", wireframe: true }),
  );
  net.rotation.x = Math.PI;
  net.position.y = -0.75;
  const catchMat = mat("#a16207");
  const catches = [0, 1, 2].map((i) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 6), catchMat);
    c.position.set(Math.cos(i * 2.1) * 0.12, -0.95 + i * 0.08, Math.sin(i * 2.1) * 0.12);
    return c;
  });
  g.add(ball, band, net, ...catches);
  g.scale.setScalar(size);
  g.userData.creature = "tewak";
  return g;
}

/**
 * 불턱: 현무암 돌을 둥글게 쌓은 낮은 담(들어가는 틈 하나) + 가운데 모닥불.
 * 반환하는 update(t) 로 불꽃이 일렁입니다.
 */
export function makeBulteok() {
  const g = new THREE.Group();
  const stoneMat = mat("#3a3a40", { roughness: 1, flatShading: true });
  const R = 2.2;
  const gap = 0.9; // 들어가는 틈(라디안 폭)
  for (let layer = 0; layer < 3; layer++) {
    const count = 16;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + layer * 0.2;
      // 해변(카메라) 쪽을 향한 틈은 비워 둡니다
      const toGap = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)));
      if (toGap < gap / 2) continue;
      const s = 0.32 + ((i * 7 + layer * 3) % 5) * 0.04;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(s), stoneMat);
      stone.position.set(Math.cos(a) * R, s * 0.8 + layer * 0.48, Math.sin(a) * R);
      stone.rotation.set(i, layer, i * 0.5);
      g.add(stone);
    }
  }
  // 바닥의 넓적한 돌(앉던 자리)
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.1, 16), mat("#57534e", { roughness: 1 }));
  seat.position.y = 0.05;
  // 모닥불: 장작 두 개 + 주황 · 노랑 불꽃(스스로 빛나게 emissive)
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.8, 6), mat("#78350f"));
  log.rotation.z = Math.PI / 2;
  log.position.y = 0.15;
  const log2 = log.clone();
  log2.rotation.y = Math.PI / 2;
  const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 8), mat("#f97316", { emissive: "#f97316", emissiveIntensity: 1.2, transparent: true, opacity: 0.85 }));
  flameOuter.position.y = 0.55;
  const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 8), mat("#fde047", { emissive: "#fde047", emissiveIntensity: 1.5 }));
  flameInner.position.y = 0.45;
  const glow = new THREE.PointLight("#fb923c", 2.5, 7);
  glow.position.y = 0.9;
  g.add(seat, log, log2, flameOuter, flameInner, glow);
  g.traverse((o) => (o.userData.creature = "bulteok"));

  function update(t: number) {
    const f = 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 13.7) * 0.08;
    flameOuter.scale.set(1, f, 1);
    flameInner.scale.set(1, 2 - f, 1);
    glow.intensity = 2.2 + Math.sin(t * 11) * 0.5;
  }

  return { group: g, update };
}
