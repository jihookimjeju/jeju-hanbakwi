"use client";

// 첫 화면 '바당 미리 보기' 칸의 움직이는 3D 그림. 누를 수 있는 것은 없고 보기만 하는 장식 그림입니다.
// 바위에서 '나'가 바다로 풍덩 → 물보라 · 물결 고리 · "풍덩!" 글자. 해녀는 테왁과 함께 둥둥, 바다 지킴이는 모래사장을 오갑니다.
// - 움직임 줄이기(prefers-reduced-motion)를 켠 사람에게는 한 장면만 그려 멈춰 둡니다.
// - 화면에서 안 보일 때는 그리기를 멈춰 배터리를 아낍니다.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { jumperAt, WATER } from "@/lib/hero";
import { dressFor, dressKeeper, makeAvatar, makeLabel } from "./avatar";

export function HeroSea() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // WebGL 이 안 되면 그리지 않고, 뒤에 깔린 하늘색 그라데이션 바탕만 보입니다
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#bfe9f2", 30, 70);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    // 위쪽은 제목 글자가 덮으므로, 카메라가 조금 위를 보게 해 캐릭터들이 그림 아래쪽에 오도록
    camera.position.set(0.4, 3.2, 11);
    const LOOK = new THREE.Vector3(0.4, 2.1, 0);
    camera.lookAt(LOOK);

    scene.add(new THREE.HemisphereLight("#ffffff", "#e9d8b0", 1.3));
    const sunLight = new THREE.DirectionalLight("#fff4e0", 1.6);
    sunLight.position.set(8, 12, 6);
    scene.add(sunLight);

    // 해와 하늘
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: "#ffd27a", fog: false }));
    sun.position.set(11, 9, -30);
    scene.add(sun);

    // 바다: 꼭짓점을 움직여 출렁이는 물결
    const seaGeo = new THREE.PlaneGeometry(80, 70, 70, 50).rotateX(-Math.PI / 2);
    seaGeo.translate(0, 0, -10); // 카메라 앞까지 바다가 오도록 길게
    const base = Float32Array.from(seaGeo.attributes.position.array);
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: "#16a5b8", roughness: 0.2, metalness: 0.1, flatShading: true }));
    scene.add(sea);

    // 오른쪽 앞 모래사장과 현무암 바위
    const sand = new THREE.Mesh(new THREE.CircleGeometry(6, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#f1e4c6" }));
    // 모래사장은 '나'가 떨어지는 바다 지점과 겹치지 않게 오른쪽 앞으로
    sand.position.set(5.6, 0.05, 5);
    sand.scale.set(0.9, 1, 0.5);
    const rockMat = new THREE.MeshStandardMaterial({ color: "#33343b", roughness: 1, flatShading: true });
    const jumpRock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3), rockMat);
    jumpRock.position.set(-2.6, 0, 1.5);
    const rock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8), rockMat);
    rock2.position.set(-4.3, 0, 2.6);
    const rock3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6), rockMat);
    rock3.position.set(2.2, 0.1, 3.6);
    scene.add(sand, jumpRock, rock2, rock3);

    // 멀리 보이는 분화구 오름 (성산일출봉 느낌)
    const oreum = new THREE.Mesh(
      new THREE.CylinderGeometry(4, 7.5, 5, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: "#5f8a4c", flatShading: true, side: THREE.DoubleSide }),
    );
    oreum.position.set(-9, 2, -24);
    scene.add(oreum);

    // 캐릭터: 나(주황) · 해녀 숨비 · 바다 지킴이
    const me = makeAvatar("#f26b1d");
    const meLabel = makeLabel("나", "#f26b1d");
    me.root.add(meLabel);
    const haenyeo = makeAvatar("#1f2430");
    dressFor(haenyeo, "물질");
    haenyeo.root.add(makeLabel("해녀 숨비", "#0a7fa6"));
    haenyeo.root.position.set(1.7, 0, -1.2);
    const keeper = makeAvatar("#2f9e5b");
    dressKeeper(keeper);
    keeper.root.add(makeLabel("바다 지킴이", "#2f9e5b"));
    keeper.root.position.set(4.2, 0, 4.6);
    scene.add(me.root, haenyeo.root, keeper.root);

    // 물보라 알갱이 · 물결 고리 · "풍덩!" 글자
    const dropMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true });
    const drops = Array.from({ length: 36 }, () => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), dropMat);
      m.visible = false;
      scene.add(m);
      return { mesh: m, v: new THREE.Vector3() };
    });
    const ringMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40).rotateX(-Math.PI / 2), ringMat);
    ring.position.set(WATER.x, 0.05, WATER.z);
    ring.visible = false;
    const pung = makeLabel("풍덩!", "#0a7fa6");
    pung.scale.set(2.6, 0.65, 1);
    pung.visible = false;
    scene.add(ring, pung);
    let splashAge = 99; // 물보라가 터진 뒤 지난 시간

    // 갈매기 두 마리 (V 모양)
    const gullMat = new THREE.LineBasicMaterial({ color: "#334155" });
    const gulls = [0, 1].map((i) => {
      const g = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.4, 0.15, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.4, 0.15, 0)]), gullMat);
      g.position.set(-8 + i * 3, 6 + i, -8);
      scene.add(g);
      return g;
    });

    const resize = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      // 좁은 화면(휴대폰)에서는 조금 뒤로 물러나 세 캐릭터가 다 보이게
      camera.position.z = w < 520 ? 15.5 : 11;
      camera.lookAt(LOOK);
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    resize();

    const pos = seaGeo.attributes.position;
    let prev = 0;
    const draw = (t: number, dt: number) => {
      // 출렁이는 바다
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3];
        const z = base[i * 3 + 2];
        pos.setY(i, Math.sin(x * 0.35 + t * 1.6) * 0.22 + Math.cos(z * 0.4 + t * 1.2) * 0.18);
      }
      pos.needsUpdate = true;

      // 나: 바위 → 풍덩 → 둥둥 → 다시 바위
      const j = jumperAt(t, prev);
      me.root.position.set(j.pos.x, j.pos.y, j.pos.z);
      me.root.rotation.z = j.phase === "jump" ? -0.6 : 0;
      me.root.rotation.y = j.phase === "climb" ? -2.2 : 0.9;
      if (j.splash) {
        splashAge = 0;
        for (const d of drops) {
          d.mesh.position.set(WATER.x, 0.1, WATER.z);
          const a = Math.random() * Math.PI * 2;
          const s = 1.5 + Math.random() * 2.5;
          d.v.set(Math.cos(a) * s * 0.6, 3 + Math.random() * 3.5, Math.sin(a) * s * 0.6);
          d.mesh.visible = true;
        }
      }
      splashAge += dt;
      const life = 1.4;
      const fade = Math.max(0, 1 - splashAge / life);
      dropMat.opacity = fade;
      for (const d of drops) {
        if (!d.mesh.visible) continue;
        d.v.y -= 9.8 * dt;
        d.mesh.position.addScaledVector(d.v, dt);
        if (d.mesh.position.y < -0.3 || fade === 0) d.mesh.visible = false;
      }
      ring.visible = fade > 0;
      ring.scale.setScalar(1 + splashAge * 3);
      ringMat.opacity = fade * 0.8;
      pung.visible = splashAge < 1.1;
      pung.position.set(WATER.x + 0.4, 2.2 + splashAge * 0.8, WATER.z);

      // 해녀: 테왁 옆에서 둥둥, 가끔 잠수
      const dive = Math.sin(t * 0.7) > 0.8 ? -1.6 : 0;
      haenyeo.root.position.y = -0.45 + Math.sin(t * 1.6) * 0.12 + dive; // 어깨까지 보이게
      // 바다 지킴이: 모래사장을 오가며 가끔 허리 숙이기
      keeper.root.position.x = 4.2 + Math.sin(t * 0.4) * 1.1;
      keeper.root.rotation.y = Math.cos(t * 0.4) > 0 ? Math.PI / 2 - 0.4 : -Math.PI / 2 - 0.4;
      keeper.root.rotation.x = Math.sin(t * 1.1) > 0.85 ? 0.35 : 0;
      // 갈매기
      gulls.forEach((g, i) => {
        g.position.x = ((t * 1.2 + i * 6) % 26) - 13;
        g.position.y = 6 + i + Math.sin(t * 2 + i) * 0.2;
      });

      prev = t;
      renderer.render(scene, camera);
    };

    // 움직임 줄이기를 원하면 한 장면(물보라가 튀는 순간)만 그려 둡니다
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = true;
    const clock = new THREE.Clock();
    if (reduce) {
      draw(1.69, 0);
      draw(1.75, 0.06);
    } else {
      const tick = () => {
        frame = requestAnimationFrame(tick);
        const dt = Math.min(clock.getDelta(), 0.05);
        if (visible) draw(clock.elapsedTime, dt);
      };
      tick();
    }
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(box);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      seen.disconnect();
      renderer.dispose();
      box.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label="3D 그림: 바위에서 바다로 풍덩 뛰어드는 나, 테왁과 함께 떠 있는 해녀, 모래사장을 걷는 바다 지킴이"
      className="absolute inset-0"
    />
  );
}
