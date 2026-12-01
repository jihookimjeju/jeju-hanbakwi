"use client";

// 바당마당 장면 (three.js). 바다(z<0) · 모래(z>0) · 오름 · 현무암 · 아바타 · 쓰레기를 그립니다.
// 고른 해변의 실제 사진에서 뽑은 색으로 바다와 모래를 칠합니다.
// 화면 상태(동작, 하늘)는 props 로 받고, 일어난 일(쓰레기 주움, 숨비소리)은 콜백으로 알립니다.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sampleColors, TRASH_KINDS, type TrashKind } from "@/lib/coast";
import type { Visitor } from "@/lib/presence";
import { dressFor, dressKeeper, makeAvatar, makeLabel, makeTrash, type Mode } from "./avatar";
import { makeDolphins, makeSquidBoats } from "./nightsea";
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
  서핑: new THREE.Vector3(4, 0, -12),
  요트: new THREE.Vector3(-6, 0, -20),
  스노쿨: new THREE.Vector3(0, SWIM_Y, -18),
};
const UNDERWATER = { bg: "#0b5674", fog: "#0e6f8e" };

interface Props {
  mode: Mode;
  sky: Sky;
  showOreum: boolean; // 성산일출봉 · 산방산처럼 바다 옆 오름이 보이는 곳
  photoUrl: string | null; // 그 해변의 실제 사진 (없으면 배경막 없이 기본 색)
  trashRound: number; // 이 값이 바뀌면 쓰레기를 새로 뿌립니다
  onPickTrash: (kind: TrashKind) => void;
  onSumbi: () => void; // 물질하다 물 위로 올라와 숨비소리를 낼 때
  onTalk: (who: "haenyeo" | "keeper") => void; // 해녀 숨비나 바다 지킴이를 눌렀을 때
  onCreature: (id: string) => void; // 스노쿨 중 바다속 생물을 눌렀을 때
  others: Visitor[]; // 같은 해변에 지금 접속한 다른 방문자
  onMove: (x: number, z: number) => void; // 내 위치(실시간으로 다른 방문자에게 보냄)
  onReady: () => void;
  onError: () => void;
}

export function SeaScene(props: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const live = useRef(props); // 그리기 반복(requestAnimationFrame) 안에서 항상 최신 props 를 읽기 위해
  const api = useRef<{
    setMode: (m: Mode) => void;
    setSky: (s: Sky) => void;
    setOreum: (v: boolean) => void;
    setPhoto: (url: string | null) => void;
    spreadTrash: () => void;
    setOthers: (list: Visitor[]) => void;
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
    const seaGeo = new THREE.PlaneGeometry(160, 90, 80, 45);
    seaGeo.rotateX(-Math.PI / 2);
    seaGeo.translate(0, 0, -45);
    // 양면(DoubleSide): 스노쿨로 물속에 들어가면 수면을 아래에서 올려다보게 되므로
    const seaMat = new THREE.MeshStandardMaterial({ color: SKY.낮.sea, roughness: 0.25, metalness: 0.1, flatShading: true, side: THREE.DoubleSide });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    const baseY = Float32Array.from(seaGeo.attributes.position.array);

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

    // 바다 옆 오름(분화구 모양)
    const oreum = new THREE.Mesh(new THREE.CylinderGeometry(9, 16, 12, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#5b7f4a", flatShading: true, side: THREE.DoubleSide }));
    oreum.position.set(-34, 5, -58);

    // 말 모양 등대 대신 쓴 단순한 등대
    const lighthouse = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 5, 12), new THREE.MeshStandardMaterial({ color: "#ffffff" }));
    tower.position.y = 2.5;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.8, 12), new THREE.MeshStandardMaterial({ color: "#ef4444" }));
    top.position.y = 5.3;
    lighthouse.add(tower, top);
    lighthouse.position.set(20, 0, -6);
    scene.add(oreum);

    // 제주 바다 풍경 더하기: 밤에만 보이는 한치배 불빛 · 달 · 별, 가끔 뛰어오르는 남방큰돌고래
    const nightSea = makeSquidBoats();
    const dolphins = makeDolphins();
    scene.add(nightSea.group, dolphins.group);
    land.add(lighthouse);

    // 스노쿨 모드의 바다속 (평소에는 숨김)
    const underwater = makeUnderwater();
    underwater.group.visible = false;
    scene.add(underwater.group);

    // 고른 해변 사진에서 뽑은 바다 · 모래 색 (사진 자체는 3D 에 걸지 않고, 화면 왼쪽 위 카드로만 보여 줍니다)
    let photoColors: { sea: string | null; sand: string | null } = { sea: null, sand: null };
    let sky: Sky = live.current.sky;

    // 나(아바타) + 안내 친구 둘(가상의 캐릭터)
    const me = makeAvatar("#f26b1d");
    me.root.add(makeLabel("나", "#f26b1d"));
    const haenyeo = makeAvatar("#1f2430");
    haenyeo.cap.visible = true;
    haenyeo.root.add(makeLabel("해녀 숨비", "#0f766e"));
    dressFor(haenyeo, "물질");
    haenyeo.root.position.set(8, 0, -14);
    // 바다 지킴이: 모래사장을 따라 오가며 쓰레기를 살피는 가상의 캐릭터
    const keeper = makeAvatar("#2f9e5b");
    keeper.root.add(makeLabel("바다 지킴이", "#2f9e5b"));
    dressKeeper(keeper);
    keeper.root.position.set(-6, 0, 9);
    scene.add(me.root, haenyeo.root);
    land.add(keeper.root);

    // 쓰레기
    const trashGroup = new THREE.Group();
    land.add(trashGroup);
    const spreadTrash = () => {
      trashGroup.clear();
      for (let i = 0; i < 8; i++) {
        const t = makeTrash(TRASH_KINDS[i % TRASH_KINDS.length]);
        t.position.x = -16 + Math.random() * 32;
        t.position.z = 1.5 + Math.random() * 10;
        t.rotation.y = Math.random() * Math.PI;
        trashGroup.add(t);
      }
    };

    // 움직임 상태
    let mode: Mode = live.current.mode;
    const target = START[mode].clone();
    let diveClock = 0;
    let diving = false; // 물질 중 지금 잠수해 있는지

    const setMode = (m: Mode) => {
      mode = m;
      dressFor(me, m);
      me.root.position.copy(START[m]);
      target.copy(START[m]);
      trashGroup.visible = m === "줍깅";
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
    // 하늘(낮 · 노을 · 밤)과 사진에서 뽑은 색을 섞어 바다 · 모래 색을 정합니다
    const TINT: Record<Sky, { mix: number; sand: string }> = {
      낮: { mix: 0, sand: "#ffffff" },
      노을: { mix: 0.45, sand: "#e8a87c" },
      밤: { mix: 0.65, sand: "#2b3550" },
    };
    const applyLook = () => {
      const t = TINT[sky];
      // 사진 색은 그늘 · 젖은 모래 때문에 어둡게 나오기 쉬워서 기본 색 쪽으로 조금 밝혀 씁니다
      const sea = new THREE.Color(photoColors.sea ?? SKY.낮.sea).lerp(new THREE.Color(SKY.낮.sea), 0.25);
      const sandColor = new THREE.Color(photoColors.sand ?? "#efe3c8").lerp(new THREE.Color("#f3e7cf"), 0.4);
      seaMat.color.copy(sea).lerp(new THREE.Color(SKY[sky].sea), t.mix);
      sandMat.color.copy(sandColor).lerp(new THREE.Color(t.sand), t.mix);
    };
    const setSky = (s: Sky) => {
      sky = s;
      nightSea.group.visible = s === "밤" && mode !== "스노쿨";
      dolphins.group.visible = mode !== "스노쿨";
      if (mode === "스노쿨") {
        // 물속: 짙은 바다색 배경과 가까운 안개로 '물속 시야'를 흉내 냅니다
        scene.background = new THREE.Color(UNDERWATER.bg);
        scene.fog = new THREE.Fog(UNDERWATER.fog, 4, 40);
        sun.intensity = 1.2;
        hemi.intensity = 1.1;
        applyLook();
        return;
      }
      scene.background = new THREE.Color(SKY[s].bg);
      scene.fog = new THREE.Fog(SKY[s].bg, 50, 140);
      sun.intensity = SKY[s].light;
      hemi.intensity = SKY[s].light * 0.7;
      applyLook();
    };
    const setPhoto = (url: string | null) => {
      photoColors = { sea: null, sand: null };
      applyLook();
      if (!url) return;
      // 사진을 작게 그려 픽셀을 읽고 바다 · 모래 색을 뽑습니다 (같은 사이트의 사진이라 읽을 수 있음)
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 64;
        canvas.height = 48;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 64, 48);
        photoColors = sampleColors(ctx.getImageData(0, 0, 64, 48).data, 64);
        applyLook();
      };
      img.src = url;
    };
    const setOreum = (v: boolean) => {
      oreum.visible = v;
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

    api.current = { setMode, setSky, setOreum, setPhoto, spreadTrash, setOthers };
    spreadTrash();
    setMode(mode);
    setSky(live.current.sky);
    setOreum(live.current.showOreum);
    setPhoto(live.current.photoUrl);
    setOthers(live.current.others);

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
      if (mode === "줍깅") {
        const hit = ray.intersectObjects(trashGroup.children)[0];
        if (hit) {
          const obj = hit.object;
          target.set(obj.position.x, 0, obj.position.z);
          trashGroup.remove(obj);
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

      // 물결
      for (let i = 0; i < pos.count; i++) {
        const x = baseY[i * 3];
        const z = baseY[i * 3 + 2];
        pos.setY(i, Math.sin(x * 0.25 + t * 1.2) * 0.25 + Math.cos(z * 0.3 + t) * 0.2);
      }
      pos.needsUpdate = true;
      const wave = (x: number, z: number) => Math.sin(x * 0.25 + t * 1.2) * 0.25 + Math.cos(z * 0.3 + t) * 0.2;

      // 나: 목표 지점으로 걷기(헤엄치기) + 바라보는 방향 돌리기
      const p = me.root.position;
      const toGo = new THREE.Vector3(target.x - p.x, 0, target.z - p.z);
      const speed = mode === "요트" ? 6 : mode === "서핑" ? 7 : 3.5;
      if (toGo.length() > 0.1) {
        p.addScaledVector(toGo.normalize(), Math.min(speed * dt, toGo.length()));
        me.root.rotation.y = Math.atan2(toGo.x, toGo.z);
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
        me.root.rotation.z = Math.sin(t * 2) * 0.08;
      } else {
        p.y = toGo.length() > 0.1 ? Math.abs(Math.sin(t * 10)) * 0.15 : 0; // 걸을 때 콩콩
        me.root.rotation.z = 0;
      }

      // 안내 친구들: 해녀는 제자리에서 떠 있고, 줍깅 친구는 모래를 왔다 갔다
      // 해녀는 가끔(약 15% 시간)만 잠수해서, 여행자가 눌러 이야기하기 쉽게 합니다
      haenyeo.root.position.y = wave(8, -14) - 0.9 + (Math.sin(t * 0.5) > 0.88 ? -2 : 0);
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

      if (underwater.group.visible) underwater.update(t);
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
  useEffect(() => api.current?.setOreum(props.showOreum), [props.showOreum]);
  useEffect(() => api.current?.setPhoto(props.photoUrl), [props.photoUrl]);
  useEffect(() => api.current?.setOthers(props.others), [props.others]);
  useEffect(() => {
    if (props.trashRound > 0) api.current?.spreadTrash();
  }, [props.trashRound]);

  return <div ref={boxRef} className="absolute inset-0 touch-none" aria-label="3D 바다 장면" role="img" />;
}
