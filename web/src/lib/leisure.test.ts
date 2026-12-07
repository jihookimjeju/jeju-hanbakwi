import { describe, expect, it } from "vitest";
import { COAST_SPOTS } from "./coast-data";
import { LEISURE_BY_SPOT, leisureFor, visitKoreaSearch } from "./leisure";

describe("장소별 바다 레저", () => {
  it("우리 해안 장소에만 붙고, 모두 https 공식 링크가 있다", () => {
    const ids = COAST_SPOTS.map((s) => s.id);
    for (const [id, list] of Object.entries(LEISURE_BY_SPOT)) {
      expect(ids, id).toContain(id);
      expect(list.length).toBeGreaterThan(0);
      for (const l of list) {
        expect(l.link.url).toMatch(/^https:\/\/(korean\.visitkorea\.or\.kr|www\.visitjeju\.net)\//);
        expect(l.what).not.toBe("");
      }
    }
  });

  it("요금 · 시간은 적지 않는다 (바뀌는 정보는 링크로)", () => {
    const text = Object.values(LEISURE_BY_SPOT).flat().map((l) => `${l.title} ${l.what}`).join(" ");
    expect(text).not.toMatch(/\d+\s*원|\d+시\b|\d+:\d\d|\d+분/);
  });

  it("요청에 나온 월정 투명카약 · 요트 · 서핑 · 스노클링이 있다", () => {
    expect(leisureFor("woljeong")[0].title).toContain("투명카약");
    const kinds = new Set(Object.values(LEISURE_BY_SPOT).flat().map((l) => l.kind));
    for (const k of ["요트", "서핑", "카약", "스노클링"] as const) expect(kinds.has(k), k).toBe(true);
    expect(leisureFor("없는곳")).toEqual([]);
  });

  it("운항을 멈춘 곳은 상태 안내가 붙는다", () => {
    const sub = leisureFor("seogwipo-port").find((l) => l.kind === "잠수함");
    expect(sub?.status).toContain("운항을 멈췄");
  });

  it("검색 주소는 한글 검색어를 주소 글자로 바꾼다", () => {
    expect(visitKoreaSearch("월정 카약")).toBe("https://korean.visitkorea.or.kr/search/search_list.do?keyword=%EC%9B%94%EC%A0%95%20%EC%B9%B4%EC%95%BD");
  });
});
