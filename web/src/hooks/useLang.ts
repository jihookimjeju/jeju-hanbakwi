"use client";

// 지금 화면 언어를 읽고 바꿉니다. 어느 화면에서나 const { lang, setLang } = useLang() 로 씁니다.
// 서버에서 만든 첫 화면은 늘 한국어이고, 브라우저에서 기억한 언어로 곧바로 바뀝니다.
// (useSyncExternalStore 를 써서 서버 화면과 브라우저 화면이 어긋났다는 경고 없이 바꿉니다)
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { DEFAULT_LANG, HTML_LANG, type Lang, loadLang, saveLang } from "@/lib/i18n";

const EVENT = "jeju-hanbakwi:lang-change";
// 저장소가 막힌 브라우저에서도 이번 방문 동안은 고른 언어를 쓰려고 기억해 둡니다.
let chosen: Lang | null = null;

function subscribe(onChange: () => void) {
  // 다른 탭에서 바꿔도 따라갑니다 (그때는 이 탭에서 고른 값보다 저장된 값을 믿어요)
  const onStorage = () => {
    chosen = null;
    onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = (): Lang => chosen ?? loadLang(window.localStorage, navigator.languages ?? []);
const getServerSnapshot = (): Lang => DEFAULT_LANG;

export function useLang() {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // 화면 읽어 주기 · 글꼴 고르기가 알맞게 되도록 <html lang> 도 맞춥니다.
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    chosen = next;
    saveLang(window.localStorage, next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { lang, setLang };
}
