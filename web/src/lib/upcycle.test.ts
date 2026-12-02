import { describe, expect, it } from "vitest";
import { BEACH_FINDS } from "./beachcombing";
import { canMake, craftById, CRAFTS, make, materialFromTrash, MATERIALS, needsText, NO_MATERIALS } from "./upcycle";

describe("새활용 공방", () => {
  it("재료는 가져가도 되는 것뿐: 바다유리 · 밧줄 · 병뚜껑 (조개 · 몽돌은 아님)", () => {
    expect(MATERIALS).toEqual(["바다유리", "밧줄", "병뚜껑"]);
    const keepable = BEACH_FINDS.filter((f) => f.keep).map((f) => f.name);
    expect(keepable).toEqual(["바다유리"]);
  });

  it("줍깅 쓰레기 중 밧줄 · 페트병만 재료가 된다", () => {
    expect(materialFromTrash("밧줄")).toBe("밧줄");
    expect(materialFromTrash("외국 글자 페트병")).toBe("병뚜껑");
    expect(materialFromTrash("스티로폼 부표")).toBeNull();
    expect(materialFromTrash("담배꽁초")).toBeNull();
  });

  it("재료가 모자라면 못 만들고, 만들면 쓴 만큼 줄어든다", () => {
    const necklace = craftById("necklace")!;
    expect(canMake(necklace, NO_MATERIALS)).toBe(false);
    expect(make(necklace, NO_MATERIALS)).toBeNull();
    const have = { 바다유리: 2, 밧줄: 1, 병뚜껑: 0 };
    expect(make(necklace, have)).toEqual({ 바다유리: 1, 밧줄: 0, 병뚜껑: 0 });
    expect(have.바다유리).toBe(2); // 원래 값은 그대로
  });

  it("작품마다 이름 · 재료 · 만드는 방법이 있다", () => {
    for (const c of CRAFTS) {
      expect(c.how).not.toBe("");
      expect(needsText(c)).not.toBe("");
    }
    expect(needsText(craftById("suncatcher")!)).toBe("💎 바다유리 2");
  });
});
