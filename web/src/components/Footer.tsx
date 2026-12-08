// 모든 화면 맨 아래 바닥글: 사이트 소개 · 메뉴 모음 · 자료 출처 · 개인정보 처리방침(docs/privacy-policy.md 와 같은 내용).
// 보통 웹사이트처럼 여기서도 모든 화면으로 갈 수 있게 메뉴를 한 번 더 보여 줍니다.
import Link from "next/link";
import { BRAND, COAST } from "@/lib/brand";
import { COAST_SOURCES } from "@/lib/coast-data";
import { SITE_MENUS } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-8 border-t border-line bg-surface text-sm">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[2fr_1fr_1.5fr]">
        <div className="space-y-2">
          <p className="text-lg font-extrabold text-leaf">{BRAND.name}</p>
          <p className="max-w-sm text-muted">{BRAND.description}</p>
          <p className="text-xs text-muted">{COAST.learningNote}</p>
        </div>

        <nav aria-label="바닥글 메뉴" className="space-y-2">
          <p className="font-bold">둘러보기</p>
          <ul className="space-y-1.5">
            {SITE_MENUS.map((m) => (
              <li key={m.href}>
                <Link href={m.href} className="text-muted hover:text-ink">
                  {m.label.ko}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="font-semibold text-secondary hover:underline">
                개인정보 처리방침
              </Link>
            </li>
          </ul>
        </nav>

        <div className="space-y-2">
          <p className="font-bold">자료 출처</p>
          <ul className="space-y-1.5">
            {COAST_SOURCES.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">{BRAND.name} · 학습용 샘플</p>
    </footer>
  );
}
