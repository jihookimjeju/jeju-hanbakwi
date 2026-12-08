import { describe, expect, it } from "vitest";
import { LANG_STORAGE, isLang, langFromBrowser, loadLang, saveLang } from "./i18n";

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => void (data[k] = v),
  };
}

const broken = {
  getItem: () => {
    throw new Error("막힘");
  },
  setItem: () => {
    throw new Error("막힘");
  },
};

describe("화면 언어 고르기", () => {
  it("네 언어만 받는다", () => {
    expect(["ko", "en", "zh", "ja"].every(isLang)).toBe(true);
    expect(isLang("fr")).toBe(false);
    expect(isLang(null)).toBe(false);
  });

  it("브라우저 언어에서 가진 언어를 찾고, 없으면 한국어", () => {
    expect(langFromBrowser(["zh-CN", "en"])).toBe("zh");
    expect(langFromBrowser(["fr-FR", "ja-JP"])).toBe("ja");
    expect(langFromBrowser(["fr-FR"])).toBe("ko");
    expect(langFromBrowser([])).toBe("ko");
  });

  it("기억한 언어가 브라우저 언어보다 먼저다", () => {
    expect(loadLang(memory({ [LANG_STORAGE]: "ja" }), ["en"])).toBe("ja");
    expect(loadLang(memory({ [LANG_STORAGE]: "xx" }), ["en"])).toBe("en");
  });

  it("저장소가 막혀도 죽지 않는다", () => {
    expect(loadLang(broken, ["en-US"])).toBe("en");
    expect(() => saveLang(broken, "en")).not.toThrow();
  });

  it("고른 언어를 기억한다", () => {
    const s = memory();
    saveLang(s, "zh");
    expect(loadLang(s, ["en"])).toBe("zh");
  });
});
