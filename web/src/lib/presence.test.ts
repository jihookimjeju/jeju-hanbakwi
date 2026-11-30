import { describe, expect, it } from "vitest";
import { cleanVisitor, colorFor, makeNickname, othersFrom, roomFor, shouldSend, VISITOR_COLORS } from "./presence";

describe("별명 · 색 · 방", () => {
  it("별명은 '낱말 여행자 숫자' 꼴", () => {
    expect(makeNickname(() => 0)).toBe("귤 여행자 10");
    expect(makeNickname(() => 0.999)).toMatch(/^\S+ 여행자 99$/);
  });

  it("같은 id 는 늘 같은 색", () => {
    expect(colorFor("abc")).toBe(colorFor("abc"));
    expect(VISITOR_COLORS).toContain(colorFor("xyz"));
  });

  it("장소마다 방 이름이 다르고 이상한 글자는 뺀다", () => {
    expect(roomFor("hamdeok")).toBe("badang-madang:hamdeok");
    expect(roomFor("ha m<deok>")).toBe("badang-madang:hamdeok");
  });
});

describe("cleanVisitor — 받은 상태를 믿지 않기", () => {
  it("올바른 상태는 통과하고 색은 id 로 다시 정한다", () => {
    const v = cleanVisitor({ id: "a1", name: "귤 여행자 12", color: "red", mode: "줍깅", x: 1, z: 2 });
    expect(v).toEqual({ id: "a1", name: "귤 여행자 12", color: colorFor("a1"), mode: "줍깅", x: 1, z: 2 });
  });

  it("모양이 틀리면 null", () => {
    expect(cleanVisitor(null)).toBeNull();
    expect(cleanVisitor({ id: "a", mode: "날기", x: 0, z: 0 })).toBeNull();
    expect(cleanVisitor({ id: "a", mode: "줍깅", x: "1", z: 0 })).toBeNull();
    expect(cleanVisitor({ mode: "줍깅", x: 0, z: 0 })).toBeNull();
  });

  it("위치는 범위 안으로, 이름은 24자로", () => {
    const v = cleanVisitor({ id: "a", name: "가".repeat(40), mode: "서핑", x: 999, z: -999 })!;
    expect(v.x).toBe(60);
    expect(v.z).toBe(-70);
    expect(v.name).toHaveLength(24);
  });
});

describe("othersFrom", () => {
  it("나는 빼고, 같은 사람은 하나로", () => {
    const state = {
      k1: [{ id: "me", mode: "물멍", x: 0, z: 0 }],
      k2: [{ id: "you", mode: "줍깅", x: 1, z: 1 }],
      k3: [{ id: "you", mode: "줍깅", x: 2, z: 2 }, { bad: true }],
    };
    const others = othersFrom(state, "me");
    expect(others.map((o) => o.id)).toEqual(["you"]);
    expect(others[0].x).toBe(2); // 나중 것으로
  });
});

describe("shouldSend", () => {
  it("처음엔 보내고, 너무 빠르거나 거의 안 움직였으면 안 보낸다", () => {
    expect(shouldSend(null, { x: 0, z: 0, at: 0 })).toBe(true);
    expect(shouldSend({ x: 0, z: 0, at: 0 }, { x: 5, z: 0, at: 100 })).toBe(false);
    expect(shouldSend({ x: 0, z: 0, at: 0 }, { x: 0.1, z: 0, at: 1000 })).toBe(false);
    expect(shouldSend({ x: 0, z: 0, at: 0 }, { x: 1, z: 0, at: 1000 })).toBe(true);
  });
});
