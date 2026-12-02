import { describe, expect, it } from "vitest";
import { BEACH_LOOKS, depthMix, lookFor } from "./beach-look";
import { COAST_SPOTS } from "./coast-data";

const HEX = /^#[0-9a-f]{6}$/i;

describe("해변마다 다른 모습", () => {
  it("해안 장소 16곳 모두 모습이 있고, 색은 올바른 #rrggbb", () => {
    for (const s of COAST_SPOTS) {
      const look = BEACH_LOOKS[s.id];
      expect(look, s.id).toBeDefined();
      expect(look.deep).toMatch(HEX);
      expect(look.shallow).toMatch(HEX);
      expect(look.sand).toMatch(HEX);
      expect(look.note).not.toBe("");
    }
  });

  it("해변마다 모습이 서로 달라 보인다 (물빛 · 모래 · 풍경 조합이 겹치지 않음)", () => {
    const keys = Object.values(BEACH_LOOKS).map((l) => `${l.shallow}|${l.sand}|${l.features.join(",")}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("특징이 드러나는 곳: 삼양은 검은 모래, 협재는 비양도, 이호는 말 등대", () => {
    expect(lookFor("samyang").sand).toBe("#3a3634");
    expect(lookFor("hyeopjae").features).toContain("비양도");
    expect(lookFor("iho").features).toContain("말 등대");
  });

  it("모르는 곳은 기본 모습", () => {
    expect(lookFor("없는곳").features).toEqual([]);
  });

  it("물가는 얕은 물(0), 먼바다는 깊은 물(1)", () => {
    expect(depthMix(0)).toBe(0);
    expect(depthMix(5)).toBe(0); // 모래 쪽
    expect(depthMix(-9)).toBeCloseTo(0.5);
    expect(depthMix(-40)).toBe(1);
  });
});
