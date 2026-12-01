"use client";

// 첫 화면: 인사 + 검색바(→ 탐색) → 기업 과제 '바당 미리 보기'(움직이는 3D 그림 + 입구 카드) → 지금 가기 좋은 곳
// 검색과 '지금 가기 좋은 곳'은 2일차(step-2)의 탐색 · 상세 화면으로 이어집니다.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Box, Map, ShieldCheck, type LucideIcon } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { SpotCard } from "@/components/SpotCard";
import { HeroSea } from "@/components/sea/HeroSea";
import { BRAND, COAST } from "@/lib/brand";
import { buildQuery } from "@/lib/format";
import { findSpots } from "@/lib/spots";

const COAST_ENTRIES: { href: string; title: string; text: string; Icon: LucideIcon }[] = [
  { href: "/coast/3d", title: "바당마당", text: "아바타로 줍깅 · 물질 · 서핑 · 요트, 그리고 물멍", Icon: Box },
  { href: "/coast", title: "해안 지도", text: "명소 · 포구 · 줍깅 해변을 섬 한 바퀴 순서로", Icon: Map },
  { href: "/coast/story", title: "바다 이야기", text: "바다 생물 도감 · 해녀가 캐는 것 · 한치배 밤바다 · 축제", Icon: BookOpen },
  { href: "/coast/guide", title: "바다 지키기", text: "안전 · 매너와 모래 해변 줍깅 방법", Icon: ShieldCheck },
];

export default function HomePage() {
  const router = useRouter();
  // 임시 데이터의 앞쪽 6건 (3일차에 서버에서 받아 옵니다)
  const recommended = findSpots().slice(0, 6);

  return (
    <div className="space-y-8">
      <section className="space-y-4 pt-2">
        <h1 className="text-3xl font-extrabold md:text-4xl">{BRAND.greeting}</h1>
        <p className="text-muted">{BRAND.description}</p>
        <SearchBar onSearch={(q) => router.push(`/explore${buildQuery({ q })}`)} />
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
        <ul className="grid gap-3 p-4 sm:grid-cols-2 md:p-6 lg:grid-cols-4">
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

      <section aria-label="지금 가기 좋은 곳" className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <h2 className="text-lg font-bold">지금 가기 좋은 곳</h2>
          <Link href="/explore" className="text-sm font-semibold text-secondary">
            전체 관광지 보기 →
          </Link>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
          {recommended.map((spot) => (
            <SpotCard key={spot.id} spot={spot} className="w-64 shrink-0 snap-start" />
          ))}
        </div>
      </section>
    </div>
  );
}
