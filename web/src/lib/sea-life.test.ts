import { describe, expect, it } from "vitest";
import { CREATURES } from "./haenyeo";
import { LIFE_GROUPS, lifeByGroup, lifeById, NIGHT_SQUID, SEA_LIFE } from "./sea-life";

describe("제주 바다 생물 도감", () => {
  it("id 가 겹치지 않고, 모두 무리 · 설명 · 만나면 팁이 있다", () => {
    expect(new Set(SEA_LIFE.map((l) => l.id)).size).toBe(SEA_LIFE.length);
    for (const l of SEA_LIFE) {
      expect(LIFE_GROUPS).toContain(l.group);
      expect(l.what).not.toBe("");
      expect(l.tip).not.toBe("");
    }
  });

  it("무리로 거르기, 전체는 그대로", () => {
    expect(lifeByGroup("전체")).toHaveLength(SEA_LIFE.length);
    expect(lifeByGroup("바닥 생물").every((l) => l.group === "바닥 생물")).toBe(true);
    for (const g of LIFE_GROUPS) expect(lifeByGroup(g).length).toBeGreaterThan(0);
  });

  it("스노쿨에서 누를 수 있는 생물과 3D 돌고래는 모두 도감에 있다", () => {
    for (const c of CREATURES) expect(lifeById(c.id)).not.toBeNull();
    expect(lifeById("dolphin")?.name).toBe("남방큰돌고래");
    expect(lifeById("없음")).toBeNull();
  });

  it("생물 수 · 날짜 같은 숫자를 지어내지 않는다", () => {
    const all = [...SEA_LIFE.map((l) => l.what + l.tip), ...NIGHT_SQUID.body, NIGHT_SQUID.note].join(" ");
    expect(all).not.toMatch(/\d+\s*(마리|월|일|척)/);
  });
});
