// 해녀 숨비의 3D 모델(public/models/haenyeo.glb)을 불러와 장면의 아바타 크기에 맞춥니다.
// 불러오지 못하면(파일 없음 · 느린 인터넷) 부르는 쪽이 동글동글한 아바타를 그대로 씁니다.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const HAENYEO_MODEL_URL = "/models/haenyeo.glb";
/** 다른 아바타(makeAvatar)와 같은 키 — 머리 꼭대기까지 약 2.15 */
export const HAENYEO_HEIGHT = 2.15;

/** 모델의 키를 height 에 맞추고, 발이 y=0 에 오도록 올립니다. (모델마다 크기 · 원점이 달라서) */
export function fitToHeight(model: THREE.Object3D, height = HAENYEO_HEIGHT): void {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.max.y - box.min.y;
  if (size <= 0) return;
  const s = height / size;
  model.scale.multiplyScalar(s);
  model.position.y -= box.min.y * s;
}

/** 모델을 불러와 크기를 맞추고, 'Idle' 움직임을 틀어 둔 mixer 와 함께 돌려줍니다. */
export async function loadHaenyeoModel(url = HAENYEO_MODEL_URL) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;
  fitToHeight(model);
  const mixer = new THREE.AnimationMixer(model);
  const idle = gltf.animations.find((a) => a.name === "Idle") ?? gltf.animations[0];
  if (idle) mixer.clipAction(idle).play();
  return { model, mixer };
}
