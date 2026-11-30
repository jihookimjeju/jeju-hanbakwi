import { describe, expect, it } from "vitest";
import { COAST_SPOTS } from "./coast-data";
import { distanceText, TOILET_RADIUS, TOILETS, toiletsNear, type Toilet } from "./toilets";

describe("toilets", () => {
  it("모든 화장실은 해안 장소 하나에 묶이고 반경 안에 있다", () => {
    const ids = new Set(COAST_SPOTS.map((s) => s.id));
    expect(TOILETS.length).toBeGreaterThan(0);
    expect(TOILETS.every((t) => ids.has(t.spot) && t.meters <= TOILET_RADIUS)).toBe(true);
  });

  it("가까운 순서로 돌려준다", () => {
    const sample: Toilet[] = [
      { id: "a", lat: 0, lon: 0, name: "먼 곳", spot: "x", meters: 800, wheelchair: false },
      { id: "b", lat: 0, lon: 0, name: "가까운 곳", spot: "x", meters: 90, wheelchair: false },
      { id: "c", lat: 0, lon: 0, name: "다른 장소", spot: "y", meters: 10, wheelchair: false },
    ];
    expect(toiletsNear("x", sample).map((t) => t.id)).toEqual(["b", "a"]);
  });

  it("거리를 m / km 로", () => {
    expect(distanceText(120)).toBe("120m");
    expect(distanceText(1500)).toBe("1.5km");
  });
});
