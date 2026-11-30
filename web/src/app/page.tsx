// 첫 화면: 인사 + 검색바 → 기업 과제 '바당 미리 보기' (움직이는 3D 그림 + 입구 카드)
import Link from "next/link";
import { Box, CalendarDays, Footprints, Map, ShieldCheck, type LucideIcon } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { HeroSea } from "@/components/sea/HeroSea";
import { BRAND, COAST } from "@/lib/brand";

const COAST_ENTRIES: { href: string; title: string; text: string; Icon: LucideIcon }[] = [
  { href: "/coast/3d", title: "바당마당", text: "아바타로 줍깅 · 물질 · 서핑 · 요트, 그리고 물멍", Icon: Box },
  { href: "/coast", title: "해안 지도", text: "명소 · 포구 · 줍깅 해변을 섬 한 바퀴 순서로", Icon: Map },
  { href: "/coast/cleanup", title: "줍깅 방법", text: "모래 해변에서 쓰레기 줍고 나누는 법", Icon: Footprints },
  { href: "/coast/festivals", title: "해양 축제", text: "포구와 해변에서 열리는 축제", Icon: CalendarDays },
  { href: "/coast/guide", title: "안전 · 매너", text: "해파리 · 분리배출 · 폭죽 · 보기만 할 곳", Icon: ShieldCheck },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-4 pt-2">
        <h1 className="text-3xl font-extrabold md:text-4xl">{BRAND.greeting}</h1>
        <p className="text-muted">{BRAND.description}</p>
        <SearchBar />
      </section>

      <section aria-label={COAST.title} className="overflow-hidden rounded-card bg-gradient-to-br from-leaf to-secondary text-white">
        {/* 움직이는 3D 그림: 바위에서 풍덩, 해녀 숨비, 바다 지킴이 */}
        <div className="relative h-[300px] bg-gradient-to-b from-[#9fdcef] via-[#cdeff6] to-[#e9f8fb] md:h-[380px]">
          <HeroSea />
          <div className="pointer-events-none absolute inset-x-0 top-0 space-y-1 bg-gradient-to-b from-ink/45 to-transparent p-5 pb-12 md:p-6 md:pb-16">
            <p className="text-xs font-semibold opacity-90">기업 과제 · 학습용</p>
            <h2 className="text-2xl font-extrabold drop-shadow md:text-3xl">{COAST.title}</h2>
            <p className="max-w-xl text-sm opacity-95 drop-shadow">{COAST.description}</p>
          </div>
        </div>
        <ul className="grid gap-3 p-4 sm:grid-cols-2 md:p-6 lg:grid-cols-5">
          {COAST_ENTRIES.map(({ href, title, text, Icon }) => (
            <li key={href}>
              <Link href={href} className="flex h-full gap-3 rounded-card bg-white/95 p-4 text-ink hover:bg-white">
                <Icon size={22} className="shrink-0 text-secondary" aria-hidden="true" />
                <span>
                  <span className="block font-bold">{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
