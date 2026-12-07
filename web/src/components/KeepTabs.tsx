"use client";

// '바다 지키기' 안의 작은 탭 두 개: 안전 · 매너 / 줍깅 방법. 위 메뉴를 늘리지 않으려고 화면 안에서 나눕니다.
// 제목 띠(PageHero) 맨 아래에 밑줄 탭으로 붙습니다. (알약 모양 버튼은 앱처럼 보여서)
import Link from "next/link";
import { usePathname } from "next/navigation";
import { heroTab } from "./PageHero";

const TABS = [
  { href: "/coast/guide", label: "안전 · 매너" },
  { href: "/coast/cleanup", label: "줍깅 방법" },
];

export function KeepTabs() {
  const path = usePathname();
  return (
    <nav aria-label="바다 지키기" className="-mb-5 flex gap-5">
      {TABS.map((t) => {
        const on = path === t.href;
        return (
          <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={heroTab(on)}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
