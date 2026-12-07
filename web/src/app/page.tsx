// 첫 화면: 웹사이트처럼 위에서 아래로 읽히게 — 큰 첫 그림 → 이런 점이 편해요 → 숫자 → 둘러보기 → 먼저 가 볼 해변.
// 제주 바다에만 집중하려고 일반 관광지 탐색(오름 · 숲 · 폭포 등)과 검색은 뺐습니다.
import Link from "next/link";
import { ArrowRight, BookOpen, Box, Map, ShieldCheck, Waves, type LucideIcon } from "lucide-react";
import { HeroSea } from "@/components/sea/HeroSea";
import { BRAND, COAST, VILLAGE } from "@/lib/brand";
import { spotHref } from "@/lib/chat";
import { COAST_SPOTS } from "@/lib/coast-data";
import { HOME_BENEFITS, featuredBeaches, homeStats } from "@/lib/site";

const COAST_ENTRIES: { href: string; title: string; text: string; Icon: LucideIcon }[] = [
  { href: "/coast", title: "해안 지도", text: "해변 · 포구 · 돌고래 보이는 곳을 섬 한 바퀴 순서로. 장소마다 화장실 · 샤워실 · 줍깅 코스까지.", Icon: Map },
  { href: "/coast/3d", title: "바당마당", text: "아바타로 줍깅 · 물질 · 서핑 · 요트를 해 보고, 바다마다 다른 물속을 스노클링으로 둘러봐요.", Icon: Box },
  { href: "/coast/story", title: "바다 이야기", text: "바다 생물 도감 · 해녀가 캐는 것 · 해녀 이야기 연표 · 한치배 밤바다 · 축제.", Icon: BookOpen },
  { href: "/coast/guide", title: "바다 지키기", text: "물놀이 안전 · 바다 매너와 모래 해변 줍깅 방법, 주운 쓰레기 버리는 곳.", Icon: ShieldCheck },
];

// 화면 폭 전체를 쓰는 띠. (layout 의 main 은 가운데 6xl 로 좁혀 두어서, 이 띠만 밖으로 넓힙니다)
const BLEED = "relative left-1/2 w-screen -translate-x-1/2";

export default function HomePage() {
  const stats = homeStats(COAST_SPOTS);
  const beaches = featuredBeaches(COAST_SPOTS, 4);

  return (
    // break-keep: 한글 제목이 '해/안'처럼 낱말 가운데서 끊기지 않게
    <div className="-mt-6 space-y-16 break-keep md:space-y-20">
      {/* 첫 그림: 움직이는 3D 바다(바위에서 풍덩, 해녀 숨비, 바다 지킴이) 위에 큰 제목 */}
      <section aria-label={BRAND.name} className={`${BLEED} overflow-hidden bg-gradient-to-b from-[#9fdcef] via-[#cdeff6] to-[#e9f8fb]`}>
        <div className="relative h-[440px] md:h-[480px]">
          <HeroSea />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/60 via-ink/25 to-transparent" />
          <div className="absolute inset-0">
            <div className="mx-auto flex h-full max-w-6xl flex-col justify-center gap-4 px-4 text-white">
              <p className="text-sm font-semibold tracking-wide opacity-90">{COAST.title} · 제주 해안 관광 미리 보기</p>
              <h1 className="max-w-2xl text-3xl font-extrabold leading-tight drop-shadow md:text-5xl">
                {/* 쉼표 앞 · 뒤를 두 줄로: '제주 해안 미리 보기'가 어중간하게 꺾이지 않게 */}
                {BRAND.tagline.split(", ").map((part, i, all) => (
                  <span key={part} className="block">
                    {/* '풍덩' 만 통통 튀게: globals.css 의 splash-word */}
                    {part.split("풍덩").flatMap((chunk, k, arr) => [chunk, k < arr.length - 1 ? <span key={k} className="splash-word">풍덩</span> : null])}
                    {i < all.length - 1 && ","}
                  </span>
                ))}
              </h1>
              <p className="max-w-xl text-base opacity-95 drop-shadow md:text-lg">{BRAND.description}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/coast" className="rounded-card bg-primary px-5 py-3 font-bold text-white hover:bg-primary-dark">
                  해안 지도 보기
                </Link>
                <Link href="/coast/3d" className="rounded-card bg-white/90 px-5 py-3 font-bold text-ink hover:bg-white">
                  3D 바다 들어가기
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 이 사이트가 주는 편리함 */}
      <section aria-labelledby="benefits-title" className="space-y-6">
        <div className="space-y-2">
          <h2 id="benefits-title" className="text-2xl font-extrabold md:text-3xl">
            미리 풍덩 빠지면, 이런 점이 편해요
          </h2>
          <p className="text-muted">여행 계획을 세울 때 여러 사이트를 오가며 찾던 바다 정보를 한곳에서 보고,<br className="hidden md:inline" /> 직접 와서는 바다를 아끼며 즐길 수 있게 돕습니다.</p>
        </div>
        <ol className="grid gap-x-8 gap-y-6 md:grid-cols-2">
          {HOME_BENEFITS.map((b, i) => (
            <li key={b.title} className="flex gap-4 border-t border-line pt-5">
              {/* w-9 · tabular-nums: 숫자 너비가 달라도(01 · 03) 제목 줄이 맞도록 */}
              <span className="w-9 shrink-0 text-2xl font-extrabold tabular-nums text-secondary" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="block text-lg font-bold">
                  {b.title.split(b.hl).map((part, k, arr) => (
                    <span key={k}>
                      {part}
                      {k < arr.length - 1 && <mark className="rounded bg-secondary/15 px-1 text-secondary">{b.hl}</mark>}
                    </span>
                  ))}
                </span>
                <span className="mt-1 block text-muted">{b.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* 숫자 띠 */}
      <section aria-label="숫자로 보는 바당풍덩" className={`${BLEED} bg-secondary text-white`}>
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
          {[
            { label: "해안 장소", value: stats.spots },
            { label: "지정 해수욕장", value: stats.designated },
            { label: "줍깅하기 좋은 곳", value: stats.plogging },
            { label: "돌고래가 보이는 곳", value: stats.dolphin },
          ].map((s) => (
            <div key={s.label}>
              <dt className="text-sm opacity-90">{s.label}</dt>
              <dd className="text-3xl font-extrabold md:text-4xl">{s.value}곳</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 둘러보기 */}
      <section aria-labelledby="explore-title" className="space-y-6">
        <h2 id="explore-title" className="text-2xl font-extrabold md:text-3xl">
          둘러보기
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {COAST_ENTRIES.map(({ href, title, text, Icon }) => (
            <li key={href}>
              <Link href={href} className="group flex h-full gap-4 rounded-card border border-line bg-surface p-6 hover:border-secondary">
                <Icon size={28} className="shrink-0 text-secondary" aria-hidden="true" />
                <span className="flex-1">
                  <span className="flex items-center gap-1 text-lg font-bold group-hover:text-secondary">
                    {title} <ArrowRight size={18} aria-hidden="true" />
                  </span>
                  <span className="mt-1 block text-muted">{text}</span>
                </span>
              </Link>
            </li>
          ))}
          {/* 마을 해양레저 체험장: 메뉴에 없는 화면이라 눈에 띄는 넓은 카드로 */}
          <li className="sm:col-span-2">
            <Link href="/coast/village" className="group flex gap-4 rounded-card bg-secondary p-6 text-white hover:bg-secondary/90">
              <Waves size={28} className="shrink-0" aria-hidden="true" />
              <span className="flex-1">
                <span className="flex items-center gap-1 text-lg font-bold">
                  {VILLAGE.title} <ArrowRight size={18} aria-hidden="true" />
                </span>
                <span className="mt-1 block text-white/90">{VILLAGE.lead}</span>
              </span>
            </Link>
          </li>
        </ul>
      </section>

      {/* 먼저 가 볼 해변 */}
      {beaches.length > 0 && (
        <section aria-labelledby="beaches-title" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="beaches-title" className="text-2xl font-extrabold md:text-3xl">
              먼저 가 볼 지정 해수욕장
            </h2>
            <Link href="/coast" className="font-semibold text-secondary hover:underline">
              {stats.spots}곳 모두 보기 →
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {beaches.map((s) => (
              <li key={s.id}>
                <Link href={spotHref(s.id)} className="block h-full rounded-card border border-line bg-surface p-5 hover:border-secondary">
                  <span className="text-xs font-semibold text-leaf">{s.area} · 지정 해수욕장</span>
                  <span className="mt-1 block text-lg font-bold">{s.name}</span>
                  <span className="mt-1 block text-sm text-muted">{s.oneLine}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
