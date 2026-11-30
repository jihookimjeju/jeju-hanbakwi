import { describe, expect, it } from "vitest";
import { CLEANUP_GROUPS, DROP_OFF, KEEPER_TALKS, SAND_STEPS, SORT_GUIDE } from "./cleanup";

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

describe("함께 줍는 단체", () => {
  it("단체마다 공식 인스타그램 주소와 참여 안내가 있다", () => {
    expect(CLEANUP_GROUPS.map((g) => g.name)).toEqual(["디프다 제주", "세이브제주바다"]);
    for (const g of CLEANUP_GROUPS) {
      expect(g.instagram).toMatch(/^https:\/\/www\.instagram\.com\/[a-z_]+\/$/);
      expect(g.join).toContain("공지");
    }
  });

  it("모임 날짜를 지어내지 않는다", () => {
    const all = CLEANUP_GROUPS.map((g) => g.intro + g.join).join(" ");
    expect(all).not.toMatch(/\d+월\s*\d+일|매주|매달/);
  });
});
