"use client";

// 맨 위 메뉴. 지금 보고 있는 메뉴를 주황색으로 표시합니다.
// 좁은 화면에서는 메뉴가 가로로 밀려서(스크롤) 보입니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/brand";

const MENUS = [
  { href: "/", label: "홈" },
  { href: "/coast", label: "해안 지도" },
  { href: "/coast/3d", label: "바당마당" },
  { href: "/coast/cleanup", label: "줍깅 방법" },
  { href: "/coast/festivals", label: "해양 축제" },
  { href: "/coast/guide", label: "안전 · 매너" },
];

export function Header() {
  const path = usePathname();

  return (
    <header className="border-b-4 border-secondary/20 bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="shrink-0 text-lg font-extrabold text-leaf">
          {BRAND.name}
        </Link>
        <nav aria-label="주 메뉴" className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
          {MENUS.map((m) => {
            const active = m.href === "/" ? path === "/" : path === m.href;
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-pill px-3 py-1.5 text-sm font-semibold ${
                  active ? "bg-leaf text-white" : "text-ink hover:bg-mist"
                }`}
              >
                {m.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
