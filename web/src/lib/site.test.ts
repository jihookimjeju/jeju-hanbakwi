import { describe, expect, it } from "vitest";
import { COAST_SPOTS } from "./coast-data";
import { HOME_BENEFITS, SITE_MENUS, featuredBeaches, homeStats, isActiveMenu } from "./site";

describe("site 메뉴", () => {
  it("하위 화면에서도 해당 메뉴를 지금 보는 곳으로", () => {
    const guide = SITE_MENUS.find((m) => m.href === "/coast/guide")!;
    expect(isActiveMenu(guide, "/coast/guide")).toBe(true);
    expect(isActiveMenu(guide, "/coast/cleanup")).toBe(true);
    expect(isActiveMenu(guide, "/coast")).toBe(false);
  });

  it("메뉴 주소가 겹치지 않음", () => {
    const hrefs = SITE_MENUS.map((m) => m.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});

describe("homeStats", () => {
  it("목록에서 센다", () => {
    expect(homeStats([{ designated: true, plogging: true, dolphin: "보여요" }, { designated: false, plogging: false }])).toEqual({
      spots: 2,
      designated: 1,
      plogging: 1,
      dolphin: 1,
    });
  });

  it("실제 데이터: 지정 해수욕장 12곳", () => {
    expect(homeStats(COAST_SPOTS).designated).toBe(12);
  });
});

describe("featuredBeaches", () => {
  it("지정 해수욕장인 해변만, 앞에서부터 n곳", () => {
    const list = featuredBeaches(COAST_SPOTS, 4);
    expect(list).toHaveLength(4);
    expect(list.every((s) => s.kind === "해변" && s.designated)).toBe(true);
  });

  it("빈 목록이면 빈 결과", () => {
    expect(featuredBeaches([])).toEqual([]);
  });
});

describe("첫 화면 편리함 제목 강조", () => {
  it("강조 낱말은 제목 안에 있다", () => {
    for (const b of HOME_BENEFITS) expect(b.title, b.title).toContain(b.hl);
  });
});
