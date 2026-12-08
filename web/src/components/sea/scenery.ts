// 해변마다 다른 풍경 요소(섬 · 오름 · 등대 · 포구 · 절벽 …)를 단순한 도형으로 만듭니다.
// 어떤 해변에 무엇을 둘지는 lib/beach-look.ts 의 features 목록이 정합니다.
// 놀이 공간(가운데 x -8 ~ 8)은 비워 두고, 양옆이나 먼바다에 둡니다.
import * as THREE from "three";
import { sceneId, type Feature } from "@/lib/beach-look";

const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...extra });

// 같은 해변은 늘 같은 모양이 나오도록 정해진 순서의 '가짜 난수'
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 언덕(오름 · 섬): 아래가 잘린 공을 납작하게 */
function hill(radius: number, height: number, color: string) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(color));
  m.scale.set(radius, height, radius);
  return m;
}

function lighthouse(color: string, height = 5) {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, height, 12), mat(color, { flatShading: false }));
  tower.position.y = height / 2;
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.6, 12), mat("#fde68a", { emissive: "#fde68a", emissiveIntensity: 0.6 }));
  lamp.position.y = height + 0.3;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.6, 12), mat("#334155"));
  cap.position.y = height + 0.9;
  g.add(tower, lamp, cap);
  return g;
}

/**
 * 제주 포구의 작은 고깃배 (트윈쉽스 예시 이미지 '포구'를 참고):
 * 초록 아랫배 + 흰 윗배, 뾰족한 뱃머리, 창문 달린 흰 조타실, 안테나, 옆구리에 매단 폐타이어(충격 막이), 그물 바구니.
 */
function boat(trim: string) {
  const g = new THREE.Group();
  // 깜빡임(z-fighting) 방지: 서로 겹친 면이 같은 자리에 놓이지 않게 아랫배는 조금 짧게, 뱃머리는 몸통 안쪽에서 시작해요.
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 3.1), mat(trim));
  lower.position.y = -0.05;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 3.2), mat("#f1ede4"));
  upper.position.y = 0.32;
  // 뱃머리: 앞(+z)쪽으로 좁아지는 삼각기둥. rotation.x = +90° 라야 뾰족한 끝이 앞을 봐요.
  const bowShape = new THREE.Shape([new THREE.Vector2(-0.78, 0), new THREE.Vector2(0.78, 0), new THREE.Vector2(0, 1.1)]);
  const bow = new THREE.Mesh(new THREE.ExtrudeGeometry(bowShape, { depth: 0.7, bevelEnabled: false }), mat("#ebe6da"));
  bow.rotation.x = Math.PI / 2;
  bow.position.set(0, 0.5, 1.55);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.85, 1.0), mat("#f5f1e8"));
  cabin.position.set(0, 0.95, -0.5);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.1), mat("#9fd3c7"));
  roof.position.set(0, 1.42, -0.5);
  const glass = mat("#334155", { roughness: 0.3 });
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.02), glass);
  front.position.set(0, 1.1, 0.01);
  const side = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.35, 0.7), glass);
  side.position.set(0.51, 1.1, -0.5);
  const side2 = side.clone();
  side2.position.x = -0.51;
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2), mat("#94a3b8"));
  antenna.position.set(0.1, 2.0, -0.6);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), mat("#94a3b8"));
  bar.position.set(0.1, 2.2, -0.6);
  const tireMat = mat("#1f2937", { roughness: 1 });
  const tires = [-0.6, 0.4].map((z) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 12), tireMat);
    t.rotation.y = Math.PI / 2;
    t.position.set(0.84, 0.2, z);
    return t;
  });
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.25, 10), new THREE.MeshBasicMaterial({ color: "#3f6212", wireframe: true }));
  basket.position.set(-0.2, 0.65, 0.8);
  g.add(lower, upper, bow, cabin, roof, front, side, side2, antenna, bar, ...tires, basket);
  return g;
}

/** 방파제를 지키는 테트라포드(삼발이): 가운데서 네 방향으로 뻗은 다리 */
function tetrapod(m: THREE.Material) {
  const g = new THREE.Group();
  const dirs = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.94, -0.33, 0), new THREE.Vector3(-0.47, -0.33, 0.82), new THREE.Vector3(-0.47, -0.33, -0.82)];
  for (const d of dirs) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.9, 6), m);
    leg.position.copy(d.clone().multiplyScalar(0.4));
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    g.add(leg);
  }
  return g;
}

/** 배를 묶어 두는 쇠말뚝(볼라드) */
function bollard() {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.5, 12), mat("#78716c", { flatShading: false }));
  post.position.y = 0.25;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 12), mat("#57534e"));
  cap.position.y = 0.52;
  g.add(post, cap);
  return g;
}

/**
 * 산방산 (트윈쉽스 예시 이미지 '산방산 · 형제섬'을 참고): 평지 위에 홀로 솟은 가파른 종 모양 산,
 * 바다 쪽(앞)으로 회색 바위 절벽이 드러나 있어요.
 */
function sanbangsan() {
  const g = new THREE.Group();
  // 종 모양 옆선 (반지름, 높이) — 아래는 넓게 퍼지고 위는 둥글게
  const profile = [[11, 0], [9.5, 1.5], [7.5, 4], [6, 7.5], [5, 11], [3.8, 14], [2, 15.6], [0, 16]].map(([r, h]) => new THREE.Vector2(r, h));
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 28), mat("#4f7a3e"));
  // 앞쪽 바위 절벽: 같은 옆선의 앞부분만, 살짝 크게 덧씌움
  const cliffProfile = profile.slice(2, 6);
  // LatheGeometry 의 각도 0 은 +z(해변 · 카메라 쪽) — 바다와 해변을 보는 앞 오른쪽에 절벽
  const cliff = new THREE.Mesh(new THREE.LatheGeometry(cliffProfile, 12, Math.PI * 0.02, Math.PI * 0.45), mat("#8a8a84", { side: THREE.DoubleSide }));
  cliff.scale.setScalar(1.02);
  g.add(body, cliff);
  return g;
}

/** 형제섬: 납작하고 긴 큰 섬(검은 바위 둘레 + 초록 꼭대기)과 그 옆의 작은 바위섬 */
function hyeongjeIslands() {
  const g = new THREE.Group();
  const rock = mat("#3a3530", { roughness: 1 });
  const big = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.15, 1, 18), rock);
  big.scale.set(5.5, 1.1, 2.6);
  big.position.y = 0.3;
  const grass = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#7aa35a"));
  grass.scale.set(4.6, 0.7, 2.0);
  grass.position.y = 0.8;
  const small = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.6, 9), rock);
  small.position.set(-6.5, 1, 2.6);
  const pebbles = [[4.8, 2.5], [-3.5, -2.8], [6.2, -1.2]].map(([x, z]) => {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6), rock);
    p.position.set(x, 0.1, z);
    return p;
  });
  g.add(big, grass, small, ...pebbles);
  return g;
}

/** 통나무 다섯 개를 엮은 옛 뗏목 '테우' */
function tewoo() {
  const g = new THREE.Group();
  const logMat = mat("#8b5a2b");
  for (let i = 0; i < 5; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4, 8), logMat);
    log.rotation.x = Math.PI / 2;
    log.position.x = (i - 2) * 0.46;
    g.add(log);
  }
  return g;
}


/**
 * 용천수가 솟는 모습: 바닥에서 올라오는 물방울 셋 + 퍼져 나가는 물결 고리 둘.
 * 물 위에 얹어 쓰고, 돌려받은 tick(t) 을 장면의 매 프레임에 불러 줍니다. (r = 고리가 퍼지는 최대 반지름)
 */
function springBubbling(r: number) {
  const g = new THREE.Group();
  const ringMats = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.5, depthWrite: false }));
  const rings = ringMats.map((m) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 28), m);
    ring.rotation.x = -Math.PI / 2;
    g.add(ring);
    return ring;
  });
  const dropMat = mat("#e0f2fe", { flatShading: false, emissive: "#7dd3fc", emissiveIntensity: 0.25 });
  const drops = [0, 1, 2].map((i) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), dropMat);
    d.position.x = (i - 1) * 0.18;
    g.add(d);
    return d;
  });
  const tick = (t: number) => {
    rings.forEach((ring, i) => {
      const phase = (t * 0.45 + i * 0.5) % 1; // 0 → 1 로 퍼지며 옅어짐
      ring.scale.setScalar(0.25 + phase * (r - 0.25));
      ringMats[i].opacity = (1 - phase) * 0.55;
    });
    drops.forEach((d, i) => {
      d.position.y = 0.06 + Math.abs(Math.sin(t * 2.6 + i * 1.9)) * 0.3;
    });
  };
  tick(0);
  return { group: g, tick };
}

/** 돌담으로 두르고 칸을 나눈 옛 용천수 물통(식수 · 채소 · 목욕). 칸은 셋, 왼쪽 칸에서 물이 솟아요. */
function springBasin() {
  const g = new THREE.Group();
  const stone = mat("#44403c", { roughness: 1 });
  const W = 6.4;
  const D = 3.2;
  const wall = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, d), stone);
    m.position.set(x, 0.35, z);
    g.add(m);
  };
  wall(W + 0.6, 0.3, 0, -D / 2); // 뒤 · 앞 돌담
  wall(W + 0.6, 0.3, 0, D / 2);
  for (const x of [-W / 2, -W / 6, W / 6, W / 2]) wall(0.3, D, x, 0); // 양 끝 + 칸막이 둘
  const tints = ["#bae6fd", "#7dd3fc", "#7dd3fc"]; // 맨 왼쪽(솟는 칸)이 가장 맑게
  tints.forEach((c, i) => {
    const water = new THREE.Mesh(new THREE.BoxGeometry(W / 3 - 0.3, 0.1, D - 0.3), mat(c, { flatShading: false, emissive: "#38bdf8", emissiveIntensity: 0.15 }));
    water.position.set(-W / 3 + i * (W / 3), 0.3, 0);
    g.add(water);
  });
  const bubbling = springBubbling(0.9);
  bubbling.group.position.set(-W / 3, 0.36, 0);
  g.add(bubbling.group);
  return { group: g, tick: bubbling.tick };
}

export interface Scenery {
  group: THREE.Group;
  floaters: THREE.Object3D[]; // 물결 따라 오르내릴 것(배 · 테우)
  tickers: ((t: number) => void)[]; // 매 프레임 움직일 것(솟는 용천수). t = 흐른 시간(초)
}

/** features 목록대로 풍경을 만듭니다. 해변을 바꾸면 통째로 새로 만듭니다. */
export function makeScenery(features: Feature[], variant = 0): Scenery {
  const group = new THREE.Group();
  const floaters: THREE.Object3D[] = [];
  const tickers: ((t: number) => void)[] = [];
  const rand = seeded(7 + variant * 13);
  // 같은 풍경 부품이라도 포구마다 구도가 달라 보이게: 좌우 뒤집기 · 방파제 길이 · 배 수와 색을 구도 번호(variant)로 바꿉니다
  const sx = variant % 2 === 1 ? -1 : 1;
  const wallLen = 20 + (variant % 3) * 4;
  const boatPalette = ["#2f6b5a", "#1d4e89", "#3f7d4f", "#b45309", "#7c3aed", "#0e7490"];
  const boatCount = 2 + (variant % 3);
  // 풍경 하나마다 묶음(part)을 만들고 이름표 id 를 붙여, 어느 조각을 눌러도 무엇인지 알 수 있게 합니다
  let part = group;
  const add = (obj: THREE.Object3D, x: number, y: number, z: number) => {
    obj.position.set(x, y, z);
    part.add(obj);
    return obj;
  };

  for (const f of features) {
    part = new THREE.Group();
    part.userData.creature = sceneId(f);
    group.add(part);
    switch (f) {
      case "서우봉":
        add(hill(10, 8, "#5d8a4a"), 27, 0, -6);
        break;
      case "도두봉":
        add(hill(6, 5, "#5d8a4a"), -22, 0, 13);
        break;
      case "비양도": {
        add(hill(7, 4.5, "#4f7d43"), 8, -0.5, -50);
        // 꼭대기의 작은 분화구
        add(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 1.2, 10), mat("#6b8f4e")), 8, 3.6, -50);
        break;
      }
      case "성산일출봉": {
        // 멀리 왼쪽의 분화구 오름: 위가 뚫린 원통
        const crater = new THREE.Mesh(new THREE.CylinderGeometry(10, 16, 11, 24, 1, true), mat("#6b7d4a", { side: THREE.DoubleSide }));
        add(crater, -42, 5, -72);
        break;
      }
      case "산방산 · 형제섬": {
        // 산방산: 바다 쪽 왼편에 홀로 솟은 종 모양 산 (절벽 면이 해변 · 바다 쪽을 봄)
        add(sanbangsan(), -32, 0, -44);
        // 형제섬: 사계 앞바다의 납작한 큰 섬과 작은 바위섬
        add(hyeongjeIslands(), 8, -0.2, -38);
        break;
      }
      case "현무암 해안": {
        const rockMat = mat("#2f2f35", { roughness: 1 });
        for (let i = 0; i < 16; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const r = 0.5 + rand() * 0.9;
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r), rockMat);
          rock.rotation.set(rand() * 3, rand() * 3, 0);
          add(rock, side * (10 + rand() * 14), r * 0.3, -2 + rand() * 3.5);
        }
        break;
      }
      case "이끼 바위": {
        // 물이 빠진 얕은 바다에 드러난 납작한 초록 바위
        const moss = mat("#4d7c3a", { roughness: 1 });
        for (let i = 0; i < 18; i++) {
          const rock = new THREE.Mesh(new THREE.CylinderGeometry(0.8 + rand() * 1.4, 1 + rand() * 1.6, 0.6, 7), moss);
          add(rock, -24 + rand() * 48, 0.15, -1 - rand() * 7);
        }
        break;
      }
      case "말 등대": {
        // 빨간 말 · 하얀 말: 등대 위에 말 머리
        ([["#dc2626", -11], ["#f8fafc", 11]] as const).forEach(([color, x]) => {
          const tower = lighthouse(color, 4.5);
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.6, 0.8), mat(color));
          head.position.set(0, 6.2, 0.2);
          head.rotation.x = -0.35;
          const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 1.2), mat(color));
          muzzle.position.set(0, 6.8, 0.8);
          tower.add(head, muzzle);
          add(tower, x, 0, -4);
        });
        break;
      }
      case "테우": {
        floaters.push(add(tewoo(), -12, 0, -5));
        break;
      }
      case "카페 거리": {
        const colors = ["#f8fafc", "#fcd34d", "#7dd3fc", "#fda4af", "#f8fafc", "#a7f3d0"];
        colors.forEach((c, i) => {
          const h = 2 + (i % 3) * 0.8;
          const house = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 2.6), mat(c));
          add(house, -15 + i * 6, h / 2, 14.5);
          const roof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.25, 2.8), mat("#475569"));
          add(roof, -15 + i * 6, h + 0.1, 14.5);
        });
        break;
      }
      case "파라솔": {
        const colors = ["#ef4444", "#f59e0b", "#0ea5e9", "#22c55e", "#f472b6"];
        colors.forEach((c, i) => {
          const p = new THREE.Group();
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2), mat("#e5e7eb"));
          pole.position.y = 1.1;
          const top = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.6, 10), mat(c));
          top.position.y = 2.3;
          p.add(pole, top);
          add(p, -14 + i * 4.5 + (i > 2 ? 6 : 0), 0, 9 + (i % 2) * 2);
        });
        break;
      }
      case "주상절리": {
        // 주상절리처럼 육각기둥을 높낮이 다르게 세운 절벽 (오른쪽)
        const colMat = mat("#3a3a40", { roughness: 1 });
        for (let i = 0; i < 26; i++) {
          const h = 6 + rand() * 6;
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, h, 6), colMat);
          add(col, 22 + (i % 4) * 1.6, h / 2 - 0.5, -12 + Math.floor(i / 4) * 3);
        }
        break;
      }
      case "계곡": {
        // 양옆 절벽 사이로 물길이 바다로 이어지고, 절벽 위에 숲(둥근 나무)
        const wallMat = mat("#3a3a40", { roughness: 1 });
        add(new THREE.Mesh(new THREE.BoxGeometry(8, 10, 34), wallMat), -24, 4.5, -4);
        add(new THREE.Mesh(new THREE.BoxGeometry(8, 12, 34), wallMat), 26, 5.5, -4);
        const treeMat = mat("#2f6b3a");
        for (let i = 0; i < 14; i++) {
          const side = i % 2 === 0 ? -24 : 26;
          const tree = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + rand() * 0.8), treeMat);
          add(tree, side + (rand() - 0.5) * 5, side < 0 ? 10 : 12, -18 + rand() * 28);
        }
        break;
      }
      case "방파제 · 빨간 등대": {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, wallLen), mat("#9ca3af"));
        add(wall, 15 * sx, 0.4, -wallLen / 2 + 1);
        add(lighthouse("#dc2626", 4), 15 * sx, 1.1, -wallLen + 1);
        // 반대편 짧은 방파제의 하얀 등대
        const wall2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 12), mat("#9ca3af"));
        add(wall2, -16 * sx, 0.4, -5);
        add(lighthouse("#f8fafc", 3.5), -16 * sx, 1.1, -11);
        // 방파제 바깥쪽(바다 쪽)에 줄지어 쌓인 테트라포드 (예시 이미지 '포구'처럼)
        const tetraMat = mat("#a8a29e", { roughness: 1 });
        for (let i = 0; i < 14; i++) {
          const t = tetrapod(tetraMat);
          t.rotation.set(rand() * 3, rand() * 3, rand() * 3);
          add(t, (16.9 + (i % 2) * 0.5) * sx, 0.2 + (i % 3) * 0.15, -1 - i * 1.8);
        }
        // 안쪽 부두의 쇠말뚝 (배를 묶는 곳)
        [-3, -7, -11].forEach((z) => add(bollard(), 13.6 * sx, 1.1, z));
        break;
      }
      case "고깃배": {
        // 아랫배 색만 조금씩 다른 제주 고깃배 셋 (초록이 가장 흔한 모습)
        for (let i = 0; i < boatCount; i++) {
          const b = add(boat(boatPalette[(variant + i) % boatPalette.length]), (11 - i * 2.2) * sx, 0, -5 - i * 3.5);
          b.rotation.y = 0.15 * i * sx;
          floaters.push(b);
        }
        break;
      }
      case "무지개 해안도로": {
        // 모래 뒤 낮은 방호벽을 무지개색으로
        const rainbow = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#6366f1", "#a855f7"];
        for (let i = 0; i < 21; i++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 0.6), mat(rainbow[i % rainbow.length]));
          add(seg, -31 + i * 3, 0.5, 15.5);
        }
        break;
      }
      case "곶 · 하얀 등대": {
        // 오른쪽 해안에서 바다로 길게 뻗은 초록 언덕 + 끝의 하얀 등대
        const cape = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#6b9a4e"));
        cape.scale.set(6, 5, 18);
        add(cape, 23, 0, -12);
        add(lighthouse("#f8fafc", 4), 23, 4.4, -20);
        break;
      }
      case "산방산": {
        // 해변 뒤 먼 곳에 홀로 솟은 산 (사진: 화순금모래해수욕장에서 본 산방산)
        add(sanbangsan(), -30, 0, -46);
        break;
      }
      case "몽돌 해안": {
        // 물가에 깔린 둥근 회색 돌 (납작한 공)
        const grays = ["#8b8a88", "#6f6e6c", "#a3a19d", "#5f5e5c"];
        for (let i = 0; i < 40; i++) {
          const r = 0.25 + rand() * 0.35;
          const stone = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat(grays[i % grays.length]));
          stone.scale.y = 0.6;
          add(stone, -26 + rand() * 52, r * 0.3, -1.5 + rand() * 4.5);
        }
        break;
      }
      case "해변 숲": {
        // 모래밭 양옆 가장자리에 줄지어 선 초록 나무 (카메라 뒤쪽에 두면 안 보여서 옆으로)
        const leaf = mat("#3f7d3a");
        const trunk = mat("#5b4636");
        for (let i = 0; i < 14; i++) {
          const tree = new THREE.Group();
          const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.6, 6), trunk);
          t.position.y = 0.8;
          const top = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 + rand() * 0.7), leaf);
          top.position.y = 2.4;
          tree.add(t, top);
          const side = i % 2 === 0 ? -1 : 1;
          add(tree, side * (15 + (i >> 1) * 2.2 + rand()), 0, 1 + (i >> 1) * 1.8 + rand());
        }
        break;
      }
      case "물놀이 터": {
        // 바닷가로 내려가는 콘크리트 돌계단 + 아래 맑은 물 (오른쪽 물가)
        const concrete = mat("#9ca3a8", { flatShading: false });
        for (let i = 0; i < 4; i++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(7, 0.5, 3), concrete);
          add(step, 11, 0.2 + (3 - i) * 0.35, 3 - i * 1.6); // 물 쪽으로 갈수록 낮아지는 계단
        }
        const water = new THREE.Mesh(new THREE.BoxGeometry(7, 0.1, 5), mat("#7dd3fc", { flatShading: false, emissive: "#38bdf8", emissiveIntensity: 0.15 }));
        add(water, 11, 0.12, -4.5);
        break;
      }
      case "방파제": {
        // 오른쪽으로 길게 뻗은 둑과 바깥쪽 테트라포드, 왼쪽의 짧은 둑 (등대 없이)
        add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, wallLen + 4), mat("#9ca3af")), 15 * sx, 0.4, -(wallLen + 4) / 2 + 2);
        add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 12), mat("#9ca3af")), -16 * sx, 0.4, -5);
        const armor = mat("#a8a29e", { roughness: 1 });
        for (let i = 0; i < 12; i++) {
          const t = tetrapod(armor);
          t.rotation.set(rand() * 3, rand() * 3, rand() * 3);
          add(t, (16.9 + (i % 2) * 0.5) * sx, 0.2 + (i % 3) * 0.15, -1 - i * 2);
        }
        break;
      }
      case "여객선": {
        // 큰 흰 배 (고깃배 모양을 키우고 파랑 줄)
        const ferry = boat("#1d4e89");
        ferry.scale.setScalar(2.2);
        ferry.rotation.y = Math.PI / 2 - 0.2;
        floaters.push(add(ferry, 12 * sx, 0, -10));
        break;
      }
      case "새연교": {
        // 먼 바다 쪽 낮은 다리 + 돛 모양의 흰 탑 (서귀포항 앞 새섬 다리)
        add(new THREE.Mesh(new THREE.BoxGeometry(24, 0.5, 1.4), mat("#e5e7eb")), -22, 1.2, -26);
        add(new THREE.Mesh(new THREE.ConeGeometry(0.8, 9, 4), mat("#f8fafc")), -22, 5, -26);
        for (let i = -2; i <= 2; i++) {
          const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 7, 4), mat("#f1f5f9"));
          wire.rotation.z = i * 0.28;
          add(wire, -22 + i * 2.2, 4.4, -26);
        }
        break;
      }
      case "박수기정 절벽": {
        // 오른쪽 바닷가에 선 높고 긴 절벽 + 꼭대기의 초록
        add(new THREE.Mesh(new THREE.BoxGeometry(8, 13, 26), mat("#8a5a3c", { roughness: 1 })), 26, 6, -16);
        add(new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.2, 26.4), mat("#4f7d43")), 26, 13.2, -16);
        break;
      }
      case "연북정": {
        // 왼쪽 풀밭 위의 정자: 붉은 기둥 네 개 + 기와지붕 + 낮은 돌담
        const pavilion = new THREE.Group();
        const red = mat("#b91c1c");
        for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) {
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3, 8), red);
          pillar.position.set(x, 1.5, z);
          pavilion.add(pillar);
        }
        const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.4, 4), mat("#3f3f46"));
        roof.position.y = 3.7;
        roof.rotation.y = Math.PI / 4;
        pavilion.add(roof);
        add(pavilion, -12, 0, 0);
        add(new THREE.Mesh(new THREE.BoxGeometry(14, 1, 0.8), mat("#3f3f46", { roughness: 1 })), -18, 0.5, -2.5);
        break;
      }
      case "차귀도": {
        // 먼바다의 바위섬 셋 (사진: 자구내포구에서 본 차귀도)
        add(hill(5, 5, "#3f4a45"), -8, -0.5, -52);
        add(hill(3, 4.2, "#3f4a45"), 3, -0.5, -55);
        add(hill(2.4, 3.4, "#3f4a45"), 9, -0.5, -53);
        break;
      }
      case "지미봉": {
        // 종달항 가까운 바닷가 오름 (왼쪽 뒤)
        add(hill(8, 6, "#6b9a4e"), -26, 0, -8);
        break;
      }
      case "범섬": {
        // 법환포구 앞바다의 섬: 바위 + 풀 얹은 꼭대기
        add(hill(6, 5, "#4a4f45"), 14, -0.5, -46);
        add(hill(4.2, 2, "#6b9a4e"), 14, 3.2, -46);
        break;
      }
      case "섶섬": {
        // 보목포구 앞바다의 작은 섬 (숲 덮인 초록)
        add(hill(5, 4, "#3f7d3a"), -12, -0.5, -44);
        break;
      }
      case "한라산": {
        // 아주 멀리 낮고 넓게 솟은 큰 산 (흐린 푸른 빛)
        add(hill(48, 14, "#7a9aa8"), 6, 0, -95);
        break;
      }
      case "용천수 노천탕": {
        // 돌담을 둥글게 두른 맑은 물 (해변 왼쪽 모래밭)
        const pool = new THREE.Group();
        const water = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.1, 20), mat("#7dd3fc", { flatShading: false, emissive: "#38bdf8", emissiveIntensity: 0.15 }));
        water.position.y = 0.3;
        pool.add(water);
        const stoneMat = mat("#44403c", { roughness: 1 });
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4), stoneMat);
          stone.position.set(Math.cos(a) * 2.3, 0.35, Math.sin(a) * 2.3);
          pool.add(stone);
        }
        const bubbling = springBubbling(1.7);
        bubbling.group.position.y = 0.36;
        pool.add(bubbling.group);
        tickers.push(bubbling.tick);
        add(pool, -11, 0, 9);
        break;
      }
      case "용천수 물칸": {
        // 삼양 · 조천: 칸을 나눈 돌담 물통 (오른쪽 모래밭 — 왼쪽은 현무암 · 연북정 · 새활용 공방 자리와 겹쳐서)
        const basin = springBasin();
        tickers.push(basin.tick);
        add(basin.group, 15.5, 0, 9);
        break;
      }
    }
  }
  return { group, floaters, tickers };
}
