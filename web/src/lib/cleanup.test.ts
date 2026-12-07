import { describe, expect, it } from "vitest";
import { CLEANUP_COURSES, cleanupCourseFor, CLEANUP_GROUPS, CLEANUP_LINKS, DROP_OFF, FIND_MORE, KEEPER_TALKS, PLOGGING_SCHEDULE, SAND_STEPS, SORT_GUIDE } from "./cleanup";
import { COAST_SPOTS, OFFICIAL_LINKS } from "./coast-data";
import { SAFETY_LINKS } from "./haenyeo";

describe("해안쓰레기 줍는 법", () => {
  it("모래 해변 방법과 분리 기준이 비어 있지 않다", () => {
    expect(SAND_STEPS.length).toBeGreaterThanOrEqual(5);
    expect(SORT_GUIDE.map((s) => s.bin)).toContain("어구");
  });

  it("버리는 요일 · 시간을 지어내지 않는다", () => {
    const all = [...DROP_OFF, ...KEEPER_TALKS.map((t) => t.main)].join(" ");
    expect(all).not.toMatch(/[월화수목금토일]요일에|\d+시/);
  });

  it("바다 지킴이 질문은 서로 다르다", () => {
    expect(new Set(KEEPER_TALKS.map((t) => t.q)).size).toBe(KEEPER_TALKS.length);
  });
});

describe("함께 줍는 단체 · 캠페인 · 제도", () => {
  it("이름이 겹치지 않고, 모두 https 공식 링크와 참여 안내가 있다", () => {
    expect(new Set(CLEANUP_GROUPS.map((g) => g.name)).size).toBe(CLEANUP_GROUPS.length);
    expect(CLEANUP_GROUPS.map((g) => g.name)).toEqual(expect.arrayContaining(["디프다 제주", "세이브제주바다", "재주도좋아", "클린올레"]));
    for (const g of CLEANUP_GROUPS) {
      expect(g.link.url).toMatch(/^https:\/\//);
      expect(g.join).toMatch(/확인/);
    }
  });

  it("인스타그램 링크는 계정 주소 꼴", () => {
    for (const g of CLEANUP_GROUPS.filter((g) => g.link.url.includes("instagram.com"))) {
      expect(g.link.url).toMatch(/^https:\/\/www\.instagram\.com\/[a-z_]+\/$/);
    }
  });

  it("모임 날짜 · 운영 시간을 지어내지 않는다", () => {
    const all = CLEANUP_GROUPS.map((g) => g.intro + g.join).join(" ");
    expect(all).not.toMatch(/\d+월\s*\d+일|매주|매달|\d+:\d+/);
  });
});

describe("해변별 줍깅 코스", () => {
  it("처음 16곳 중 줍깅 좋은 장소마다 코스가 있고, 칸이 비어 있지 않다", () => {
    // 2026-12-07 더한 곳은 현장 코스를 확인하지 못해 지어내지 않고 비워 둡니다(화면은 코스 없이 보여 줌)
    for (const s of COAST_SPOTS.slice(0, 16).filter((s) => s.plogging)) {
      const c = cleanupCourseFor(s.id);
      expect(c, s.id).not.toBeNull();
      expect(c!.route && c!.look && c!.care).toBeTruthy();
    }
    expect(cleanupCourseFor("없는곳")).toBeNull();
  });

  it("코스에 버리는 요일 · 시간을 지어내지 않는다", () => {
    const all = Object.values(CLEANUP_COURSES).flatMap((c) => [c.route, c.look, c.care]).join(" ");
    expect(all).not.toMatch(/[월화수목금토일]요일|\d+시|\d+\s*(m|km|분)/);
  });
});

describe("함께하는 줍깅 일정 (제주플로깅 원문 안내)", () => {
  it("원문 링크는 모두 제주플로깅 https 주소이고 출처 · 까닭이 있다", () => {
    expect(PLOGGING_SCHEDULE.links.length).toBeGreaterThanOrEqual(1);
    for (const l of PLOGGING_SCHEDULE.links) expect(l.url).toMatch(/^https:\/\/jejuplogging\.kr\//);
    expect(PLOGGING_SCHEDULE.source).toContain("jejuplogging.kr");
    expect(PLOGGING_SCHEDULE.why).toContain("이용약관");
  });

  it("다른 기관 사이트는 띄우지 않고 링크만, 같은 곳 링크를 두 번 두지 않는다", () => {
    expect(PLOGGING_SCHEDULE).not.toHaveProperty("embedUrl");
    expect(PLOGGING_SCHEDULE.guide.url).toMatch(/^https:\/\/jejuplogging\.kr\//);
    const urls = [...PLOGGING_SCHEDULE.links.map((l) => l.url), PLOGGING_SCHEDULE.guide.url];
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("일정 날짜를 옮겨 싣지 않는다", () => {
    const text = JSON.stringify(PLOGGING_SCHEDULE);
    expect(text).not.toMatch(/\d{4}-\d{2}-\d{2}|\d+:\d\d/);
  });
});

describe("참고 링크는 대문이 아니라 내용 페이지로", () => {
  it("주소에 경로가 있어 그 내용이 있는 페이지로 바로 이어진다", () => {
    for (const l of CLEANUP_LINKS) {
      const u = new URL(l.url);
      expect(u.protocol).toBe("https:");
      expect(u.pathname.length, `${l.label} 은 대문 주소예요`).toBeGreaterThan(1);
    }
  });

  it("클린하우스 안내는 제주도청 배출 안내 페이지", () => {
    const jeju = CLEANUP_LINKS.find((l) => l.url.includes("jeju.go.kr"));
    expect(jeju?.url).toContain("/nature/environment/reform.htm");
  });
});

describe("공식 링크도 대문이 아닌 내용 페이지", () => {
  it("OFFICIAL_LINKS · FIND_MORE 는 경로가 있고, 확인된 페이지를 가리킨다", () => {
    for (const l of OFFICIAL_LINKS) expect(new URL(l.url).pathname.length, l.label).toBeGreaterThan(1);
    expect(FIND_MORE.link.url).toContain("/vols/search.do");
    expect(SAFETY_LINKS.find((l) => l.url.includes("weather.go.kr"))?.url).toContain("/special-report/");
  });
});

