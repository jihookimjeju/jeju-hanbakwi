import { describe, expect, it } from "vitest";
import { DROP_OFF, KEEPER_TALKS, SAND_STEPS, SORT_GUIDE } from "./cleanup";

describe("해안쓰레기 줍는 법", () => {
  it("모래 해변 방법과 분리 기준이 비어 있지 않다", () => {
    expect(SAND_STEPS.length).toBeGreaterThanOrEqual(5);
    expect(SORT_GUIDE.map((s) => s.bin)).toContain("어구");
  });

  it("버리는 요일 · 시간을 지어내지 않는다", () => {
    const all = [...DROP_OFF, ...KEEPER_TALKS.map((t) => t.main)].join(" ");
    expect(all).not.toMatch(/[월화수목금토일]요일에|\d+시/);
  });

  it("바다 지킴이 질문은 서로 다르다", () => {
    expect(new Set(KEEPER_TALKS.map((t) => t.q)).size).toBe(KEEPER_TALKS.length);
  });
});
