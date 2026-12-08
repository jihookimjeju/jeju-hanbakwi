"use client";

// 바당마당 장면 (three.js). 바다(z<0) · 모래(z>0) · 오름 · 현무암 · 아바타 · 쓰레기를 그립니다.
// 고른 해변의 실제 사진에서 뽑은 색으로 바다와 모래를 칠합니다.
// 화면 상태(동작, 하늘)는 props 로 받고, 일어난 일(쓰레기 주움, 숨비소리)은 콜백으로 알립니다.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { depthMix, type BeachLook } from "@/lib/beach-look";
import { fogRangeFor, type SnorkelMap } from "@/lib/snorkel-map";
import { pickTrashRound, type TrashKind } from "@/lib/coast";
import { materialFromTrash } from "@/lib/upcycle";
import type { Visitor } from "@/lib/presence";
import { BUOYS, passBuoy, rideScore, SWELL, swellCrestZ, swellHeight, swellIndex, swellSlope, tryCatch, type WaveEvent } from "@/lib/waves";
import { dressFor, dressKeeper, makeAvatar, makeLabel, makeTrash, type Mode } from "./avatar";
import { findIdOf, makeFindModel, makeSparkle } from "./beachfinds3d";
import { makeBulteok, makeTewak } from "./haenyeo3d";
import { dressGear, makePracticeField, practiceIdOf } from "./practice3d";
import { loadHaenyeoModel } from "./haenyeoModel";
import { craftIdOf, isWorkshop, makeWorkshop, makeWornNecklace } from "./workshop3d";
import { chooseWorkshopSpot } from "./workshopSpot";
import { makeDolphins, makeSquidBoats } from "./nightsea";
import { makeScenery, type Scenery } from "./scenery";
import { makeSpray } from "./spray";
import { AREA, findCreature, makeUnderwater, SWIM_Y } from "./underwater";

export type Sky = "낮" | "노을" | "밤";

const SKY: Record<Sky, { bg: string; sea: string; light: number }> = {
  낮: { bg: "#9fd8ef", sea: "#1aa7b8", light: 1.6 },
  노을: { bg: "#f6a77a", sea: "#2c6e8f", light: 1.1 },
  밤: { bg: "#0b1d3a", sea: "#0f3b57", light: 0.45 },
};

const SEA_MODES: Mode[] = ["물질", "서핑", "요트"];
const START: Record<Mode, THREE.Vector3> = {
  물멍: new THREE.Vector3(0, 0, 2),
  줍깅: new THREE.Vector3(0, 0, 5),
  물질: new THREE.Vector3(-3, 0, -8),
  서핑: new THREE.Vector3(4, 0, -16),
  요트: new THREE.Vector3(-6, 0, -16),
  스노쿨: new THREE.Vector3(0, SWIM_Y, -18),
};
// 동작마다 너울 크기: 서핑은 크게, 요트는 중간, 나머지는 잔잔하게
const SWELL_AMP: Partial<Record<Mode, number>> = { 서핑: 2.2, 요트: 1.0 };

interface Props {
  mode: Mode;
  sky: Sky;
  look: BeachLook; // 고른 해변의 물빛 · 모래색 · 풍경 요소 (lib/beach-look.ts)
  snorkel: SnorkelMap; // 고른 바다의 스노쿨 물속 맵: 수심 · 바닥 · 지형 · 생물 (lib/snorkel-map.ts)
  trashRound: number; // 이 값이 바뀌면 쓰레기를 새로 뿌립니다
  onPickTrash: (kind: TrashKind) => void;
  onSumbi: () => void; // 물질하다 물 위로 올라와 숨비소리를 낼 때
  onTalk: (who: "haenyeo" | "keeper") => void; // 해녀 숨비나 바다 지킴이를 눌렀을 때
  onCreature: (id: string) => void; // 바다속 생물 · 돌고래 · 테왁 · 불턱을 눌렀을 때
  eventFind: string | null; // 줍깅하다 모래에 나타난 비치코밍 발견물(반짝임) — 없으면 null
  leftFinds: string[]; // 제자리에 두고 간 발견물 (모래 위에 그대로 남음)
  onFind: (id: string) => void; // 반짝이는 발견물을 눌렀을 때
  crafts: string[]; // 새활용 공방에서 만든 작품 id (공방 탁자 위에 놓임)
  onWorkshop: () => void; // 새활용 공방 좌판을 눌렀을 때
  onViewCraft: (id: string) => void; // 공방 탁자 위 작품을 눌렀을 때 (크게 보기)
  wearingNecklace: boolean; // 만든 바다유리 목걸이를 아바타 목에 걸고 있는지
  surfTry: number; // 이 값이 바뀌면 서핑 '일어서기'를 시도합니다
  onWave: (e: WaveEvent) => void; // 서핑: 파도가 옴 · 탐 · 놓침 · 다 탐
  onBuoy: (next: number, lapDone: boolean) => void; // 요트: 부표를 돌았을 때
  others: Visitor[]; // 같은 해변에 지금 접속한 다른 방문자
  onMove: (x: number, z: number) => void; // 내 위치(실시간으로 다른 방문자에게 보냄)
  practice: PracticeView; // 단계별 줍깅 연습 (on 이 false 면 보통 줍깅)
  onPracticeItem: (id: string) => void; // 연습 물건을 눌렀을 때
  onReady: () => void;
  onError: () => void;
}

/** 단계별 줍깅 연습에서 3D 가 알아야 할 것: 켜졌는지 · 낀 준비물 · 처리한 것 · 모래에서 치운 것 */
export interface PracticeView {
  on: boolean;
  worn: string[];
  handled: string[];
  removed: string[];
}

export function SeaScene(props: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const live = useRef(props); // 그리기 반복(requestAnimationFrame) 안에서 항상 최신 props 를 읽기 위해
  const api = useRef<{
    setMode: (m: Mode) => void;
    setSky: (s: Sky) => void;
    setLook: (look: BeachLook) => void;
    setReef: (map: SnorkelMap) => void;
    spreadTrash: () => void;
    setOthers: (list: Visitor[]) => void;
    standUp: () => void;
    setFinds: (event: string | null, left: string[]) => void;
    setCrafts: (ids: string[]) => void;
    setWearing: (on: boolean) => void;
    setPractice: (p: PracticeView) => void;
  } | null>(null);

  useEffect(() => {
    live.current = props;
  });

  // 장면은 한 번만 만들고, 바뀌는 것은 아래 effect 들에서 api 로 고칩니다.
  useEffect(() => {
    const box = boxRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      live.current.onError(); // WebGL 이 안 되는 기기: 화면이 죽지 않고 안내를 보여 줍니다
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
    camera.position.set(0, 9, 18);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, -2);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2.15; // 바다 밑으로 카메라가 들어가지 않게
    controls.minDistance = 6;
    controls.maxDistance = 45;

    const hemi = new THREE.HemisphereLight("#ffffff", "#c9b38a", 1);
    const sun = new THREE.DirectionalLight("#ffffff", 1.4);
    sun.position.set(10, 20, 8);
    scene.add(hemi, sun);

    // 바다: 꼭짓점을 매 프레임 위아래로 움직여 물결을 만듭니다
    // 앞뒤(z)로는 1m 간격으로 잘게 나눠, 서핑 너울의 가파른 앞면이 각지지 않게 합니다
    const seaGeo = new THREE.PlaneGeometry(160, 90, 80, 90);
    seaGeo.rotateX(-Math.PI / 2);
    seaGeo.translate(0, 0, -45);
    // 양면(DoubleSide): 스노쿨로 물속에 들어가면 수면을 아래에서 올려다보게 되므로
    // 물빛은 꼭짓점마다 칠합니다(vertexColors): 물가는 얕은 물 색, 멀어질수록 깊은 물 색.
    // 재질 색(color)은 흰색이 기본이고, 노을 · 밤에는 그 색을 곱해 어둡게 물들입니다.
    const seaMat = new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.25, metalness: 0.1, flatShading: true, side: THREE.DoubleSide });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    const baseY = Float32Array.from(seaGeo.attributes.position.array);
    const seaColors = new Float32Array(baseY.length);
    seaGeo.setAttribute("color", new THREE.BufferAttribute(seaColors, 3));
    const paintSea = (look: BeachLook) => {
      const shallow = new THREE.Color(look.shallow);
      const deep = new THREE.Color(look.deep);
      const c = new THREE.Color();
      for (let i = 0; i < baseY.length / 3; i++) {
        c.copy(shallow).lerp(deep, depthMix(baseY[i * 3 + 2]));
        seaColors.set([c.r, c.g, c.b], i * 3);
      }
      seaGeo.attributes.color.needsUpdate = true;
    };

    const sandMat = new THREE.MeshStandardMaterial({ color: "#efe3c8" });
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(160, 16).rotateX(-Math.PI / 2), sandMat);
    sand.position.set(0, 0.02, 8);
    scene.add(sea, sand);

    // 땅 위의 것들(모래 · 바위 · 등대 · 친구 · 쓰레기)은 land 에 모아, 물속에 들어가면 한꺼번에 숨깁니다
    const land = new THREE.Group();
    scene.add(land);
    scene.remove(sand);
    land.add(sand);

    // 현무암 바위들
    const rockMat = new THREE.MeshStandardMaterial({ color: "#3f3f46", roughness: 1, flatShading: true });
    [[-14, -1], [-11, 0.5], [12, -0.5], [16, 0.8], [9, -2]].forEach(([x, z], i) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + (i % 3) * 0.4), rockMat);
      rock.position.set(x, 0.3, z);
      land.add(rock);
    });

    // 해변마다 다른 풍경(섬 · 오름 · 등대 · 포구 · 절벽 …). 해변을 고르면 setLook 에서 통째로 바꿉니다
    let scenery: Scenery = makeScenery([]);
    land.add(scenery.group);

    // 제주 바다 풍경 더하기: 밤에만 보이는 한치배 불빛 · 달 · 별, 가끔 뛰어오르는 남방큰돌고래
    const nightSea = makeSquidBoats();
    const dolphins = makeDolphins();
    scene.add(nightSea.group, dolphins.group);

    // 스노쿨 모드의 바다속 (평소에는 숨김). 바다를 고르면 setReef 에서 통째로 다시 짓습니다
    let reef: SnorkelMap = live.current.snorkel;
    let underwater = makeUnderwater(reef);
    underwater.group.visible = false;
    scene.add(underwater.group);

    let look: BeachLook = live.current.look;
    let sky: Sky = live.current.sky;

    // 나(아바타) + 안내 친구 둘(가상의 캐릭터)
    const me = makeAvatar("#f26b1d");
    me.root.add(makeLabel("나", "#f26b1d"));
    // 새활용 공방에서 만든 목걸이: 몸(root)에 직접 달아, 동작을 바꿔 소품(props)이 바뀌어도 그대로 걸려 있어요
    const wornNecklace = makeWornNecklace();
    wornNecklace.visible = false;
    me.root.add(wornNecklace);
    const haenyeo = makeAvatar("#1f2430");
    haenyeo.cap.visible = true;
    haenyeo.root.add(makeLabel("해녀 숨비", "#0f766e"));
    dressFor(haenyeo, "물질");
    haenyeo.props.clear(); // 해녀 숨비의 테왁은 몸에 붙이지 않고 물 위에 따로 띄웁니다(잠수해도 테왁은 떠 있게)
    haenyeo.root.position.set(8, 0, -14);
    // 해녀 3D 모델(물옷 · 수경 · 테왁)이 오면 동글동글한 몸을 숨기고 바꿔 끼웁니다. 못 불러오면 동글이 그대로.
    let haenyeoMixer: THREE.AnimationMixer | null = null;
    let disposed = false;
    loadHaenyeoModel()
      .then(({ model, mixer }) => {
        if (disposed) return;
        haenyeo.root.children.forEach((c) => {
          if (c instanceof THREE.Mesh) c.visible = false; // 몸 · 머리 · 눈 · 모자 (이름표는 Sprite 라 그대로)
        });
        haenyeo.root.add(model);
        haenyeoMixer = mixer;
      })
      .catch(() => console.warn("해녀 모델을 불러오지 못해 기본 모양으로 보여요"));
    const haenyeoTewak = makeTewak(1.3);
    haenyeoTewak.position.set(9.6, 0, -13.6);
    scene.add(haenyeoTewak);

    // 불턱: 해변 오른쪽, 돌담을 두른 해녀의 쉼터 (좁은 휴대폰 화면에서도 보이게 가운데 가까이)
    const bulteok = makeBulteok();
    bulteok.group.position.set(7, 0, 7.5);
    const bulteokLabel = makeLabel("불턱", "#9a3412");
    bulteokLabel.position.y = 2.6;
    bulteok.group.add(bulteokLabel);
    land.add(bulteok.group);

    // 요트 코스의 부표 셋 (요트일 때만 보임). 다음에 돌 부표는 노란 고리가 둘러요
    const buoyGroup = new THREE.Group();
    const buoys = BUOYS.map((b, i) => {
      const buoy = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.4, 12), new THREE.MeshStandardMaterial({ color: i === 2 ? "#ef4444" : "#f97316" }));
      body.position.y = 0.5;
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.25, 12), new THREE.MeshStandardMaterial({ color: "#ffffff" }));
      stripe.position.y = 0.6;
      buoy.add(body, stripe, makeLabel(`부표 ${i + 1}`, "#0a7fa6"));
      buoy.position.set(b.x, 0, b.z);
      buoyGroup.add(buoy);
      return buoy;
    });
    const nextRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.12, 8, 32), new THREE.MeshBasicMaterial({ color: "#facc15" }));
    nextRing.rotation.x = Math.PI / 2;
    buoyGroup.add(nextRing);
    scene.add(buoyGroup);
    let nextBuoy = 0;

    // 부서지는 파도의 하얀 거품 줄 (서핑 · 요트)
    const foam = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 1.6).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false }),
    );
    scene.add(foam);
    const spray = makeSpray();
    scene.add(spray.group);
    // 바다 지킴이: 모래사장을 따라 오가며 쓰레기를 살피는 가상의 캐릭터
    const keeper = makeAvatar("#2f9e5b");
    keeper.root.add(makeLabel("바다 지킴이", "#2f9e5b"));
    dressKeeper(keeper);
    keeper.root.position.set(-6, 0, 9);
    scene.add(me.root, haenyeo.root);
    land.add(keeper.root);

    // 새활용 공방 좌판: 모래사장 왼쪽(불턱의 맞은편). 만든 작품이 탁자 위에 놓여요
    const workshop = makeWorkshop();
    workshop.group.position.set(-10.5, 0, 6.5);
    workshop.group.rotation.y = 0.5; // 해변 가운데를 조금 바라보게
    land.add(workshop.group);
    // 해변마다 풍경(용천수 · 파라솔 · 오름 …)이 달라서, 해변을 바꿀 때마다 겹치지 않는 자리로 옮깁니다 (workshopSpot.ts)
    const placeWorkshop = () => {
      const spot = chooseWorkshopSpot(scenery.group, [bulteok.group]);
      workshop.group.position.set(spot.x, 0, spot.z);
    };

    // 비치코밍: 줍깅하다 모래 위에 나타나는 발견물(이벤트). 반짝이는 것 하나 + 두고 간 것들
    const findsGroup = new THREE.Group();
    land.add(findsGroup);
    const findModels = new Map<string, THREE.Group>();
    const sparkle = makeSparkle();
    sparkle.group.visible = false;
    land.add(sparkle.group);
    let eventFind: string | null = null;
    const setFinds = (event: string | null, left: string[]) => {
      eventFind = event;
      const want = new Set([...(event ? [event] : []), ...left]);
      for (const [id, model] of findModels) {
        if (!want.has(id)) {
          findsGroup.remove(model); // 가져간 것은 사라져요
          findModels.delete(id);
        }
      }
      for (const id of want) {
        if (findModels.has(id)) continue;
        // 처음 나타날 때: 내 곁 모래 위(불턱 자리는 피해서)
        const model = makeFindModel(id);
        const p = me.root.position;
        const x = p.x + 1.8 > 3.5 ? p.x - 1.8 : p.x + 1.8;
        model.position.set(THREE.MathUtils.clamp(x, -7, 3.5), 0, THREE.MathUtils.clamp(p.z + 1.2, 1.5, 12));
        model.rotation.y = Math.random() * Math.PI * 2;
        findsGroup.add(model);
        findModels.set(id, model);
      }
      const evModel = event ? findModels.get(event) : undefined;
      sparkle.group.visible = Boolean(evModel);
      if (evModel) sparkle.group.position.copy(evModel.position).add(new THREE.Vector3(0, 0.6, 0));
    };

    // 쓰레기
    const trashGroup = new THREE.Group();
    land.add(trashGroup);
    // 새활용 재료가 되는 쓰레기(밧줄 · 페트병) 밑에 까는 초록 고리 — 쓰레기를 주우면 함께 치웁니다
    const markerGroup = new THREE.Group();
    land.add(markerGroup);
    const markerMat = new THREE.MeshBasicMaterial({ color: "#22c55e", transparent: true, opacity: 0.85 });
    const spreadTrash = () => {
      trashGroup.clear();
      markerGroup.clear();
      // 여행자 쓰레기와 떠밀려 온 해양쓰레기를 반반 섞어 뿌립니다 (공방 x < -7 · 불턱 x > 4 자리는 피해서)
      for (const kind of pickTrashRound(8)) {
        const t = makeTrash(kind);
        t.position.x = -7 + Math.random() * 11;
        t.position.z = 1.5 + Math.random() * 10;
        t.rotation.y = Math.random() * Math.PI;
        trashGroup.add(t);
        if (materialFromTrash(kind)) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 6, 28), markerMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(t.position.x, 0.06, t.position.z);
          ring.raycast = () => {}; // 고리가 쓰레기 누르기를 가리지 않게
          markerGroup.add(ring);
          t.userData.marker = ring;
        }
      }
    };

    // 단계별 줍깅 연습: 연습 물건을 깔고, 켜져 있는 동안은 보통 쓰레기 대신 이것만 보여요
    const practiceField = makePracticeField();
    land.add(practiceField.group);
    let practiceOn = false;

    // 움직임 상태
    let mode: Mode = live.current.mode;
    const target = START[mode].clone();
    let diveClock = 0;
    let diving = false; // 물질 중 지금 잠수해 있는지
    // 서핑 상태: 지금 타는 중인지, 어디서 타기 시작했는지, 같은 너울에 두 번 알리지 않게 너울 번호를 기억
    let nowT = 0;
    let swellAmp = 0; // 동작을 바꿀 때 너울이 갑자기 생기거나 사라지지 않게 서서히 맞춥니다
    let riding = false;
    let rideStartZ = 0;
    let rideWave = -1;
    let announcedWave = -1;
    let missedWave = -1;

    const setMode = (m: Mode) => {
      mode = m;
      dressFor(me, m);
      me.root.position.copy(START[m]);
      me.root.rotation.set(0, 0, 0);
      target.copy(START[m]);
      riding = false;
      trashGroup.visible = m === "줍깅" && !practiceOn;
      markerGroup.visible = m === "줍깅" && !practiceOn;
      practiceField.group.visible = m === "줍깅" && practiceOn;
      if (m === "줍깅" && practiceOn) dressGear(me, live.current.practice.worn);
      buoyGroup.visible = m === "요트";
      controls.autoRotate = m === "물멍"; // 물멍: 카메라가 천천히 돌며 바다를 보여 줌
      controls.autoRotateSpeed = 0.4;
      diveClock = 0;
      // 스노쿨: 땅을 숨기고 바다속을 보이며, 카메라가 물 아래로 내려갈 수 있게 합니다
      const under = m === "스노쿨";
      land.visible = !under;
      underwater.group.visible = under;
      controls.maxPolarAngle = under ? Math.PI * 0.9 : Math.PI / 2.15;
      controls.minDistance = under ? 5 : 6;
      controls.maxDistance = under ? 22 : 45;
      if (under) {
        // 아바타 뒤에서 바다 바닥 쪽을 내려다보도록
        camera.position.set(START.스노쿨.x, SWIM_Y + 1.5, START.스노쿨.z + 13);
        controls.target.set(START.스노쿨.x, SWIM_Y - 2, START.스노쿨.z - 5);
      } else if (camera.position.y < 1) {
        camera.position.set(0, 9, 18);
      }
      setSky(sky);
    };
    // 하늘(낮 · 노을 · 밤)에 따라 해변 색을 물들입니다. sea 는 물빛에 곱하는 색(흰색이면 그대로)
    const TINT: Record<Sky, { mix: number; sea: string; sand: string }> = {
      낮: { mix: 0, sea: "#ffffff", sand: "#ffffff" },
      노을: { mix: 0.45, sea: "#e6b49a", sand: "#e8a87c" },
      밤: { mix: 0.65, sea: "#4a6688", sand: "#2b3550" },
    };
    const applyLook = () => {
      const t = TINT[sky];
      seaMat.color.set(t.sea);
      sandMat.color.set(look.sand).lerp(new THREE.Color(t.sand), t.mix);
    };
    const setSky = (s: Sky) => {
      sky = s;
      nightSea.group.visible = s === "밤" && mode !== "스노쿨";
      dolphins.group.visible = mode !== "스노쿨";
      if (mode === "스노쿨") {
        // 물속: 그 바다의 물빛 배경과 안개로 '물속 시야'를 흉내 냅니다(얕고 맑은 바다일수록 멀리 보여요)
        scene.background = new THREE.Color(reef.water);
        scene.fog = new THREE.Fog(reef.fog, ...fogRangeFor(reef.depth));
        sun.intensity = 1.6;
        hemi.intensity = 1.5;
        applyLook();
        return;
      }
      scene.background = new THREE.Color(SKY[s].bg);
      scene.fog = new THREE.Fog(SKY[s].bg, 50, 140);
      sun.intensity = SKY[s].light;
      hemi.intensity = SKY[s].light * 0.7;
      applyLook();
    };
    // 해변을 고르면: 물빛을 다시 칠하고, 풍경 요소를 통째로 바꿉니다
    const setLook = (next: BeachLook) => {
      look = next;
      paintSea(next);
      land.remove(scenery.group);
      scenery.group.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose(); // 버린 풍경의 도형 메모리 돌려주기
      });
      scenery = makeScenery(next.features, next.variant ?? 0);
      land.add(scenery.group);
      placeWorkshop(); // 새 풍경과 겹치지 않게 공방 좌판 자리 다시 고르기
      applyLook();
    };
    // 바다를 고르면: 물속 맵(지형 · 생물 · 물빛)을 새로 짓습니다
    const setReef = (next: SnorkelMap) => {
      if (next === reef) return;
      reef = next;
      const visible = underwater.group.visible;
      scene.remove(underwater.group);
      underwater.dispose();
      underwater = makeUnderwater(reef);
      underwater.group.visible = visible;
      scene.add(underwater.group);
      setSky(sky);
    };
    // 다른 방문자: id 마다 아바타 하나. 받은 위치로 부드럽게 따라 움직입니다
    const visitors = new Map<string, { avatar: ReturnType<typeof makeAvatar>; mode: Mode; target: THREE.Vector3 }>();
    const setOthers = (list: Visitor[]) => {
      const ids = new Set(list.map((v) => v.id));
      for (const [id, v] of visitors) {
        if (!ids.has(id)) {
          scene.remove(v.avatar.root);
          visitors.delete(id);
        }
      }
      for (const v of list) {
        let entry = visitors.get(v.id);
        if (!entry) {
          const avatar = makeAvatar(v.color);
          avatar.root.add(makeLabel(v.name, v.color));
          avatar.root.position.set(v.x, 0, v.z);
          scene.add(avatar.root);
          entry = { avatar, mode: v.mode, target: new THREE.Vector3(v.x, 0, v.z) };
          dressFor(avatar, v.mode);
          visitors.set(v.id, entry);
        }
        if (entry.mode !== v.mode) {
          entry.mode = v.mode;
          dressFor(entry.avatar, v.mode);
        }
        entry.target.set(v.x, 0, v.z);
      }
    };

    // 서핑 '일어서기': 너울 마루가 내 바로 뒤에 왔을 때만 탈 수 있어요
    const standUp = () => {
      if (mode !== "서핑" || riding) return;
      const crest = swellCrestZ(nowT);
      const result = tryCatch(me.root.position.z, crest);
      if (result === "catch") {
        riding = true;
        rideStartZ = me.root.position.z;
        rideWave = swellIndex(nowT);
        spray.burst(me.root.position.clone(), 14, new THREE.Vector3(0, 1.2, -0.5));
      }
      live.current.onWave({ kind: result });
    };

    const setWearing = (on: boolean) => {
      wornNecklace.visible = on;
    };
    const setPractice = (p: PracticeView) => {
      const turned = p.on !== practiceOn;
      practiceOn = p.on;
      practiceField.update(p.handled, p.removed);
      trashGroup.visible = mode === "줍깅" && !p.on;
      markerGroup.visible = mode === "줍깅" && !p.on;
      practiceField.group.visible = mode === "줍깅" && p.on;
      if (mode !== "줍깅") return;
      if (p.on) dressGear(me, p.worn);
      else if (turned) dressFor(me, mode);
    };
    api.current = { setMode, setSky, setLook, setReef, spreadTrash, setOthers, standUp, setFinds, setCrafts: workshop.setCrafts, setWearing, setPractice };
    setWearing(live.current.wearingNecklace);
    setFinds(live.current.eventFind, live.current.leftFinds);
    workshop.setCrafts(live.current.crafts);
    spreadTrash();
    setMode(mode);
    setSky(live.current.sky);
    setLook(live.current.look);
    setOthers(live.current.others);
    setPractice(live.current.practice);

    // 누르기: 쓰레기를 누르면 줍고, 바다 · 모래를 누르면 그쪽으로 이동 (끌기는 둘러보기로 처리)
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downAt: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => (downAt = { x: e.clientX, y: e.clientY });
    const onUp = (e: PointerEvent) => {
      if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return; // 끌었으면 이동 아님
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(pointer, camera);
      // 해녀 숨비를 누르면 대화 (어느 동작에서든)
      if (ray.intersectObject(haenyeo.root, true).length > 0) {
        live.current.onTalk("haenyeo");
        return;
      }
      if (land.visible && ray.intersectObject(keeper.root, true).length > 0) {
        live.current.onTalk("keeper");
        return;
      }
      // 테왁 · 불턱 · 해변 풍경(섬 · 오름 · 등대 …)을 누르면 이름표 (물 위에 있을 때)
      if (land.visible) {
        // 새활용 공방 좌판을 누르면 공방 창
        const shopHit = ray.intersectObject(workshop.group, true)[0]?.object ?? null;
        if (isWorkshop(shopHit)) {
          // 탁자 위 작품을 누르면 그 작품을 크게, 좌판의 다른 곳을 누르면 공방 창
          const craft = craftIdOf(shopHit);
          if (craft) live.current.onViewCraft(craft);
          else live.current.onWorkshop();
          return;
        }
        const thing = ray.intersectObjects([haenyeoTewak, bulteok.group, scenery.group], true)[0];
        const id = thing ? findCreature(thing.object) : null;
        if (id) {
          live.current.onCreature(id);
          return;
        }
      }
      if (mode === "스노쿨") {
        const hits = ray.intersectObjects(underwater.group.children, true);
        const creature = hits.length ? findCreature(hits[0].object) : null;
        if (creature) {
          live.current.onCreature(creature);
          return;
        }
        const bottom = hits.find((h) => h.object === underwater.floor);
        if (bottom) {
          target.set(
            THREE.MathUtils.clamp(bottom.point.x, AREA.minX, AREA.maxX),
            SWIM_Y,
            THREE.MathUtils.clamp(bottom.point.z, AREA.minZ, AREA.maxZ),
          );
        }
        return;
      }
      // 남방큰돌고래를 누르면 이름표 (물 위에 있을 때만)
      if (dolphins.group.visible) {
        const hit = ray.intersectObjects(dolphins.group.children, true)[0];
        const who = hit ? findCreature(hit.object) : null;
        if (who) {
          live.current.onCreature(who);
          return;
        }
      }
      if (mode === "줍깅" && eventFind) {
        // 반짝이는 발견물을 누르면 그쪽으로 걸어가 들여다봐요
        const found = findIdOf(ray.intersectObjects(findsGroup.children, true)[0]?.object ?? null);
        if (found === eventFind) {
          const m = findModels.get(found)!;
          target.set(m.position.x, 0, m.position.z + 0.8);
          live.current.onFind(found);
          return;
        }
      }
      if (mode === "줍깅" && practiceOn) {
        // 연습 물건을 누르면 그 앞으로 걸어가 '어떻게 할까요?'
        const id = practiceIdOf(ray.intersectObjects(practiceField.group.children, true)[0]?.object ?? null);
        if (id) {
          const it = practiceField.group.children.find((c) => c.userData.practiceId === id)!;
          target.set(it.position.x, 0, Math.min(it.position.z + 1, 11.5));
          live.current.onPracticeItem(id);
          return;
        }
      }
      if (mode === "줍깅" && !practiceOn) {
        const hit = ray.intersectObjects(trashGroup.children, true)[0];
        if (hit) {
          // 누른 것이 덧댄 '누르는 자리'여도 쓰레기 본체를 찾습니다
          let obj: THREE.Object3D = hit.object;
          while (obj.parent && obj.parent !== trashGroup) obj = obj.parent;
          target.set(obj.position.x, 0, obj.position.z);
          trashGroup.remove(obj);
          if (obj.userData.marker) markerGroup.remove(obj.userData.marker);
          live.current.onPickTrash(obj.userData.kind as TrashKind);
          return;
        }
      }
      const ground = ray.intersectObjects([sea, sand])[0];
      if (!ground) return;
      const onSea = SEA_MODES.includes(mode);
      // 바다 동작은 바다 안에서만, 모래 동작은 모래 위에서만 움직입니다
      target.set(
        THREE.MathUtils.clamp(ground.point.x, -40, 40),
        0,
        onSea ? THREE.MathUtils.clamp(ground.point.z, -60, -1.5) : THREE.MathUtils.clamp(ground.point.z, 0.5, 14),
      );
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    resize();

    const clock = new THREE.Clock();
    let frame = 0;
    let firstFrame = true;
    const pos = seaGeo.attributes.position;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      nowT = t;

      // 물결 + (서핑 · 요트일 때) 해변으로 밀려오는 큰 너울
      swellAmp += ((SWELL_AMP[mode] ?? 0) - swellAmp) * Math.min(1, dt * 1.5);
      const crest = swellCrestZ(t);
      const wave = (x: number, z: number) =>
        Math.sin(x * 0.25 + t * 1.2) * 0.25 + Math.cos(z * 0.3 + t) * 0.2 + swellHeight(z, crest, swellAmp);
      for (let i = 0; i < pos.count; i++) pos.setY(i, wave(baseY[i * 3], baseY[i * 3 + 2]));
      pos.needsUpdate = true;
      seaGeo.computeVertexNormals(); // 너울 앞면에 그늘이 져야 파도 모양이 보여요

      // 거품: 너울 마루를 따라 하얀 줄이 함께 밀려와요(어디에 파도가 있는지 보이게).
      // 해변 가까이 부서지는 곳에 올수록 진해지고 물보라가 튀어요
      const foamMat = foam.material as THREE.MeshBasicMaterial;
      if (crest !== null && swellAmp > 0.3) {
        foam.position.set(0, swellHeight(crest, crest, swellAmp) * 0.9 + 0.2, crest + 0.9);
        const nearBreak = Math.max(0, (crest - (SWELL.breakZ - 14)) / 14);
        foamMat.opacity = 0.35 + 0.5 * nearBreak;
        if (Math.random() < 0.35 * nearBreak) spray.burst(new THREE.Vector3(-20 + Math.random() * 40, foam.position.y, crest + 1), 1, new THREE.Vector3(0, 1, 0.6), 2);
      } else {
        foamMat.opacity = Math.max(0, foamMat.opacity - dt);
      }

      // 나: 목표 지점으로 걷기(헤엄치기) + 바라보는 방향 돌리기
      const p = me.root.position;
      const toGo = new THREE.Vector3(target.x - p.x, 0, target.z - p.z);
      const speed = mode === "요트" ? 6 : mode === "서핑" ? 4 : 3.5;
      if (riding) {
        // 타는 중: 앞뒤는 너울이 해변 쪽으로 밀어 주고, 좌우만 누른 쪽으로 미끄러져요(카빙)
        const before = p.x;
        p.x += THREE.MathUtils.clamp(target.x - p.x, -1, 1) * 6 * dt;
        const ended = crest === null || swellIndex(t) !== rideWave || crest > SWELL.breakZ - 1.5;
        if (ended) {
          riding = false;
          const meters = Math.abs(p.z - rideStartZ);
          const reachedBreak = crest === null || crest > SWELL.breakZ - 1.5;
          live.current.onWave({ kind: "ride-end", meters, reachedBreak, score: rideScore(meters, reachedBreak) });
          target.set(p.x, 0, START.서핑.z); // 다시 먼바다로 패들링
          spray.burst(p.clone(), 20, new THREE.Vector3(0, 1.4, 0.4));
        } else {
          p.z = crest + 0.9; // 마루 바로 앞, 파도 앞면 위
          me.root.rotation.y = Math.atan2(p.x - before, 0.2); // 해변 쪽을 보며 좌우로 비스듬히
          // 보드 꼬리에서 물보라
          if (Math.random() < 0.6) spray.burst(new THREE.Vector3(p.x, p.y, p.z - 0.8), 2, new THREE.Vector3(-(p.x - before) * 20, 1, -0.6), 2.5);
        }
      } else if (toGo.length() > 0.1) {
        p.addScaledVector(toGo.normalize(), Math.min(speed * dt, toGo.length()));
        me.root.rotation.y = Math.atan2(toGo.x, toGo.z);
        if (mode === "요트" && Math.random() < 0.4) spray.burst(p.clone().add(new THREE.Vector3(0, 0.3, 0)), 1, new THREE.Vector3(0, 0.6, 0), 2); // 뱃머리 물보라
      }
      // 서핑: 너울이 탈 수 있는 자리에 오면 '지금!', 일어서지 않고 지나가면 '놓쳤어요'
      if (mode === "서핑" && !riding && crest !== null) {
        const idx = swellIndex(t);
        const result = tryCatch(p.z, crest);
        if (result === "catch" && announcedWave !== idx) {
          announcedWave = idx;
          live.current.onWave({ kind: "ready" });
        }
        if (result === "late" && announcedWave === idx && missedWave !== idx && rideWave !== idx) {
          missedWave = idx;
          live.current.onWave({ kind: "missed" });
        }
      }
      // 요트: 다음 부표 곁을 지나가면 돈 것으로
      if (mode === "요트") {
        const r = passBuoy(nextBuoy, p.x, p.z);
        if (r.passed) {
          nextBuoy = r.next;
          live.current.onBuoy(nextBuoy, r.lapDone);
          spray.burst(p.clone().add(new THREE.Vector3(0, 0.5, 0)), 16, new THREE.Vector3(0, 1.5, 0), 3);
        }
        buoys.forEach((b) => (b.position.y = wave(b.position.x, b.position.z) - 0.3));
        const nb = buoys[nextBuoy];
        nextRing.position.set(nb.position.x, nb.position.y + 0.4, nb.position.z);
        nextRing.scale.setScalar(1 + Math.sin(t * 4) * 0.12);
      }
      if (mode === "스노쿨") {
        p.y = SWIM_Y + Math.sin(t * 1.5) * 0.15; // 물속에서 둥실둥실
        me.root.rotation.z = 0;
      } else if (SEA_MODES.includes(mode)) {
        let y = wave(p.x, p.z) - (mode === "물질" ? 0.9 : 0);
        if (mode === "물질") {
          // 6초마다 3초 잠수했다가 올라오며 숨비소리
          diveClock += dt;
          const wasUnder = diving;
          diving = diveClock % 6 > 3;
          if (diving) y -= 2.2;
          if (wasUnder && !diving) live.current.onSumbi();
        }
        p.y = y;
        const slope = swellSlope(p.z, crest, swellAmp); // 너울 앞면이면 앞으로 기울어요
        if (mode === "서핑") {
          // 타는 중엔 일어서서(조금 높이) 파도면 따라 앞으로 숙이고, 아니면 보드에 엎드려 패들링(낮게)
          p.y += riding ? 0.15 : -0.35;
          me.root.rotation.x = riding ? THREE.MathUtils.clamp(slope * 0.5, -0.6, 0.6) : 0;
          me.root.rotation.z = riding ? Math.sin(t * 3) * 0.12 : Math.sin(t * 2) * 0.05;
        } else if (mode === "요트") {
          // 너울을 넘을 때 뱃머리가 들렸다 내려가고(앞뒤), 바람에 옆으로 기울어요
          me.root.rotation.x = THREE.MathUtils.clamp(-slope * 0.4, -0.35, 0.35);
          me.root.rotation.z = 0.12 + Math.sin(t * 0.8) * 0.08;
        } else {
          me.root.rotation.x = 0;
          me.root.rotation.z = Math.sin(t * 2) * 0.08;
        }
      } else {
        p.y = toGo.length() > 0.1 ? Math.abs(Math.sin(t * 10)) * 0.15 : 0; // 걸을 때 콩콩
        me.root.rotation.z = 0;
      }

      // 안내 친구들: 해녀는 제자리에서 떠 있고, 줍깅 친구는 모래를 왔다 갔다
      // 해녀는 가끔(약 15% 시간)만 잠수해서, 여행자가 눌러 이야기하기 쉽게 합니다
      haenyeo.root.position.y = wave(8, -14) - 0.9 + (Math.sin(t * 0.5) > 0.88 ? -2 : 0);
      haenyeoMixer?.update(dt); // 해녀 모델의 숨 쉬는 움직임(Idle)
      // 테왁은 해녀가 잠수해도 물 위에 둥실 떠 있어요
      haenyeoTewak.position.y = wave(9.6, -13.6) + 0.15;
      haenyeoTewak.rotation.z = Math.sin(t * 1.6) * 0.15;
      // 풍경 속 움직임(솟는 용천수 …)
      scenery.tickers.forEach((tick) => tick(t));
      // 풍경의 배 · 테우도 물결 따라 출렁
      scenery.floaters.forEach((f, i) => {
        f.position.y = wave(f.position.x, f.position.z) + 0.1;
        f.rotation.z = Math.sin(t * 1.3 + i) * 0.06;
      });
      // 바다 지킴이: 해변을 길게 오가다(순찰) 가끔 멈춰 허리를 숙입니다(쓰레기 줍기)
      const walk = Math.sin(t * 0.15);
      keeper.root.position.x = walk * 9; // 좁은 화면에서도 자주 보이도록 너무 멀리 가지 않게
      keeper.root.position.z = 3 + Math.sin(t * 0.4) * 1.2;
      keeper.root.rotation.y = Math.cos(t * 0.15) > 0 ? Math.PI / 2 : -Math.PI / 2;
      keeper.root.rotation.x = Math.sin(t * 0.9) > 0.85 ? 0.35 : 0;
      keeper.root.position.y = Math.abs(Math.sin(t * 6)) * 0.08;

      // 카메라가 나를 부드럽게 따라옵니다(물멍 중에는 제자리에서 돌기)
      // 다른 방문자: 같은 세상(물 위 / 물속)에 있는 사람만 보이고, 목표 위치로 미끄러지듯 이동
      for (const v of visitors.values()) {
        const root = v.avatar.root;
        root.visible = (v.mode === "스노쿨") === (mode === "스노쿨");
        const dx = v.target.x - root.position.x;
        const dz = v.target.z - root.position.z;
        root.position.x += dx * 0.08;
        root.position.z += dz * 0.08;
        if (Math.hypot(dx, dz) > 0.05) root.rotation.y = Math.atan2(dx, dz);
        root.position.y =
          v.mode === "스노쿨" ? SWIM_Y + Math.sin(t * 1.5) * 0.15
          : SEA_MODES.includes(v.mode) ? wave(root.position.x, root.position.z) - (v.mode === "물질" ? 0.9 : 0)
          : 0;
      }
      live.current.onMove(p.x, p.z);

      if (underwater.group.visible) underwater.update(t, p);
      if (sparkle.group.visible) {
        sparkle.update(t, camera);
        sparkle.group.visible = mode === "줍깅"; // 반짝임은 줍깅할 때만
      } else if (eventFind && mode === "줍깅") sparkle.group.visible = true;
      if (practiceField.group.visible) practiceField.tick(t);
      if (land.visible) {
        bulteok.update(t);
        workshop.update(t);
      }
      spray.update(dt);
      if (nightSea.group.visible) nightSea.update(t);
      if (dolphins.group.visible) dolphins.update(t);
      if (mode === "스노쿨") controls.target.lerp(new THREE.Vector3(p.x, SWIM_Y - 2, p.z - 5), 0.05);
      else if (mode !== "물멍") controls.target.lerp(new THREE.Vector3(p.x, 0, p.z - 2), 0.05);
      controls.update();
      renderer.render(scene, camera);
      if (firstFrame) {
        firstFrame = false;
        live.current.onReady();
      }
    };
    tick();

    return () => {
      disposed = true; // 늦게 도착한 해녀 모델을 지운 장면에 붙이지 않게
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      controls.dispose();
      renderer.dispose();
      box.removeChild(renderer.domElement);
      api.current = null;
    };
  }, []);

  useEffect(() => api.current?.setMode(props.mode), [props.mode]);
  useEffect(() => api.current?.setSky(props.sky), [props.sky]);
  useEffect(() => api.current?.setLook(props.look), [props.look]);
  useEffect(() => api.current?.setReef(props.snorkel), [props.snorkel]);
  useEffect(() => api.current?.setOthers(props.others), [props.others]);
  useEffect(() => {
    if (props.trashRound > 0) api.current?.spreadTrash();
  }, [props.trashRound]);
  useEffect(() => {
    if (props.surfTry > 0) api.current?.standUp();
  }, [props.surfTry]);
  useEffect(() => api.current?.setFinds(props.eventFind, props.leftFinds), [props.eventFind, props.leftFinds]);
  useEffect(() => api.current?.setCrafts(props.crafts), [props.crafts]);
  useEffect(() => api.current?.setWearing(props.wearingNecklace), [props.wearingNecklace]);
  useEffect(() => api.current?.setPractice(props.practice), [props.practice]);

  return <div ref={boxRef} className="absolute inset-0 touch-none" aria-label="3D 바다 장면" role="img" />;
}
