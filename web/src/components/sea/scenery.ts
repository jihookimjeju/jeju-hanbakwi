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

function boat(color: string) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 3.4), mat(color));
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 1.1), mat("#f8fafc"));
  cabin.position.set(0, 0.7, -0.4);
  g.add(hull, cabin);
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

export interface Scenery {
  group: THREE.Group;
  floaters: THREE.Object3D[]; // 물결 따라 오르내릴 것(배 · 테우)
}

/** features 목록대로 풍경을 만듭니다. 해변을 바꾸면 통째로 새로 만듭니다. */
export function makeScenery(features: Feature[]): Scenery {
  const group = new THREE.Group();
  const floaters: THREE.Object3D[] = [];
  const rand = seeded(7);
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
        const mountain = hill(11, 16, "#6f7a5a");
        add(mountain, -32, 0, -44);
        // 형제섬: 바다 위 크고 작은 바위섬 둘
        add(hill(2.6, 3.4, "#3f3f46"), 6, -0.3, -36);
        add(hill(1.8, 2.4, "#3f3f46"), 11, -0.3, -39);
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
        const wall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 26), mat("#9ca3af"));
        add(wall, 15, 0.4, -12);
        add(lighthouse("#dc2626", 4), 15, 1.1, -25);
        // 반대편 짧은 방파제의 하얀 등대
        const wall2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 12), mat("#9ca3af"));
        add(wall2, -16, 0.4, -5);
        add(lighthouse("#f8fafc", 3.5), -16, 1.1, -11);
        break;
      }
      case "고깃배": {
        (["#2563eb", "#f8fafc", "#16a34a"] as const).forEach((c, i) => {
          const b = add(boat(c), 10 - i * 1.9, 0, -8 - i * 3.5);
          b.rotation.y = 0.15 * i;
          floaters.push(b);
        });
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
        add(pool, -11, 0, 9);
        break;
      }
    }
  }
  return { group, floaters };
}
