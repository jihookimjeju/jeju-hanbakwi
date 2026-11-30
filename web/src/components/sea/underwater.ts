// 스노쿨 모드의 제주 바다속: 모래 바닥 · 현무암 · 감태 숲 · 연산호 · 자리돔 떼 · 성게 · 전복 · 소라.
// 생물마다 userData.creature 에 id 를 붙여 두어, 누르면 이름표(lib/haenyeo.ts 의 CREATURES)를 보여 줍니다.
import * as THREE from "three";

export const FLOOR_Y = -9; // 바다 바닥 높이
export const SWIM_Y = -3.5; // 스노쿨러가 떠 있는 높이
export const AREA = { minX: -26, maxX: 26, minZ: -58, maxZ: -12 }; // 헤엄칠 수 있는 범위

const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.8, flatShading: true, ...extra });

// 같은 그림이 매번 나오도록 정해진 순서의 '가짜 난수'를 씁니다(새로고침해도 바다속이 그대로).
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function tag<T extends THREE.Object3D>(obj: T, creature: string) {
  obj.userData.creature = creature;
  return obj;
}

export function makeUnderwater() {
  const rand = seeded(42);
  const group = new THREE.Group();
  const at = (x: number, z: number) => new THREE.Vector3(x, FLOOR_Y, z);
  const randomSpot = () => at(AREA.minX + rand() * (AREA.maxX - AREA.minX), AREA.minZ + rand() * (AREA.maxZ - AREA.minZ));

  // 모래 바닥: 꼭짓점 높이를 조금씩 달리해 울퉁불퉁하게
  const floorGeo = new THREE.PlaneGeometry(90, 70, 45, 35).rotateX(-Math.PI / 2);
  const pos = floorGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, Math.sin(pos.getX(i) * 0.3) * 0.4 + Math.cos(pos.getZ(i) * 0.25) * 0.5);
  floorGeo.computeVertexNormals();
  const floor = new THREE.Mesh(floorGeo, mat("#d9c9a0"));
  floor.position.set(0, FLOOR_Y, -35);
  group.add(floor);

  // 현무암 바위 (생물들이 붙어 사는 곳)
  const rockMat = mat("#2f3138", { roughness: 1 });
  const rocks: THREE.Vector3[] = [];
  for (let i = 0; i < 14; i++) {
    const r = 1 + rand() * 2.2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r), rockMat);
    rock.position.copy(randomSpot()).setY(FLOOR_Y + r * 0.4);
    rock.rotation.set(rand(), rand(), rand());
    rocks.push(rock.position.clone().setY(FLOOR_Y + r * 1.1));
    group.add(rock);
  }

  // 감태 숲: 가늘고 긴 잎이 물결에 흔들립니다
  const kelp: THREE.Mesh[] = [];
  const kelpMats = [mat("#6b7f2a", { side: THREE.DoubleSide }), mat("#4d6b1f", { side: THREE.DoubleSide })];
  for (let i = 0; i < 70; i++) {
    const h = 2 + rand() * 3;
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.45, h, 1, 4).translate(0, h / 2, 0), kelpMats[i % 2]);
    const cluster = i < 40 ? at(-14 + rand() * 9, -26 - rand() * 12) : at(10 + rand() * 10, -46 - rand() * 8);
    leaf.position.copy(cluster);
    leaf.rotation.y = rand() * Math.PI;
    kelp.push(tag(leaf, "seaweed"));
    group.add(leaf);
  }

  // 연산호: 분홍 · 주황 · 보라 작은 가지들을 바위 둘레에 모아 둡니다
  const coralColors = ["#f472b6", "#fb923c", "#c084fc", "#f43f5e"];
  for (let i = 0; i < 26; i++) {
    const base = rocks[i % 5];
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.18 + rand() * 0.2, 0.8 + rand() * 1.2, 6), mat(coralColors[i % 4], { emissive: coralColors[i % 4], emissiveIntensity: 0.15 }));
    c.position.set(base.x + (rand() - 0.5) * 3, base.y - 0.3, base.z + (rand() - 0.5) * 3);
    c.rotation.z = (rand() - 0.5) * 0.8;
    group.add(tag(c, "coral"));
  }

  // 성게(구살): 검은 공에 가시
  for (let i = 0; i < 7; i++) {
    const urchin = new THREE.Group();
    urchin.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mat("#1c1917")));
    for (let k = 0; k < 14; k++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.5, 4), mat("#292524"));
      const dir = new THREE.Vector3(rand() - 0.5, rand() * 0.8, rand() - 0.5).normalize();
      spike.position.copy(dir.clone().multiplyScalar(0.35));
      spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      urchin.add(spike);
    }
    urchin.position.copy(rocks[(i + 3) % rocks.length]);
    urchin.position.x += 0.6;
    group.add(tag(urchin, "urchin"));
  }

  // 전복(점복): 납작한 타원
  for (let i = 0; i < 5; i++) {
    const ab = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), mat("#7c6a4f"));
    ab.scale.set(1, 0.3, 0.7);
    ab.position.copy(rocks[(i + 6) % rocks.length]).add(new THREE.Vector3(-0.5, -0.2, 0.4));
    group.add(tag(ab, "abalone"));
  }

  // 소라(구쟁기): 뿔 달린 원뿔
  for (let i = 0; i < 6; i++) {
    const conch = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 7), mat("#a16207"));
    conch.position.copy(randomSpot()).setY(FLOOR_Y + 0.5);
    conch.rotation.z = Math.PI / 2.5;
    group.add(tag(conch, "conch"));
  }

  // 자리돔 떼: 몸통(원뿔) + 꼬리(작은 원뿔). 큰 원을 그리며 함께 헤엄칩니다
  const fishMat = mat("#3b4a6b", { emissive: "#1e293b", emissiveIntensity: 0.2 });
  const school = new THREE.Group();
  const fishes: { mesh: THREE.Group; angle: number; radius: number; y: number }[] = [];
  for (let i = 0; i < 36; i++) {
    const fish = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 6), fishMat);
    body.rotation.x = Math.PI / 2;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), fishMat);
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.35;
    fish.add(body, tail);
    tag(fish, "jari");
    fishes.push({ mesh: fish, angle: rand() * Math.PI * 2, radius: 4 + rand() * 4, y: -6 + rand() * 2.5 });
    school.add(fish);
  }
  school.position.set(2, 0, -32);
  group.add(school);

  // 물속으로 비치는 햇살 기둥
  const rayMat = new THREE.MeshBasicMaterial({ color: "#bdf3ff", transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false });
  const rays: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 12), rayMat);
    ray.position.set(-20 + i * 6, -3, -20 - (i % 3) * 12);
    ray.rotation.set(0, rand() * Math.PI, 0.2);
    rays.push(ray);
    group.add(ray);
  }

  /** 매 프레임: 감태 흔들기, 물고기 돌리기, 햇살 깜빡이기 */
  function update(t: number) {
    kelp.forEach((leaf, i) => (leaf.rotation.z = Math.sin(t * 1.3 + i) * 0.18));
    for (const f of fishes) {
      const a = f.angle + t * 0.35;
      f.mesh.position.set(Math.cos(a) * f.radius, f.y + Math.sin(t * 2 + f.angle) * 0.2, Math.sin(a) * f.radius);
      f.mesh.rotation.y = -a; // 도는 방향을 바라보게
    }
    rayMat.opacity = 0.06 + Math.sin(t * 0.8) * 0.03;
  }

  return { group, floor, update };
}

/** 누른 물체에서 위로 올라가며 creature 표시를 찾습니다(성게처럼 여러 조각으로 된 것 때문에). */
export function findCreature(obj: THREE.Object3D | null): string | null {
  for (let o = obj; o; o = o.parent) if (o.userData.creature) return o.userData.creature as string;
  return null;
}
