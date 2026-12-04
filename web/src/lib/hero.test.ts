import { describe, expect, it } from "vitest";
import { arc, jumperAt, LOOP, phaseAt, ROCK, WATER } from "./hero";

describe("풍덩 그림의 움직임", () => {
  it("한 바퀴는 기다리기 → 뛰기 → 둥둥 → 오르기", () => {
    expect(phaseAt(0).phase).toBe("wait");
    expect(phaseAt(1.0).phase).toBe("jump");
    expect(phaseAt(2.5).phase).toBe("float");
    expect(phaseAt(4.5).phase).toBe("climb");
    expect(phaseAt(LOOP).phase).toBe("wait"); // 다시 처음으로
  });

  it("포물선은 양 끝이 출발 · 도착 지점이고 가운데가 가장 높다", () => {
    expect(arc(ROCK, WATER, 0)).toEqual(ROCK);
    const end = arc(ROCK, WATER, 1); // 소수 계산이라 아주 작은 오차는 허용
    expect(end.x).toBeCloseTo(WATER.x);
    expect(end.y).toBeCloseTo(WATER.y);
    expect(end.z).toBeCloseTo(WATER.z);
    expect(arc(ROCK, WATER, 0.5).y).toBeGreaterThan(ROCK.y);
  });

  it("물에 닿는 순간 한 번만 '풍덩'", () => {
    // 뛰기가 끝나는 1.7초 앞뒤
    expect(jumperAt(1.71, 1.69).splash).toBe(true);
    expect(jumperAt(1.75, 1.73).splash).toBe(false);
    expect(jumperAt(1.0, 0.98).splash).toBe(false);
  });
});
