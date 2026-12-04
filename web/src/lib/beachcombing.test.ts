import { describe, expect, it } from "vitest";
import { BEACH_FINDS, FIND_CHANCE, findById, judgeFind, rollFind } from "./beachcombing";

// 정해진 순서로 값을 돌려주는 가짜 난수
const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe("비치코밍 — 뜻밖의 발견", () => {
  it("발견마다 설명과 까닭이 있고, 가져가도 되는 것은 바다유리뿐", () => {
    expect(new Set(BEACH_FINDS.map((f) => f.id)).size).toBe(BEACH_FINDS.length);
    for (const f of BEACH_FINDS) expect(f.what && f.why).toBeTruthy();
    expect(BEACH_FINDS.filter((f) => f.keep).map((f) => f.id)).toEqual(["seaglass"]);
  });

  it("가끔만 생긴다: 가능성보다 크면 없음", () => {
    expect(rollFind([], seq(FIND_CHANCE + 0.01))).toBeNull();
    expect(rollFind([], seq(0, 0))).not.toBeNull();
  });

  it("아직 못 만난 것부터 나오고, 바다유리는 재료라 늘 또 (두 배로 자주) 나온다", () => {
    const allButLast = BEACH_FINDS.slice(0, -1).map((f) => f.id);
    // 후보: 바다유리, 마지막 것, 바다유리(한 번 더) → 가운데 값이면 마지막 것
    expect(rollFind(allButLast, seq(0, 0.5))?.id).toBe(BEACH_FINDS.at(-1)!.id);
    expect(rollFind(allButLast, seq(0, 0))?.id).toBe("seaglass");
    expect(rollFind(allButLast, seq(0, 0.9))?.id).toBe("seaglass");
    // 다 만났어도 바다유리는 계속 나옴
    expect(rollFind(BEACH_FINDS.map((f) => f.id), seq(0, 0.5))?.id).toBe("seaglass");
  });

  it("가져갈지 둘지: 바다유리는 가져가기, 몽돌은 두기가 정답", () => {
    expect(judgeFind(findById("seaglass")!, true).right).toBe(true);
    expect(judgeFind(findById("pebble")!, false).right).toBe(true);
    const wrong = judgeFind(findById("pebble")!, true);
    expect(wrong.right).toBe(false);
    expect(wrong.message).toContain("섬 밖");
  });

  it("조개껍데기 · 몽돌은 보존자원이라 섬 밖 반출 금지임을 알려 준다", () => {
    expect(findById("shell")!.why).toContain("보존자원");
    expect(findById("pebble")!.why).toContain("보존자원");
  });
});
