import { describe, expect, it } from "vitest";
import { BUOYS, passBuoy, rideScore, SWELL, swellCrestZ, swellHeight, swellIndex, tryCatch, waveMessage } from "./waves";

describe("서핑 너울", () => {
  it("너울은 먼바다에서 생겨 해변 쪽으로 오고, 쉬는 시간에는 없다", () => {
    expect(swellCrestZ(0)).toBe(SWELL.startZ);
    expect(swellCrestZ(SWELL.travel)).toBeCloseTo(SWELL.breakZ);
    expect(swellCrestZ(SWELL.travel / 2)!).toBeGreaterThan(SWELL.startZ);
    expect(swellCrestZ(SWELL.travel + 0.5)).toBeNull();
    expect(swellCrestZ(SWELL.period)).toBe(SWELL.startZ); // 다음 너울
    expect(swellIndex(SWELL.period + 1)).toBe(1);
  });

  it("마루에서 가장 높고, 해변 쪽 앞면이 뒷면보다 가파르다", () => {
    const crest = -20;
    const top = swellHeight(crest, crest, 1);
    expect(top).toBeGreaterThan(swellHeight(crest - 2, crest, 1));
    expect(swellHeight(crest + 2, crest, 1)).toBeLessThan(swellHeight(crest - 2, crest, 1)); // 앞면이 더 빨리 낮아짐
    expect(swellHeight(crest, null, 1)).toBe(0);
    expect(swellHeight(crest, crest, 0)).toBe(0);
  });

  it("일어서기: 마루가 바로 뒤에 왔을 때만 탄다", () => {
    expect(tryCatch(-16, -18)).toBe("catch");
    expect(tryCatch(-16, -30)).toBe("early");
    expect(tryCatch(-16, -11)).toBe("late");
    expect(tryCatch(-16, null)).toBe("none");
  });

  it("탄 거리로 점수, 끝까지 타면 보너스", () => {
    expect(rideScore(12, false)).toBe(120);
    expect(rideScore(12, true)).toBe(170);
    expect(rideScore(-1, false)).toBe(0);
  });

  it("소식마다 띄울 말이 있다", () => {
    expect(waveMessage({ kind: "ready" })).toContain("일어서기");
    expect(waveMessage({ kind: "ride-end", meters: 10.4, reachedBreak: true, score: 154 })).toContain("10m");
  });
});

describe("요트 부표 돌기", () => {
  it("다음 부표 곁을 지나야 다음으로, 세 개를 돌면 한 바퀴", () => {
    expect(passBuoy(0, 30, 30).passed).toBe(false);
    expect(passBuoy(1, BUOYS[0].x, BUOYS[0].z).passed).toBe(false); // 순서가 아닌 부표는 안 셈
    const first = passBuoy(0, BUOYS[0].x + 1, BUOYS[0].z);
    expect(first).toEqual({ next: 1, lapDone: false, passed: true });
    const last = passBuoy(BUOYS.length - 1, BUOYS[2].x, BUOYS[2].z);
    expect(last).toEqual({ next: 0, lapDone: true, passed: true });
  });
});
