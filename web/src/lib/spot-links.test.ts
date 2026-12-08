import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COAST_SPOTS } from "./coast-data";
import { AI_IMAGES, JEJU_STORIES, SPRING_STORIES } from "./jeju-stories";
import { DOLPHIN_RULE, linksFor, SPOT_LINKS } from "./spot-links";

describe("기업 참고자료 반영 — 공식 링크 · 안전 문구 · 이야기", () => {
  it("공식 링크는 우리 16곳에만 붙고, 모두 주소 · 출처가 있다", () => {
    const ids = COAST_SPOTS.map((s) => s.id);
    for (const [id, links] of Object.entries(SPOT_LINKS)) {
      expect(ids, id).toContain(id);
      for (const l of links) {
        expect(l.url).toMatch(/^https?:\/\//);
        expect(l.source).not.toBe("");
      }
    }
    expect(linksFor("sindo")[0].label).toContain("신도포구");
    expect(linksFor("없는곳")).toEqual([]);
  });

  it("운항 시간 · 요금은 적지 않는다 (지어내지 않기)", () => {
    const text = Object.values(SPOT_LINKS).flat().map((l) => `${l.label} ${l.note ?? ""}`).join(" ");
    expect(text).not.toMatch(/\d+\s*원|\d+시\b|\d+:\d\d/);
  });

  it("돌고래 안전 문구는 참고자료 그대로 (과태료 200만 원 이하)", () => {
    expect(DOLPHIN_RULE.text).toContain("과태료(200만 원 이하)");
    expect(DOLPHIN_RULE.link.url).toMatch(/^https:\/\/law\.go\.kr/);
  });

  it("이야기마다 출처가 있고, AI 실사화 이미지는 파일과 출처 표기가 있다", () => {
    for (const s of [...JEJU_STORIES, ...SPRING_STORIES]) expect(s.source.url).toMatch(/^https:\/\//);
    for (const img of AI_IMAGES) {
      expect(img.credit).toMatch(/^AI 실사화\(근사\) · © 국토교통부 브이월드 · © OpenStreetMap contributors \(ODbL\)/);
      expect(existsSync(join(process.cwd(), "public", img.file))).toBe(true);
    }
  });

  it("용천수 이야기는 요금 · 시간을 적지 않고, 이용 안내는 현장으로 미룬다", () => {
    expect(SPRING_STORIES.length).toBeGreaterThanOrEqual(3);
    const text = SPRING_STORIES.map((s) => `${s.story} ${s.caution ?? ""}`).join(" ");
    expect(text).not.toMatch(/\d+\s*원|\d+시\b|\d+:\d\d/);
    expect(text).toContain("현장 안내");
  });
});
