"use client";

import { LOCALE_LABELS, Locale } from "@/i18n/messages";
import { useLanguage } from "@/i18n/LanguageProvider";

const LOCALES: Locale[] = ["ko", "en", "ja", "zh"];

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div role="group" aria-label={t("selectLanguage")} className="flex gap-1">
      {LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={
              active
                ? "px-2.5 py-1 rounded text-sm font-semibold bg-sky-700 text-white"
                : "px-2.5 py-1 rounded text-sm bg-slate-100 text-slate-700 hover:bg-slate-200"
            }
          >
            {LOCALE_LABELS[code]}
          </button>
        );
      })}
    </div>
  );
}
