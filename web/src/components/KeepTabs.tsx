"use client";

// '바다 지키기' 안의 작은 탭 두 개: 안전 · 매너 / 줍깅 방법. 위 메뉴를 늘리지 않으려고 화면 안에서 나눕니다.
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/coast/guide", label: "🛟 안전 · 매너" },
  { href: "/coast/cleanup", label: "🛍️ 줍깅 방법" },
];

export function KeepTabs() {
  const path = usePathname();
  return (
    <nav aria-label="바다 지키기" className="grid grid-cols-2 gap-1 rounded-pill bg-surface p-1 shadow-sm">
      {TABS.map((t) => {
        const on = path === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={`rounded-pill px-3 py-2 text-center text-sm font-semibold ${on ? "bg-secondary text-white" : "text-ink hover:bg-mist"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
