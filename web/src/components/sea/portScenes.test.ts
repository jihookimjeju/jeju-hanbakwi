// 포구 15곳이 서로 비슷해 보이지 않는지 확인합니다: 풍경 부품이 겹쳐도 구도(좌우 · 길이 · 배 수 · 먼 풍경)가 달라야 해요.
import { describe, expect, it } from "vitest";
import { BEACH_LOOKS } from "@/lib/beach-look";
import { COAST_SPOTS } from "@/lib/coast-data";
import { makeScenery } from "./scenery";

/** 풍경 묶음마다 자리(x, z)와 부품 수를 적어 둔 모양 지문 */
function shape(id: string) {
  const look = BEACH_LOOKS[id];
  const s = makeScenery(look.features, look.variant ?? 0);
  return s.group.children
    .map((part) => `${part.userData.creature}:${part.children.length}:${part.children.slice(0, 6).map((c) => `${Math.round(c.position.x)},${Math.round(c.position.z)}`).join("/")}`)
    .join("|");
}

describe("포구마다 다른 장면", () => {
  const ports = COAST_SPOTS.filter((s) => s.kind === "포구").map((s) => s.id);

  it("포구 풍경 모양(자리 · 부품 수)이 서로 모두 다르다", () => {
    const shapes = ports.map(shape);
    expect(new Set(shapes).size).toBe(ports.length);
  });

  it("같은 방파제 · 고깃배 풍경도 구도 번호가 다르면 좌우 · 길이가 달라진다", () => {
    const a = makeScenery(["방파제 · 빨간 등대", "고깃배"], 0);
    const b = makeScenery(["방파제 · 빨간 등대", "고깃배"], 1);
    const firstX = (sc: ReturnType<typeof makeScenery>) => sc.group.children[0].children[0].position.x;
    expect(Math.sign(firstX(a))).toBe(-Math.sign(firstX(b)));
  });

  it("포구마다 구도 번호가 따로 있다", () => {
    // 처음 16곳(신도 · 도두)은 예전 구도 그대로 두고, 새로 더한 포구 15곳에 번호를 줬어요
    const added = COAST_SPOTS.slice(16).filter((s) => s.kind === "포구").map((s) => s.id);
    const variants = added.map((id) => BEACH_LOOKS[id].variant);
    expect(added).toHaveLength(15);
    expect(variants.every((v) => typeof v === "number")).toBe(true);
    expect(new Set(variants).size).toBe(added.length);
  });
});
