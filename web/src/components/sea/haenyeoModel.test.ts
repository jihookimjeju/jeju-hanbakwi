import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { fitToHeight, HAENYEO_HEIGHT } from "./haenyeoModel";

describe("해녀 모델 크기 맞추기", () => {
  it("키를 아바타와 같게, 발은 바닥(y=0)에", () => {
    // 키 1.2, 바닥이 y=-0.3 인 모델처럼
    const model = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.5));
    body.position.y = 0.3;
    model.add(body);
    fitToHeight(model);
    const box = new THREE.Box3().setFromObject(model);
    expect(box.max.y - box.min.y).toBeCloseTo(HAENYEO_HEIGHT, 5);
    expect(box.min.y).toBeCloseTo(0, 5);
  });

  it("크기가 없는 모델은 그대로 둔다", () => {
    const model = new THREE.Group();
    fitToHeight(model);
    expect(model.scale.x).toBe(1);
  });
});
