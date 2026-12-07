import { describe, expect, it } from "vitest";
import { CLEANUP_GEAR, SORT_GUIDE } from "./cleanup";
import {
  answerItem,
  canAdvance,
  choicesFor,
  EMPTY_FIELD,
  EMPTY_SORT,
  FIELD_ITEMS,
  fieldDone,
  GEAR_NAMES,
  gearReady,
  nextStep,
  nextToSort,
  praiseFor,
  removedFromSand,
  sortDone,
  sortInto,
  toggleGear,
  type FieldState,
} from "./cleanup-practice";

/** 모든 것을 바르게 처리한 줍기 상태 */
function allRight(): FieldState {
  return FIELD_ITEMS.reduce((s, f) => answerItem(s, f.id, true).state, EMPTY_FIELD);
}

describe("단계별 줍깅 — 준비", () => {
  it("준비물은 '줍깅 방법' 화면과 같은 다섯 가지예요", () => {
    expect(GEAR_NAMES).toEqual(CLEANUP_GEAR.map((g) => g.name));
  });

  it("누르면 끼우고 다시 누르면 벗어요. 없는 이름은 무시해요", () => {
    const one = toggleGear([], GEAR_NAMES[0]);
    expect(one).toEqual([GEAR_NAMES[0]]);
    expect(toggleGear(one, GEAR_NAMES[0])).toEqual([]);
    expect(toggleGear(one, "슬리퍼")).toBe(one);
  });

  it("다섯 가지를 모두 갖춰야 다음 단계로 가요", () => {
    const four = GEAR_NAMES.slice(0, 4);
    expect(gearReady(four)).toBe(false);
    expect(canAdvance("준비", four, EMPTY_FIELD, EMPTY_SORT)).toBe(false);
    expect(canAdvance("준비", GEAR_NAMES, EMPTY_FIELD, EMPTY_SORT)).toBe(true);
  });
});

describe("단계별 줍깅 — 줍기", () => {
  it("물건마다 바른 방법 하나 · 틀린 방법 하나, 바른 답 자리는 번갈아요", () => {
    const firsts = FIELD_ITEMS.map((f) => choicesFor(f)[0].right);
    expect(firsts).toContain(true);
    expect(firsts).toContain(false);
    for (const f of FIELD_ITEMS) expect(choicesFor(f).filter((c) => c.right)).toHaveLength(1);
  });

  it("봉투에 담을 곳은 모두 나눠 담기 표(SORT_GUIDE)에 있어요", () => {
    const bins = SORT_GUIDE.map((g) => g.bin);
    for (const f of FIELD_ITEMS) if (f.bin) expect(bins).toContain(f.bin);
  });

  it("틀리면 실수만 세고 아직 처리되지 않아요", () => {
    const r = answerItem(EMPTY_FIELD, "glass", false);
    expect(r.right).toBe(false);
    expect(r.state.mistakes).toBe(1);
    expect(r.state.handled).toEqual([]);
    expect(r.message).toContain("맨손");
  });

  it("바르게 하면 담을 것은 봉투에, 해초 언덕 · 주사기처럼 담지 않을 것은 그대로", () => {
    const s1 = answerItem(EMPTY_FIELD, "pet", true).state;
    expect(s1.bag).toEqual(["pet"]);
    const s2 = answerItem(s1, "syringe", true).state;
    expect(s2.handled).toEqual(["pet", "syringe"]);
    expect(s2.bag).toEqual(["pet"]);
    expect(removedFromSand(s2)).toEqual(["pet"]);
  });

  it("장갑을 벗었으면 깨진 유리는 아직 못 다뤄요", () => {
    const noGloves = GEAR_NAMES.filter((n) => n !== CLEANUP_GEAR[0].name);
    const r = answerItem(EMPTY_FIELD, "glass", true, noGloves);
    expect(r.right).toBe(false);
    expect(r.state.handled).toEqual([]);
  });

  it("같은 것을 두 번 처리하지 않아요", () => {
    const s1 = answerItem(EMPTY_FIELD, "pet", true).state;
    expect(answerItem(s1, "pet", true).state).toBe(s1);
  });

  it("모두 처리해야 정리 단계로 가요", () => {
    expect(fieldDone(EMPTY_FIELD)).toBe(false);
    const done = allRight();
    expect(fieldDone(done)).toBe(true);
    expect(canAdvance("줍기", GEAR_NAMES, done, EMPTY_SORT)).toBe(true);
  });
});

describe("단계별 줍깅 — 정리", () => {
  it("봉투 속 것을 하나씩 나누고, 틀리면 맞는 곳을 알려 줘요", () => {
    const field = allRight();
    const first = nextToSort(field.bag, EMPTY_SORT)!;
    expect(first.id).toBe("pet");
    const wrong = sortInto(EMPTY_SORT, "pet", "유리");
    expect(wrong.right).toBe(false);
    expect(wrong.sort.mistakes).toBe(1);
    expect(wrong.message).toContain("플라스틱");
    const right = sortInto(wrong.sort, "pet", "플라스틱");
    expect(right.right).toBe(true);
    expect(nextToSort(field.bag, right.sort)?.id).not.toBe("pet");
  });

  it("모두 나누면 끝, 마지막 단계 다음은 '끝'", () => {
    const field = allRight();
    const sort = field.bag.reduce((s, id) => sortInto(s, id, FIELD_ITEMS.find((f) => f.id === id)!.bin!).sort, EMPTY_SORT);
    expect(sortDone(field.bag, sort)).toBe(true);
    expect(nextToSort(field.bag, sort)).toBeNull();
    expect(nextStep("준비")).toBe("줍기");
    expect(nextStep("줍기")).toBe("정리");
    expect(nextStep("정리")).toBe("끝");
  });

  it("해초 더미는 두고 병뚜껑만 담았으니 정리할 때는 병뚜껑이라 불러요", () => {
    expect(sortInto(EMPTY_SORT, "seaweed", "캔 · 고철").message).toContain("병뚜껑");
  });

  it("담지 않는 것(주사기)은 나눌 수 없어요", () => {
    expect(sortInto(EMPTY_SORT, "syringe", "일반").right).toBe(false);
  });
});

describe("단계별 줍깅 — 칭찬", () => {
  it("실수 수에 따라 배지가 달라요", () => {
    expect(praiseFor(0).title).toContain("금배지");
    expect(praiseFor(2).title).toContain("은배지");
    expect(praiseFor(9).title).toContain("새싹");
  });
});
