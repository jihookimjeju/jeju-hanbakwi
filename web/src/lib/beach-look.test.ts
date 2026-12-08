import { describe, expect, it } from "vitest";
import { BEACH_LOOKS, depthMix, FEATURE_INFO, featureInfoById, lookFor, sceneId } from "./beach-look";
import { COAST_SPOTS } from "./coast-data";

const HEX = /^#[0-9a-f]{6}$/i;

describe("해변마다 다른 모습", () => {
  it("해안 장소 16곳 모두 모습이 있고, 색은 올바른 #rrggbb", () => {
    // 처음 16곳은 장소마다 따로 만든 3D 모습이 있어요. 2026-12-07 더한 곳은 기본 모습을 씁니다.
    for (const s of COAST_SPOTS.slice(0, 16)) {
      const look = BEACH_LOOKS[s.id];
      expect(look, s.id).toBeDefined();
      expect(look.deep).toMatch(HEX);
      expect(look.shallow).toMatch(HEX);
      expect(look.sand).toMatch(HEX);
      expect(look.note).not.toBe("");
    }
  });

  it("해변(kind 해변) 장소는 모두 장소에 맞춘 모습이 있다 — 처음 16곳 이후 더한 9곳 포함", () => {
    for (const s of COAST_SPOTS.filter((x) => x.kind === "해변")) {
      expect(BEACH_LOOKS[s.id], s.id).toBeDefined();
    }
    expect(lookFor("hwasun").features).toEqual(["산방산"]); // 사진에 산방산만 보임(형제섬은 없음)
    expect(lookFor("naedo").features).toContain("몽돌 해안");
    expect(lookFor("hamo").sand).not.toBe(lookFor("samyang").sand);
  });

  it("장소 40곳 모두 모습이 있고, 포구마다 사진을 본 특징(등대 · 배 · 방파제 · 절벽 등)이 있다", () => {
    for (const s of COAST_SPOTS) {
      expect(BEACH_LOOKS[s.id], s.id).toBeDefined();
      expect(BEACH_LOOKS[s.id].generic, s.id).toBeUndefined(); // 모두 사진을 보고 꾸민 곳
    }
    for (const s of COAST_SPOTS.filter((x) => x.kind === "포구")) {
      expect(BEACH_LOOKS[s.id].features.length, s.id).toBeGreaterThan(0);
    }
    expect(lookFor("daepyeong").features).toContain("박수기정 절벽");
    expect(lookFor("seogwipo-port").features).toContain("새연교");
    expect(lookFor("hallim-port").features).toContain("방파제 · 빨간 등대");
  });

  it("사진 자료가 없는 새 포구는 지어내지 않고 포구 기본 모습 + '기본 모습' 표시(generic)", () => {
    const look = lookFor("새포구", "포구");
    expect(look.features).toEqual(["방파제", "고깃배"]);
    expect(look.generic).toBe(true);
    expect(look.note).toContain("기본 모습");
    expect(lookFor("새해변", "해변").features).toEqual([]); // 해변은 풍경을 지어내지 않음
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

  it("풍경마다 눌렀을 때 보여 줄 설명이 있다 (섭지코지의 먼 산 → 성산일출봉)", () => {
    for (const look of Object.values(BEACH_LOOKS)) {
      for (const f of look.features) {
        const info = featureInfoById(sceneId(f));
        expect(info, f).not.toBeNull();
        expect(info!.what).not.toBe("");
        expect(info!.tip).not.toBe("");
      }
    }
    expect(lookFor("seopjikoji").features).toContain("성산일출봉");
    expect(featureInfoById(sceneId("성산일출봉"))?.name).toBe("성산일출봉");
    expect(featureInfoById("jari")).toBeNull(); // 바다 생물 id 와 섞이지 않음
  });

  it("풍경 설명에 요금 · 시간 숫자를 지어 넣지 않는다", () => {
    const all = Object.values(FEATURE_INFO).map((i) => i.what + i.tip).join(" ");
    expect(all).not.toMatch(/\d+\s*원|\d+시\b|\d+월\s*\d+일/);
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
