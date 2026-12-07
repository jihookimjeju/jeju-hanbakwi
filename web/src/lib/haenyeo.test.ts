import { describe, expect, it } from "vitest";
import { creatureById, CREATURES, HAENYEO_FACTS, HAENYEO_TALKS, HAENYEO_THINGS, haenyeoThingById, RISKY_PLACES, SAFETY_LINKS, SEAFOOD } from "./haenyeo";

describe("해녀 숨비의 대답", () => {
  it("질문마다 제주어 대답과 표준어 풀이가 함께 있다", () => {
    expect(HAENYEO_TALKS.length).toBeGreaterThanOrEqual(5);
    for (const t of HAENYEO_TALKS) {
      expect(t.q).not.toBe("");
      expect(t.jeju).not.toBe("");
      expect(t.standard).not.toBe("");
      expect(t.jeju).not.toBe(t.standard); // 제주어와 풀이가 똑같으면 풀이가 빠진 것
    }
  });

  it("체험 · 일정 이야기에는 날짜나 금액을 적지 않는다 (지어내지 않기)", () => {
    const all = HAENYEO_TALKS.map((t) => t.jeju + t.standard).join(" ");
    expect(all).not.toMatch(/\d+\s*원|\d+시|\d+월\s*\d+일/);
  });
});

describe("해산물과 바다속 생물", () => {
  it("해산물마다 제주어 이름이 있다", () => {
    expect(SEAFOOD.every((s) => s.jeju && s.jeju !== s.name)).toBe(true);
  });

  it("테왁 · 불턱 이름표가 있고, 바다 생물 id 와 겹치지 않는다", () => {
    expect(haenyeoThingById("tewak")?.name).toContain("테왁");
    expect(haenyeoThingById("bulteok")?.name).toBe("불턱");
    expect(haenyeoThingById("없음")).toBeNull();
    for (const t of HAENYEO_THINGS) expect(creatureById(t.id)).toBeNull();
  });

  it("id 로 바다속 생물을 찾고, 없으면 null", () => {
    expect(creatureById("urchin")?.jeju).toBe("구살");
    expect(creatureById("없음")).toBeNull();
    expect(new Set(CREATURES.map((c) => c.id)).size).toBe(CREATURES.length);
  });
});

describe("물놀이 안전", () => {
  it("위험한 곳의 유형과 공식 링크가 있다", () => {
    expect(RISKY_PLACES.length).toBeGreaterThan(0);
    expect(SAFETY_LINKS.every((l) => l.url.startsWith("https://"))).toBe(true);
  });
});

describe("해녀 이야기 (사실 · 출처)", () => {
  it("모두 https 출처가 있고, 해마다 한 줄씩 차례대로", () => {
    expect(HAENYEO_FACTS.length).toBeGreaterThanOrEqual(6);
    for (const f of HAENYEO_FACTS) {
      expect(f.source.url).toMatch(/^https:\/\//);
      expect(f.source.label).not.toBe("");
      expect(f.body).not.toBe("");
    }
    const years = HAENYEO_FACTS.map((f) => Number(f.year));
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });

  it("유네스코 2016 · 국가무형유산 2017 · FAO 2023 이 들어 있다", () => {
    const byYear = Object.fromEntries(HAENYEO_FACTS.map((f) => [f.year, f.title]));
    expect(byYear["2016"]).toContain("유네스코");
    expect(byYear["2017"]).toContain("국가무형유산");
    expect(byYear["2023"]).toContain("FAO");
  });
});
