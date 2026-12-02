"use client";

// 작품 크게 보기 창: 만든 작품을 작은 3D 무대에 올려 천천히 돌려 보여 줘요. 끌어서 직접 돌려 볼 수도 있어요.
// 작품 모양은 공방 탁자와 같은 것(workshop3d.ts)을 써요.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { X } from "lucide-react";
import { craftById, needsText } from "@/lib/upcycle";
import { makeCraftModel, swayDangles } from "./workshop3d";

export function CraftViewer({
  craftId,
  onClose,
  wearing,
  onToggleWear,
}: {
  craftId: string;
  onClose: () => void;
  wearing?: boolean; // 목걸이일 때: 지금 목에 걸고 있는지
  onToggleWear?: () => void; // 목걸이일 때: 걸기 · 빼기
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const craft = craftById(craftId);

  useEffect(() => {
    const box = boxRef.current;
    const model = makeCraftModel(craftId);
    if (!box || !model) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // WebGL 이 안 되면 글 설명만 보여 줘요
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0.9, 3.2);
    scene.add(new THREE.HemisphereLight("#ffffff", "#e7d9b8", 1.3));
    const sun = new THREE.DirectionalLight("#ffffff", 1.6);
    sun.position.set(2, 3, 2);
    scene.add(sun);

    // 모래빛 받침 + 작품 (작품을 받침 가운데로 맞추고 크게)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 0.12, 40), new THREE.MeshStandardMaterial({ color: "#efe3c8" }));
    base.position.y = -0.06;
    scene.add(base);
    model.scale.setScalar(1.8);
    const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    const holder = new THREE.Group();
    holder.add(model);
    scene.add(holder);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, size.y / 2, 0);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 1.5;
    controls.maxDistance = 6;
    controls.autoRotate = true; // 가만히 두면 천천히 돌아요
    controls.autoRotateSpeed = 2;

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
    const tick = () => {
      frame = requestAnimationFrame(tick);
      swayDangles(holder, clock.getElapsedTime());
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
      box.removeChild(renderer.domElement);
    };
  }, [craftId]);

  if (!craft) return null;
  return (
    <div role="dialog" aria-label={`${craft.name} 크게 보기`} className="absolute inset-0 z-20 grid place-items-center bg-ink/60 p-4">
      <figure className="w-full max-w-sm space-y-2 rounded-card bg-white p-4 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <p className="text-base font-bold">{craft.emoji} {craft.name}</p>
          <button type="button" onClick={onClose} aria-label="닫기" className="rounded-full p-1 hover:bg-mist">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div ref={boxRef} className="aspect-square w-full touch-none overflow-hidden rounded-xl bg-gradient-to-b from-[#dff1f7] to-[#f6efdc]" />
        <figcaption className="space-y-1 text-sm">
          <p className="text-xs text-muted">끌어서 돌려 보고, 두 손가락이나 휠로 가까이 볼 수 있어요.</p>
          <p className="text-xs text-secondary">쓴 재료: {needsText(craft)}</p>
          <p>🛠️ {craft.how}</p>
          {craftId === "necklace" && onToggleWear && (
            <button
              type="button"
              onClick={onToggleWear}
              className={`mt-1 w-full rounded-pill py-2 text-sm font-semibold ${wearing ? "border border-line text-ink" : "bg-primary text-white"}`}
            >
              {wearing ? "목걸이 빼기" : "📿 목에 걸기"}
            </button>
          )}
          {craftId === "necklace" && wearing && <p className="text-center text-xs text-leaf">지금 목에 걸고 있어요. 창을 닫으면 아바타에서 볼 수 있어요.</p>}
        </figcaption>
      </figure>
    </div>
  );
}
