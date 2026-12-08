"use client";

// 맨 위 머리글: 왼쪽 로고, 가운데 메뉴, 오른쪽 '해안 지도 보기' 버튼 — 보통 웹사이트처럼.
// 넓은 화면에서는 글자 메뉴(지금 보는 곳은 밑줄), 좁은 화면(휴대폰)에서는 ☰ 버튼으로 펼치는 메뉴.
// 예전처럼 알약 모양 메뉴를 가로로 밀게 하면 앱처럼 보이고, 메뉴가 화면 밖에 숨어서 바꿨습니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useLang } from "@/hooks/useLang";
import { HEADER_TEXT } from "@/lib/brand";
import { SITE_MENUS, isActiveMenu } from "@/lib/site";
import { LangPicker } from "./LangPicker";

export function Header() {
  const path = usePathname();
  // 펼친 메뉴는 '어느 주소에서 열었는지'와 함께 둡니다. 메뉴를 눌러 주소가 바뀌면 저절로 닫혀요.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const { lang } = useLang();
  const t = HEADER_TEXT[lang];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:gap-6">
        <Link href="/" className="min-w-0 text-base leading-tight font-extrabold tracking-tight text-leaf md:shrink-0 md:text-xl">
          {t.name}
        </Link>

        <nav aria-label={t.mainMenu} className="hidden flex-1 items-center gap-6 md:flex">
          {SITE_MENUS.map((m) => {
            const active = isActiveMenu(m, path);
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={active ? "page" : undefined}
                className={`border-b-2 py-5 text-[15px] font-semibold ${
                  active ? "border-leaf text-leaf" : "border-transparent text-ink hover:text-leaf"
                }`}
              >
                {m.label[lang]}
              </Link>
            );
          })}
        </nav>

        {/* 좁은 화면에서는 메뉴가 숨어 있어 언어 고르기가 오른쪽 끝(☰ 앞)으로 갑니다 */}
        <div className="ml-auto md:ml-0">
          <LangPicker label={t.language} />
        </div>

        <Link
          href="/coast"
          className="hidden shrink-0 rounded-card bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-dark md:inline-block"
        >
          {t.mapButton}
        </Link>

        <button
          type="button"
          onClick={() => setOpenAt(open ? null : path)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.closeMenu : t.openMenu}
          className="rounded-card p-2 text-ink hover:bg-mist md:hidden"
        >
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label={t.mainMenu} className="border-t border-line bg-surface md:hidden">
          <ul className="mx-auto max-w-6xl px-4 py-2">
            {SITE_MENUS.map((m) => {
              const active = isActiveMenu(m, path);
              return (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    aria-current={active ? "page" : undefined}
                    className={`block border-b border-line py-3 text-base font-semibold last:border-0 ${active ? "text-leaf" : "text-ink"}`}
                  >
                    {m.label[lang]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
