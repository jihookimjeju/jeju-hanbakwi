// 물보라: 서핑보드 꼬리 · 요트 뱃머리 · 부서지는 파도에서 튀는 하얀 물방울.
// 물방울을 매번 새로 만들지 않고, 미리 만든 공 몇십 개를 돌려 씁니다(메모리 · 속도).
import * as THREE from "three";

export function makeSpray(count = 70) {
  const group = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.09, 6, 4);
  const drops = Array.from({ length: count }, () => {
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9 }));
    mesh.visible = false;
    group.add(mesh);
    return { mesh, life: 0, vel: new THREE.Vector3() };
  });
  let cursor = 0;

  /** at 위치에서 n 개를 뿌립니다. dir 은 대략 튀는 방향 */
  function burst(at: THREE.Vector3, n: number, dir = new THREE.Vector3(0, 1, 0), power = 3) {
    for (let i = 0; i < n; i++) {
      const d = drops[cursor];
      cursor = (cursor + 1) % drops.length;
      d.life = 0.6 + Math.random() * 0.5;
      d.mesh.position.copy(at);
      d.vel.set(dir.x + (Math.random() - 0.5) * 1.6, dir.y + Math.random(), dir.z + (Math.random() - 0.5) * 1.6).multiplyScalar(power);
      d.mesh.visible = true;
    }
  }

  function update(dt: number) {
    for (const d of drops) {
      if (d.life <= 0) continue;
      d.life -= dt;
      d.vel.y -= 9 * dt; // 중력
      d.mesh.position.addScaledVector(d.vel, dt);
      const k = Math.max(d.life, 0);
      d.mesh.scale.setScalar(0.5 + k);
      (d.mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k * 1.5);
      if (d.life <= 0) d.mesh.visible = false;
    }
  }

  return { group, burst, update };
}
