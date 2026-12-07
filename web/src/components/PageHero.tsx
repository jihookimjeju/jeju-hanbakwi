// 안쪽 화면 맨 위의 '제목 띠': 지금 위치(홈 › 바다 지키기 › 줍깅 방법) · 큰 제목 · 한 줄 소개 · (있으면) 화면 안 탭.
// 화면마다 제목 모양이 달라 앱 화면처럼 보이던 것을, 보통 웹사이트처럼 한 가지 모양으로 맞춥니다.
// 띠는 화면 폭 전체를 쓰고(첫 화면의 띠와 같은 방법), 글은 가운데 6xl 폭에 둡니다.
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface Crumb {
  href: string;
  label: string;
}

export function PageHero({
  title,
  lead,
  leadEn,
  crumbs = [],
  children,
}: {
  title: string;
  /** 제목 아래 한 줄 소개 */
  lead?: React.ReactNode;
  /** 해외 여행자를 위한 영어 한 줄 (있을 때만) */
  leadEn?: string;
  /** 홈과 이 화면 사이의 위치 (예: 바다 지키기) */
  crumbs?: Crumb[];
  /** 제목 띠 맨 아래에 붙는 것 (화면 안 탭 · 바로가기) */
  children?: React.ReactNode;
}) {
  return (
    // first:-mt-6 — 화면 맨 처음에 올 때만 위 여백(main 의 pt-6)을 없애 머리글에 바로 붙입니다
    <section className="relative left-1/2 w-screen -translate-x-1/2 break-keep border-b border-line bg-surface first:-mt-6">
      <div className="mx-auto max-w-6xl space-y-3 px-4 pt-6 pb-5 md:pt-10">
        <nav aria-label="현재 위치" className="text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:text-ink">
                홈
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1">
                <ChevronRight size={12} aria-hidden="true" />
                <Link href={c.href} className="hover:text-ink">
                  {c.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-1 font-semibold text-ink" aria-current="page">
              <ChevronRight size={12} aria-hidden="true" />
              {title}
            </li>
          </ol>
        </nav>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h1>
        {leadEn && (
          <p lang="en" className="text-sm text-secondary">
            {leadEn}
          </p>
        )}
        {lead && <p className="max-w-3xl text-muted md:text-lg">{lead}</p>}
        {children && <div className="pt-2">{children}</div>}
      </div>
    </section>
  );
}

/** 제목 띠 안의 밑줄 탭 모양 (화면 안 탭 · 바로가기 공통). 좁은 화면에서는 옆으로 밀려요. */
export function heroTab(active: boolean) {
  return `shrink-0 border-b-2 px-1 py-2.5 text-sm font-semibold ${
    active ? "border-leaf text-leaf" : "border-transparent text-muted hover:text-ink"
  }`;
}
