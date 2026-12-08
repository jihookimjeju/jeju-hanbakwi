"use client";

// 머리글의 언어 고르기. 브라우저 기본 선택 상자를 써서 휴대폰에서도 손가락으로 고르기 쉽고, 읽어 주기 프로그램도 알아들어요.
import { Globe } from "lucide-react";
import { useLang } from "@/hooks/useLang";
import { LANGS, LANG_LABEL, isLang } from "@/lib/i18n";

export function LangPicker({ label }: { label: string }) {
  const { lang, setLang } = useLang();
  return (
    <label className="flex shrink-0 items-center gap-1 rounded-card border border-line px-2 py-1.5 text-sm text-ink hover:border-secondary">
      <Globe size={16} aria-hidden="true" className="text-muted" />
      <span className="sr-only">{label}</span>
      <select
        value={lang}
        onChange={(e) => isLang(e.target.value) && setLang(e.target.value)}
        className="cursor-pointer bg-transparent font-semibold outline-none"
      >
        {LANGS.map((l) => (
          <option key={l} value={l} lang={l}>
            {LANG_LABEL[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
