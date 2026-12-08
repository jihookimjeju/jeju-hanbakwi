// 화면 언어: 한국어(기본) · 영어 · 중국어(간체) · 일본어.
// 라이브러리 없이 '언어 → 문구 사전' 표로 바꿉니다. 주소(/coast 등)는 언어와 상관없이 같아요.
// 고른 언어는 브라우저에 기억하고, 처음 온 사람은 브라우저 언어를 보고 고릅니다.
import type { KeyStorage } from "./aiKey";

export const LANGS = ["ko", "en", "zh", "ja"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "ko";
export const LANG_STORAGE = "jeju-hanbakwi:lang";

/** 고르기 버튼에 보일 이름. 그 언어를 쓰는 사람이 알아보게 그 언어로 적습니다. */
export const LANG_LABEL: Record<Lang, string> = {
  ko: "한국어",
  en: "English",
  zh: "简体中文",
  ja: "日本語",
};

/** <html lang> 에 넣을 값. 중국어는 간체라 zh-Hans — 글꼴 · 읽어 주기 프로그램이 알맞게 고릅니다. */
export const HTML_LANG: Record<Lang, string> = { ko: "ko", en: "en", zh: "zh-Hans", ja: "ja" };

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LANGS as readonly string[]).includes(v);
}

/** 브라우저 언어(navigator.languages)에서 우리가 가진 언어를 찾습니다. 없으면 한국어. */
export function langFromBrowser(preferred: readonly string[]): Lang {
  for (const p of preferred) {
    const head = p.toLowerCase().split("-")[0];
    if (isLang(head)) return head;
  }
  return DEFAULT_LANG;
}

/** 기억한 언어 → 없으면 브라우저 언어. 저장소를 못 써도(사생활 보호 모드) 죽지 않게 합니다. */
export function loadLang(storage: Pick<KeyStorage, "getItem">, preferred: readonly string[]): Lang {
  try {
    const saved = storage.getItem(LANG_STORAGE);
    if (isLang(saved)) return saved;
  } catch {
    // 읽지 못하면 브라우저 언어로
  }
  return langFromBrowser(preferred);
}

export function saveLang(storage: Pick<KeyStorage, "setItem">, lang: Lang): void {
  try {
    storage.setItem(LANG_STORAGE, lang);
  } catch {
    // 기억하지 못해도 이번 방문에서는 바뀐 언어로 보여요
  }
}
