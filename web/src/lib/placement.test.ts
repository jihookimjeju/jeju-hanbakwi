import { describe, expect, it } from "vitest";
import { overlaps, pickFreeSpot, rectAt } from "./placement";

describe("구조물 자리 고르기", () => {
  it("사각형이 겹치는지, 여백(margin)까지 따진다", () => {
    const a = rectAt({ x: 0, z: 0 }, 2, 2); // -1..1
    expect(overlaps(a, rectAt({ x: 1.5, z: 0 }, 2, 2))).toBe(true);
    expect(overlaps(a, rectAt({ x: 3, z: 0 }, 2, 2))).toBe(false);
    expect(overlaps(a, rectAt({ x: 2.3, z: 0 }, 2, 2), 0.5)).toBe(true); // 0.3 떨어져 있지만 여백 0.5 안
  });

  it("곽지 용천수 노천탕(-11, 9)과 겹치는 첫 자리는 건너뛰고 빈자리를 고른다", () => {
    const pool = rectAt({ x: -11, z: 9 }, 5.2, 5.2);
    const candidates = [{ x: -10.5, z: 6.5 }, { x: -14, z: 3 }];
    expect(pickFreeSpot(candidates, 3.4, 2, [pool])).toEqual({ x: -14, z: 3 });
  });

  it("장애물이 없으면 첫 자리, 모두 막히면 가장 덜 겹치는 자리", () => {
    const candidates = [{ x: 0, z: 0 }, { x: 10, z: 0 }];
    expect(pickFreeSpot(candidates, 2, 2, [])).toEqual({ x: 0, z: 0 });
    const blocks = [rectAt({ x: 0, z: 0 }, 2, 2), rectAt({ x: 0.5, z: 0 }, 2, 2), rectAt({ x: 10, z: 0 }, 2, 2)];
    expect(pickFreeSpot(candidates, 2, 2, blocks)).toEqual({ x: 10, z: 0 });
  });
});
