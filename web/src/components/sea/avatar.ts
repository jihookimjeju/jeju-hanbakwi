// 3D 장면에 쓰는 모양 만들기(아바타 · 이름표 · 쓰레기). 화면 상태와 상관없는 그림 도구만 모았습니다.
import * as THREE from "three";
import type { TrashKind } from "@/lib/coast";
import { makeTewak } from "./haenyeo3d";

export type Mode = "물멍" | "줍깅" | "물질" | "서핑" | "요트" | "스노쿨";

const mat = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });

/** 동글동글한 아바타. 동작(mode)마다 소품을 바꿔 끼울 수 있도록 props 묶음을 따로 둡니다. */
export function makeAvatar(bodyColor: string) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.5, 6, 12), mat(bodyColor));
  body.position.y = 0.75;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), mat("#ffd9b8"));
  head.position.y = 1.65;
  const eyeGeo = new THREE.SphereGeometry(0.07, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, mat("#1f2430"));
  const eyeR = eyeL.clone();
  eyeL.position.set(-0.17, 1.7, 0.45);
  eyeR.position.set(0.17, 1.7, 0.45);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), mat("#1f2430"));
  cap.position.y = 1.7;
  cap.visible = false; // 물질할 때만 해녀 물옷 모자
  const props = new THREE.Group();
  root.add(body, head, eyeL, eyeR, cap, props);
  return { root, body, cap, props, bodyColor };
}

/** 동작에 맞는 소품을 달아 줍니다. */
export function dressFor(avatar: ReturnType<typeof makeAvatar>, mode: Mode) {
  avatar.props.clear();
  avatar.cap.visible = mode === "물질";
  // 물질할 때는 검은 물옷, 그 밖에는 처음 정한 옷 색
  avatar.body.material = mat(mode === "물질" ? "#1f2430" : avatar.bodyColor);

  if (mode === "서핑") {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 2.4), mat("#facc15"));
    board.position.y = 0.05;
    avatar.props.add(board);
  }
  if (mode === "요트") {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 3.4), mat("#ffffff"));
    hull.position.y = 0.1;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4), mat("#94a3b8"));
    mast.position.set(0, 2.2, 0.4);
    const shape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 3.4), new THREE.Vector2(1.8, 0)]);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color: "#0f766e", side: THREE.DoubleSide }));
    sail.rotation.y = Math.PI / 2;
    sail.position.set(0, 0.5, 0.4);
    avatar.props.add(hull, mast, sail);
  }
  if (mode === "물질") {
    // 내 아바타는 테왁을 끼고 다닙니다 (해녀 숨비의 테왁은 SeaScene 에서 물 위에 따로 띄움)
    const tewak = makeTewak(0.9);
    tewak.position.set(1.1, 0.35, 0);
    tewak.name = "tewak";
    avatar.props.add(tewak);
  }
  if (mode === "스노쿨") {
    // 물안경(파란 판)과 숨대롱(노란 관)
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.28, 0.12), new THREE.MeshStandardMaterial({ color: "#38bdf8", transparent: true, opacity: 0.8 }));
    mask.position.set(0, 1.72, 0.48);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9), mat("#facc15"));
    tube.position.set(0.42, 2.0, 0.2);
    avatar.props.add(mask, tube);
  }
  if (mode === "줍깅") {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 0.25), mat("#22c55e"));
    bag.position.set(0.55, 0.7, 0);
    avatar.props.add(bag);
  }
}

/** 바다 지킴이 옷차림: 형광 조끼 · 초록 모자 · 집게 · 쓰레기 봉투 */
export function dressKeeper(avatar: ReturnType<typeof makeAvatar>) {
  avatar.props.clear();
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.55, 14, 1, true), new THREE.MeshStandardMaterial({ color: "#d9f99d", side: THREE.DoubleSide }));
  vest.position.y = 0.85;
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.08, 14, 1, true), new THREE.MeshStandardMaterial({ color: "#f8fafc", emissive: "#94a3b8", emissiveIntensity: 0.4 }));
  stripe.position.y = 0.9;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.53, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), mat("#2f9e5b"));
  cap.position.y = 1.72;
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.35), mat("#2f9e5b"));
  brim.position.set(0, 1.75, 0.5);
  const tongs = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1), mat("#94a3b8"));
  tongs.position.set(-0.6, 0.6, 0.2);
  tongs.rotation.x = 0.4;
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.3), mat("#0a7fa6"));
  bag.position.set(0.6, 0.6, 0);
  avatar.props.add(vest, stripe, cap, brim, tongs, bag);
}

/** 머리 위 이름표(글자를 캔버스에 그려 붙인 스프라이트) */
export function makeLabel(text: string, bg = "#1f2430") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#fff";
  // 긴 이름(예: "돌하르방 여행자 23")도 이름표 안에 들어가도록 글자 크기를 줄입니다
  ctx.font = "bold 26px Pretendard, sans-serif";
  const width = ctx.measureText(text).width;
  if (width > 220) ctx.font = `bold ${Math.floor((26 * 220) / width)}px Pretendard, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 33);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), depthTest: false }));
  sprite.scale.set(2, 0.5, 1);
  sprite.position.y = 2.6;
  return sprite;
}

type TrashShape = "병" | "판" | "고리" | "그물";
const TRASH_LOOK: Record<TrashKind, { color: string; size: [number, number]; opacity?: number; shape?: TrashShape }> = {
  페트병: { color: "#7dd3fc", size: [0.14, 0.6], opacity: 0.75 },
  "음료 캔": { color: "#ef4444", size: [0.13, 0.32] },
  유리병: { color: "#15803d", size: [0.12, 0.55], opacity: 0.85 },
  담배꽁초: { color: "#fdba74", size: [0.05, 0.22] },
  비닐봉지: { color: "#f8fafc", size: [0.3, 0.06] },
  // 떠밀려 온 해양쓰레기: 해변에서 흔히 보이는 모양을 단순하게
  "스티로폼 부표": { color: "#fafafa", size: [0.32, 0.7] },
  "그물 조각": { color: "#16a34a", size: [0.9, 0.7], shape: "그물" },
  밧줄: { color: "#f59e0b", size: [0.35, 0.06], shape: "고리" },
  낚싯줄: { color: "#e0f2fe", size: [0.25, 0.015], shape: "고리" },
  "외국 글자 페트병": { color: "#93c5fd", size: [0.15, 0.62], opacity: 0.8 },
};

/** 모래 위에 누워 있는 쓰레기 하나. 누를 수 있게 Mesh 하나(+ 장식)로 만듭니다. */
export function makeTrash(kind: TrashKind) {
  const look = TRASH_LOOK[kind];
  const material = new THREE.MeshStandardMaterial({ color: look.color, transparent: Boolean(look.opacity), opacity: look.opacity ?? 1 });
  let mesh: THREE.Mesh;
  if (look.shape === "고리") {
    // 둘둘 감긴 밧줄 · 낚싯줄
    mesh = new THREE.Mesh(new THREE.TorusGeometry(look.size[0], Math.max(look.size[1], 0.03), 6, 20), material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = 0.05;
  } else if (look.shape === "그물") {
    // 그물: 선으로 그린 납작한 판 (누르기 쉽게 겉판은 투명하게 덧댐)
    mesh = new THREE.Mesh(new THREE.BoxGeometry(look.size[0], 0.06, look.size[1]), new THREE.MeshStandardMaterial({ color: look.color, transparent: true, opacity: 0.35 }));
    mesh.add(new THREE.Mesh(new THREE.PlaneGeometry(look.size[0], look.size[1], 6, 5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: look.color, wireframe: true })));
    mesh.position.y = 0.05;
  } else {
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(look.size[0], look.size[0], look.size[1], 12), material);
    mesh.rotation.z = Math.PI / 2; // 옆으로 눕히기
    mesh.position.y = look.size[0];
    if (kind === "외국 글자 페트병") {
      // 빨간 상표 띠로 다른 페트병과 구별
      const label = new THREE.Mesh(new THREE.CylinderGeometry(look.size[0] * 1.03, look.size[0] * 1.03, 0.2, 12, 1, true), new THREE.MeshStandardMaterial({ color: "#dc2626" }));
      mesh.add(label);
    }
  }
  mesh.userData.kind = kind;
  // 가는 밧줄 · 낚싯줄 · 담배꽁초도 누르기 쉽게: 보이지 않는 공을 '누르는 자리'로 덧댐
  const hitArea = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  mesh.add(hitArea);
  return mesh;
}
