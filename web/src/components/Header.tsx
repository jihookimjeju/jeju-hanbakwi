"use client";

// 맨 위 메뉴. 지금 보고 있는 메뉴를 초록색으로 표시합니다.
// 메뉴가 너무 많으면 휴대폰에서 읽기 어려워 다섯 개로 묶었습니다. (줍깅 방법은 '바다 지키기' 안, 축제는 '바다 이야기' 안)
// 좁은 화면에서는 메뉴가 가로로 밀려서(스크롤) 보입니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/brand";

const MENUS = [
  { href: "/", label: "홈", also: [] as string[] },
  { href: "/coast", label: "해안 지도", also: [] },
  { href: "/coast/3d", label: "바당마당", also: [] },
  { href: "/coast/story", label: "바다 이야기", also: ["/coast/festivals"] },
  { href: "/coast/guide", label: "바다 지키기", also: ["/coast/cleanup"] },
];

export function Header() {
  const path = usePathname();

  return (
    <header className="border-b-4 border-secondary/20 bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link href="/" className="shrink-0 text-lg font-extrabold text-leaf">
          {BRAND.name}
        </Link>
        <nav aria-label="주 메뉴" className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
          {MENUS.map((m) => {
            const active = path === m.href || m.also.includes(path);
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-pill px-2.5 py-1.5 text-sm font-semibold md:px-3 ${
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
