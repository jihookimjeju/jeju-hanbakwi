// 바다마다 다른 물속 지형과 새로 만나는 생물(용치놀래기 · 파랑돔 · 불가사리 · 해삼).
// underwater.ts 가 너무 길어지지 않게 따로 뺐어요. 지형 모양은 lib/snorkel-map.ts 의 landmark · bottom 을 따릅니다.
import * as THREE from "three";
import type { SnorkelMap } from "@/lib/snorkel-map";

const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.8, flatShading: true, ...extra });

interface Ctx {
  group: THREE.Group;
  map: SnorkelMap;
  FLOOR_Y: number;
  rand: () => number;
  at: (x: number, z: number) => THREE.Vector3;
  put: <T extends THREE.Object3D>(obj: T, id: string) => T;
  rockMat: THREE.Material;
  garden: THREE.Vector3;
  gardenTags: { obj: THREE.Object3D; name: string }[];
}

/** 물고기 한 마리: 몸통(납작한 공) + 꼬리. 색 둘(몸 · 배)로 종류를 알아보게 합니다 */
function makeFish(body: string, belly: string, size: number) {
  const f = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(size, 10, 8), mat(body, { emissive: body, emissiveIntensity: 0.3 }));
  b.scale.set(0.5, 0.65, 1.4);
  const under = new THREE.Mesh(new THREE.SphereGeometry(size * 0.8, 8, 6), mat(belly, { emissive: belly, emissiveIntensity: 0.3 }));
  under.scale.set(0.42, 0.4, 1.1);
  under.position.y = -size * 0.25;
  const tail = new THREE.Mesh(new THREE.ConeGeometry(size * 0.6, size, 4), mat(body));
  tail.rotation.x = -Math.PI / 2;
  tail.position.z = -size * 1.7;
  f.add(b, under, tail);
  return f;
}

export function addLandmarkAndLife({ group, map, FLOOR_Y, rand, at, put, rockMat, garden, gardenTags }: Ctx) {
  const movers: ((t: number) => void)[] = [];

  // ── 지형 ──
  if (map.landmark === "주상절리 기둥") {
    // 육각 돌기둥 무리: 왼쪽 앞에 높낮이가 다르게 모아 세웁니다
    for (let i = 0; i < 16; i++) {
      const h = 3 + rand() * 5;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, h, 6), rockMat);
      col.position.set(-13 + (i % 4) * 1.6 + (Math.floor(i / 4) % 2) * 0.8, FLOOR_Y + h / 2, -24 - Math.floor(i / 4) * 1.4);
      group.add(col);
    }
  }
  if (map.landmark === "용암 너럭바위") {
    // 넓고 납작한 용암 바위: 바닥 곳곳을 덮어요
    for (let i = 0; i < 7; i++) {
      const slab = new THREE.Mesh(new THREE.CylinderGeometry(3 + rand() * 2.5, 3.6 + rand() * 2.5, 0.7, 7), rockMat);
      slab.position.copy(at(-20 + i * 6.5 + rand() * 2, -20 - rand() * 30)).setY(FLOOR_Y + 0.3);
      slab.rotation.y = rand() * Math.PI;
      group.add(slab);
    }
  }
  if (map.landmark === "현무암 골짜기") {
    // 바위가 두 줄로 쌓인 골짜기: 그 사이 모래길을 따라 헤엄쳐요
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const r = 1.4 + rand() * 1.4;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r), rockMat);
        rock.position.set(garden.x + side * (6 + rand() * 1.5), FLOOR_Y + r * 0.6, -30 - i * 3);
        rock.scale.y = 1.4;
        rock.rotation.set(rand(), rand(), rand());
        group.add(rock);
      }
    }
  }
  if (map.landmark === "민물 물길") {
    // 바다로 흘러드는 차가운 민물: 바닥 위에 얇게 일렁이는 밝은 띠
    const freshMat = new THREE.MeshBasicMaterial({ color: "#d9fff4", transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
    const band = new THREE.Mesh(new THREE.PlaneGeometry(6, 60, 1, 20).rotateX(-Math.PI / 2), freshMat);
    band.position.set(-9, FLOOR_Y + 1.2, -35);
    band.rotation.y = 0.35;
    band.raycast = () => {}; // 물길 띠가 누르기를 가로막지 않게
    group.add(band);
    movers.push((t) => (freshMat.opacity = 0.16 + Math.sin(t * 1.4) * 0.08));
  }
  if (map.bottom === "검은 자갈") {
    // 둥글게 닳은 검은 자갈
    const pebbleMat = mat("#2a2b2d");
    for (let i = 0; i < 90; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.2 + rand() * 0.35, 6, 5), pebbleMat);
      p.scale.y = 0.55;
      p.position.copy(at(-24 + rand() * 48, -14 - rand() * 42)).setY(FLOOR_Y + 0.2);
      group.add(p);
    }
  }

  // ── 생물 ──
  const near = (dx: number, dz: number, up: number) => new THREE.Vector3(garden.x + dx, FLOOR_Y + up, garden.z + dz);

  // 용치놀래기: 알록달록 길쭉한 물고기 넷이 정원 앞을 줄지어 오가요
  const wrasses = [0, 1, 2, 3].map((k) => {
    const f = makeFish(k % 2 ? "#22c55e" : "#f59e0b", "#60a5fa", 0.3);
    f.scale.z = 1.3;
    f.userData.phase = k * 0.6;
    return put(f, "wrasse");
  });
  if (group.children.includes(wrasses[0])) {
    gardenTags.push({ obj: wrasses[0], name: "용치놀래기" });
    movers.push((t) =>
      wrasses.forEach((f) => {
        const p = t * 0.5 + f.userData.phase;
        f.position.set(garden.x - 4 + Math.sin(p) * 5, FLOOR_Y + 1.4 + f.userData.phase * 0.3, garden.z + 1.5 + f.userData.phase);
        f.rotation.y = Math.cos(p) > 0 ? Math.PI / 2 : -Math.PI / 2;
      }),
    );
  }

  // 파랑돔: 파란 몸 · 노란 배의 작은 물고기들이 바위 둘레를 맴돌아요
  const damsels = Array.from({ length: 10 }, (_, k) => {
    const f = makeFish("#2563eb", "#facc15", 0.18);
    f.userData.phase = (k / 10) * Math.PI * 2;
    return put(f, "bluedamsel");
  });
  if (group.children.includes(damsels[0])) {
    gardenTags.push({ obj: damsels[0], name: "파랑돔" });
    movers.push((t) =>
      damsels.forEach((f, k) => {
        const a = f.userData.phase + t * 0.6;
        f.position.set(garden.x + Math.cos(a) * 3.4, FLOOR_Y + 2.6 + (k % 3) * 0.4, garden.z + Math.sin(a) * 2.6);
        f.rotation.y = -a;
      }),
    );
  }

  // 불가사리: 바닥의 다섯 팔 별
  const starMat = mat("#f97316", { emissive: "#c2410c", emissiveIntensity: 0.35 });
  [[2.6, 2.2], [-2.4, 2.8], [6, -3], [-8, -6], [4, 6]].forEach(([dx, dz], k) => {
    const star = new THREE.Group();
    for (let n = 0; n < 5; n++) {
      const arm = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 5), starMat);
      const a = (n / 5) * Math.PI * 2;
      arm.rotation.set(Math.PI / 2, 0, -a);
      arm.position.set(Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32);
      star.add(arm);
    }
    star.scale.y = 0.4;
    star.position.copy(near(dx, dz, 0.25));
    star.rotation.y = k;
    put(star, "starfish");
    if (k === 0 && group.children.includes(star)) gardenTags.push({ obj: star, name: "불가사리" });
  });

  // 해삼: 모래 위의 울퉁불퉁한 통 모양
  const cucMat = mat("#57534e", { emissive: "#292524", emissiveIntensity: 0.3 });
  [[-1.5, 3.5], [5, 1.5], [-6, 4]].forEach(([dx, dz], k) => {
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.9, 4, 8), cucMat);
    c.rotation.set(Math.PI / 2, 0, k);
    c.position.copy(near(dx, dz, 0.25));
    put(c, "seacucumber");
    if (k === 0 && group.children.includes(c)) gardenTags.push({ obj: c, name: "해삼" });
  });

  return { update: (t: number) => movers.forEach((m) => m(t)) };
}
