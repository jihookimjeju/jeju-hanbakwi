// 스노쿨 모드의 제주 바다속: 모래 바닥 · 현무암 · 감태 숲 · 연산호 · 자리돔 떼 · 성게 · 전복 · 소라
// · 문어 · 바다거북 · 해파리 · 옥돔.
// 생물마다 userData.creature 에 id 를 붙여 두어, 누르면 이름표(lib/haenyeo.ts 의 CREATURES)를 보여 줍니다.
// 잘 보이게: 처음 들어간 곳 바로 앞에 '바다속 정원'(생물이 모인 바위)을 두고,
// 가까이 헤엄쳐 가면 생물 머리 위에 이름표가 떠오릅니다.
import * as THREE from "three";
import { makeLabel } from "./avatar";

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
  const floor = new THREE.Mesh(floorGeo, mat("#e8dab2"));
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
  const fishMat = mat("#5b6f9a", { emissive: "#334155", emissiveIntensity: 0.35 }); // 물속에서도 잘 보이게 조금 밝게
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

  // ── 바다속 정원: 처음 들어가면 바로 앞(z ≈ -25)에 보이는 생물 모음 ──
  const garden = at(1, -25);
  const reef = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2), rockMat);
  reef.position.copy(garden).setY(FLOOR_Y + 0.9);
  reef.scale.set(1.6, 0.8, 1.2);
  group.add(reef);
  const onReef = (dx: number, dz: number, up = 1.6) => new THREE.Vector3(garden.x + dx, FLOOR_Y + up, garden.z + dz);
  const gardenTags: { obj: THREE.Object3D; name: string }[] = [];

  // 정원 바위의 성게 · 전복 · 소라 (크게, 잘 보이게)
  const bigUrchin = new THREE.Group();
  bigUrchin.add(new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), mat("#3b0764", { emissive: "#3b0764", emissiveIntensity: 0.3 })));
  for (let k = 0; k < 20; k++) {
    const dir = new THREE.Vector3(rand() - 0.5, rand() * 0.9, rand() - 0.5).normalize();
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.7, 4), mat("#1e1b4b"));
    spike.position.copy(dir.clone().multiplyScalar(0.45));
    spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    bigUrchin.add(spike);
  }
  bigUrchin.position.copy(onReef(-1.6, 0.8));
  group.add(tag(bigUrchin, "urchin"));
  gardenTags.push({ obj: bigUrchin, name: "성게" });

  const bigAbalone = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), mat("#8b7355", { emissive: "#4a3b28", emissiveIntensity: 0.3 }));
  bigAbalone.scale.set(1, 0.32, 0.72);
  bigAbalone.position.copy(onReef(1.4, 1, 1.75));
  group.add(tag(bigAbalone, "abalone"));
  gardenTags.push({ obj: bigAbalone, name: "전복" });

  const bigConch = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.85, 7), mat("#b45309", { emissive: "#78350f", emissiveIntensity: 0.3 }));
  bigConch.rotation.z = Math.PI / 2.5;
  bigConch.position.copy(onReef(2.8, -0.6, 0.5));
  group.add(tag(bigConch, "conch"));
  gardenTags.push({ obj: bigConch, name: "소라" });

  // 문어: 둥근 머리 + 다리 여덟. 몸 색이 천천히 바뀌어요(위장)
  const octoMat = mat("#c2410c", { emissive: "#7c2d12", emissiveIntensity: 0.35 });
  const octopus = new THREE.Group();
  const octoHead = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), octoMat);
  octoHead.scale.y = 1.25;
  octoHead.position.y = 0.6;
  octopus.add(octoHead);
  const arms: THREE.Mesh[] = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.11, 1.2, 5).translate(0, -0.6, 0), octoMat);
    arm.position.set(Math.cos(a) * 0.3, 0.25, Math.sin(a) * 0.3);
    arm.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2);
    arms.push(arm);
    octopus.add(arm);
  }
  octopus.position.copy(onReef(-3.4, -1.2, 0.3));
  group.add(tag(octopus, "octopus"));
  gardenTags.push({ obj: octopus, name: "문어" });

  // 옥돔: 바닥 가까이 천천히 오가는 분홍 물고기 셋
  const okdomMat = mat("#fb7185", { emissive: "#be123c", emissiveIntensity: 0.25 });
  const okdoms = [0, 1, 2].map((k) => {
    const f = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), okdomMat);
    body.scale.set(0.55, 0.7, 1.4);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 4), okdomMat);
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.7;
    f.add(body, tail);
    f.userData.phase = k * 2.1;
    group.add(tag(f, "okdom"));
    return f;
  });
  gardenTags.push({ obj: okdoms[0], name: "옥돔" });

  // 바다거북: 등껍데기 + 머리 + 지느러미 넷. 정원 둘레를 크게 돌아요
  const shellMat = mat("#4d7c0f", { emissive: "#365314", emissiveIntensity: 0.3 });
  const skinMat = mat("#a3a36b");
  const turtle = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 10), shellMat);
  shell.scale.set(1, 0.38, 1.25);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), skinMat);
  head.position.set(0, 0.05, 1.25);
  turtle.add(shell, head);
  const flippers = [[-1, 0.5], [1, 0.5], [-0.8, -0.8], [0.8, -0.8]].map(([sx, sz]) => {
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.38), skinMat);
    fl.position.set(sx * 0.95, -0.05, sz);
    turtle.add(fl);
    return fl;
  });
  group.add(tag(turtle, "turtle"));
  gardenTags.push({ obj: turtle, name: "바다거북" });

  // 해파리: 반투명 우산 + 늘어진 촉수. 위아래로 둥실둥실
  const jellyMat = new THREE.MeshStandardMaterial({ color: "#f0abfc", emissive: "#e879f9", emissiveIntensity: 0.5, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  const jellies = [[5, -21], [7.5, -27], [-7, -20]].map(([x, z], k) => {
    const j = new THREE.Group();
    j.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), jellyMat));
    for (let n = 0; n < 6; n++) {
      const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.3), jellyMat);
      const a = (n / 6) * Math.PI * 2;
      tent.position.set(Math.cos(a) * 0.3, -0.65, Math.sin(a) * 0.3);
      j.add(tent);
    }
    j.position.set(x, -4.5, z);
    j.userData.phase = k * 1.7;
    group.add(tag(j, "jellyfish"));
    return j;
  });
  gardenTags.push({ obj: jellies[0], name: "해파리" });

  // 연산호 · 감태 숲 · 자리돔 떼에도 이름표
  const coralNear = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 6), mat("#f472b6", { emissive: "#f472b6", emissiveIntensity: 0.3 }));
  coralNear.position.copy(onReef(0.2, -1.4, 2.2));
  group.add(tag(coralNear, "coral"));
  gardenTags.push({ obj: coralNear, name: "연산호" });
  gardenTags.push({ obj: kelp[0], name: "감태 숲" });
  gardenTags.push({ obj: fishes[0].mesh, name: "자리돔 떼" });

  // 이름표 스프라이트: 생물 위에 붙어 다니고, 가까이 갔을 때만 보입니다
  const labels = gardenTags.map(({ obj, name }) => {
    const label = makeLabel(name, "#0a7fa6");
    label.scale.set(2.6, 0.65, 1);
    label.visible = false;
    label.raycast = () => {}; // 이름표가 생물을 가려 누르기를 막지 않게
    group.add(label);
    return { obj, label };
  });
  const tmp = new THREE.Vector3();

  /** 매 프레임: 감태 흔들기, 물고기 돌리기, 햇살 깜빡이기, 생물 움직이기, 이름표 */
  function update(t: number, me?: THREE.Vector3) {
    // 거북: 정원 둘레를 크게 돌며 지느러미를 저어요
    const ta = t * 0.18;
    turtle.position.set(garden.x + Math.cos(ta) * 7, -5.6 + Math.sin(t * 0.7) * 0.4, garden.z + Math.sin(ta) * 5);
    turtle.rotation.y = -ta + Math.PI;
    flippers.forEach((fl, i) => (fl.rotation.z = Math.sin(t * 2 + (i % 2) * Math.PI) * 0.45));
    // 문어 다리 꼼지락 + 색 바꾸기
    arms.forEach((arm, i) => (arm.rotation.y = Math.sin(t * 1.5 + i) * 0.25));
    octoMat.color.setHSL(0.05 + Math.sin(t * 0.3) * 0.04, 0.7, 0.42 + Math.sin(t * 0.5) * 0.08);
    // 옥돔: 바닥 가까이 왔다 갔다
    okdoms.forEach((f) => {
      const p = t * 0.4 + f.userData.phase;
      f.position.set(garden.x + Math.sin(p) * 4, FLOOR_Y + 0.8, garden.z + 3 + Math.cos(p * 0.7) * 1.5);
      f.rotation.y = Math.cos(p) > 0 ? Math.PI / 2 : -Math.PI / 2;
    });
    // 해파리: 오므렸다 폈다 하며 둥실
    jellies.forEach((j) => {
      const p = t * 1.2 + j.userData.phase;
      j.position.y = -4.5 + Math.sin(p * 0.5) * 0.8;
      j.scale.set(1 + Math.sin(p) * 0.12, 1 - Math.sin(p) * 0.1, 1 + Math.sin(p) * 0.12);
    });
    for (const { obj, label } of labels) {
      obj.getWorldPosition(tmp);
      label.position.set(tmp.x, tmp.y + 1.6, tmp.z);
      label.visible = !me || tmp.distanceTo(me) < 12;
    }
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
