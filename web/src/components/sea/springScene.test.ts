// 용천수 3D: 솟는 물이 장면에 들어가고(tickers), 눌렀을 때 설명이 나오고, 시간이 흘러도 문제없는지 확인합니다.
// (도형만 다뤄서 브라우저 · WebGL 없이 돌아가요)
import { describe, expect, it } from "vitest";
import { featureInfoById, lookFor, sceneId } from "@/lib/beach-look";
import { makeScenery } from "./scenery";

describe("용천수 3D", () => {
  it("곽지 노천탕 · 물칸은 솟는 물(tick)이 있고, 시간을 흘려도 오류 없이 값이 유한하다", () => {
    for (const f of ["용천수 노천탕", "용천수 물칸"] as const) {
      const s = makeScenery([f]);
      expect(s.tickers.length, f).toBe(1);
      for (const t of [0, 0.3, 1.7, 25.1]) s.tickers.forEach((tick) => tick(t));
      s.group.traverse((o) => {
        expect(Number.isFinite(o.position.y)).toBe(true);
        expect(Number.isFinite(o.scale.x)).toBe(true);
      });
    }
  });

  it("용천수가 없는 풍경에는 움직이는 것이 없다", () => {
    expect(makeScenery(["비양도"]).tickers).toEqual([]);
  });

  it("삼양 · 조천에 물칸이 있고, 눌렀을 때 현장 안내로 미루는 설명이 나온다", () => {
    expect(lookFor("samyang").features).toContain("용천수 물칸");
    expect(lookFor("jocheon").features).toContain("용천수 물칸");
    const info = featureInfoById(sceneId("용천수 물칸"));
    expect(info?.name).toBe("용천수 물칸");
    expect(info?.tip).toContain("현장 안내");
  });
});
