import { describe, expect, it } from "vitest";
import { COAST_SPOTS } from "./coast-data";
import { creatureById } from "./haenyeo";
import { DEFAULT_SNORKEL, floorYFor, fogRangeFor, SNORKEL_MAPS, snorkelMapFor } from "./snorkel-map";

const HEX = /^#[0-9a-f]{6}$/i;

describe("바다마다 다른 스노쿨 맵", () => {
  it("해안 장소 16곳 모두 맵이 있고, 색 · 볼거리 · 주의할 점이 채워져 있다", () => {
    // 처음 16곳은 장소마다 따로 만든 3D 모습이 있어요. 2026-12-07 더한 곳은 기본 모습을 씁니다.
    for (const s of COAST_SPOTS.slice(0, 16)) {
      const m = SNORKEL_MAPS[s.id];
      expect(m, s.id).toBeDefined();
      for (const c of [m.water, m.fog, m.floor, m.rock, m.kelp]) expect(c).toMatch(HEX);
      expect(m.note).not.toBe("");
      expect(m.sights.length).toBeGreaterThan(0);
      expect(m.cautions.length).toBeGreaterThan(0);
      expect(m.life.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("맵의 생물은 모두 이름표가 있는 생물이고 겹치지 않는다", () => {
    for (const [id, m] of Object.entries(SNORKEL_MAPS)) {
      expect(new Set(m.life).size, id).toBe(m.life.length);
      for (const c of m.life) expect(creatureById(c), `${id}:${c}`).not.toBeNull();
    }
  });

  it("바다마다 맵이 서로 다르다 (바닥 · 지형 · 물빛 · 생물 조합이 겹치지 않음)", () => {
    const keys = Object.values(SNORKEL_MAPS).map((m) => `${m.bottom}|${m.landmark}|${m.water}|${m.life.join(",")}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("실제 특징대로: 표선은 얕은 모래, 중문은 깊고 연산호, 사계는 해녀 바다(전복)", () => {
    expect(snorkelMapFor("pyoseon")).toMatchObject({ depth: "얕음", bottom: "흰 모래" });
    expect(snorkelMapFor("jungmun").depth).toBe("깊음");
    expect(snorkelMapFor("jungmun").life).toContain("coral");
    expect(snorkelMapFor("sagye").life).toContain("abalone");
    // 옥돔은 깊은 바다 물고기라 스노쿨 맵에는 넣지 않았어요
    for (const m of Object.values(SNORKEL_MAPS)) expect(m.life).not.toContain("okdom");
  });

  it("모르는 장소는 기본 맵, 수심이 얕을수록 바닥이 높고 멀리 보인다", () => {
    expect(snorkelMapFor("없는곳")).toBe(DEFAULT_SNORKEL);
    expect(floorYFor("얕음")).toBeGreaterThan(floorYFor("보통"));
    expect(floorYFor("보통")).toBeGreaterThan(floorYFor("깊음"));
    expect(fogRangeFor("얕음")[1]).toBeGreaterThan(fogRangeFor("깊음")[1]);
  });

  it("수심 숫자 · 생물 수를 지어내지 않는다", () => {
    const text = Object.values(SNORKEL_MAPS).flatMap((m) => [m.note, ...m.sights, ...m.cautions]).join(" ");
    expect(text).not.toMatch(/\d+\s*(m|미터|마리)/);
  });
});
