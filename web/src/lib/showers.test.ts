import { describe, expect, it } from "vitest";
import { COAST_SPOTS } from "./coast-data";
import { DESIGNATED_BEACHES, showerInfo } from "./showers";

describe("샤워실 있는지", () => {
  it("지정 해수욕장은 있음(개장 기간), 포구 · 명소는 없음", () => {
    expect(showerInfo("hamdeok").has).toBe(true);
    expect(showerInfo("hamdeok").text).toContain("개장 기간");
    expect(showerInfo("dodu").has).toBe(false);
    expect(showerInfo("seopjikoji").has).toBe(false);
  });

  it("지정 해수욕장 id 는 모두 실제 장소이고, 포구 · 명소는 들어 있지 않다", () => {
    const ids = new Map(COAST_SPOTS.map((s) => [s.id, s.kind]));
    for (const id of DESIGNATED_BEACHES) expect(ids.get(id)).toBe("해변");
  });

  it("날짜 · 시간 숫자는 적지 않는다 (해마다 바뀜)", () => {
    for (const s of COAST_SPOTS) expect(showerInfo(s.id).text).not.toMatch(/\d/);
  });
});
