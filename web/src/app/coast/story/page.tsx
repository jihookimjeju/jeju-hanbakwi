// 바다 이야기: 제주 바다 생물 도감 → 해녀 이야기 → 해녀가 캐는 바다 것들 → 한치배 밤바다 → 해양 축제
// 위 메뉴를 늘리지 않으려고 '알아보는' 내용을 한 화면에 모았고, 맨 위 바로가기로 원하는 곳으로 내려갑니다.
import Link from "next/link";
import { Moon } from "lucide-react";
import { FestivalCards } from "@/components/FestivalCards";
import { HaenyeoTimeline } from "@/components/HaenyeoTimeline";
import { OfficialLinks } from "@/components/OfficialLinks";
import { PageHero, heroTab } from "@/components/PageHero";
import { SeaLifeGuide } from "@/components/SeaLifeGuide";
import { SeafoodCards } from "@/components/sea/SeafoodCards";
import { NIGHT_SQUID } from "@/lib/sea-life";
import { VILLAGE } from "@/lib/brand";
import { VILLAGE_BASE_DATE, VILLAGE_PLACES, VILLAGE_SOURCE } from "@/lib/village-leisure";
import Image from "next/image";
import { AI_IMAGE_3D_NOTE, AI_IMAGE_NOTE, AI_IMAGES, DEM_FOOTNOTE, JEJU_STORIES } from "@/lib/jeju-stories";

export const metadata = { title: "바다 이야기" };

const JUMPS = [
  { href: "#life", label: "바다 생물" },
  { href: "#haenyeo", label: "해녀 이야기" },
  { href: "#seafood", label: "해녀가 캐는 것" },
  { href: "#night", label: "한치배 밤바다" },
  { href: "#tales", label: "제주 이야기" },
  { href: "#festivals", label: "바다 축제" },
  { href: "#village", label: "해양레저 체험장" },
];

export default function StoryPage() {
  return (
    <div className="space-y-10">
      <PageHero title="바다 이야기" lead="제주 바다에 사는 생물, 해녀 이야기와 해녀가 캐는 것, 밤바다 풍경과 축제를 한곳에 모았어요.">
        {/* 이 화면 안의 바로가기 — 웹사이트의 목차처럼 밑줄 탭 모양 */}
        <nav aria-label="바로가기" className="no-scrollbar -mx-4 -mb-5 flex gap-5 overflow-x-auto px-4">
          {JUMPS.map((j) => (
            <a key={j.href} href={j.href} className={heroTab(false)}>
              {j.label}
            </a>
          ))}
        </nav>
      </PageHero>

      <section id="life" aria-label="제주 바다 생물" className="scroll-mt-4 space-y-3">
        <h2 className="text-lg font-bold">제주 바다 생물 도감</h2>
        <SeaLifeGuide />
      </section>

      <section id="haenyeo" aria-label="해녀 이야기" className="scroll-mt-4 space-y-3">
        <h2 className="text-lg font-bold">해녀 이야기</h2>
        <p className="text-sm text-muted">산소통 없이 숨을 참고 바다에 들어가는 제주 해녀. 해마다 있었던 일을 출처와 함께 모았어요.</p>
        <HaenyeoTimeline />
      </section>

      <div id="seafood" className="scroll-mt-4">
        <SeafoodCards />
      </div>

      <section id="night" aria-label={NIGHT_SQUID.title} className="scroll-mt-4 overflow-hidden rounded-card bg-gradient-to-b from-[#0b1d3a] to-[#14365f] text-white">
        <div className="relative h-32 md:h-40" aria-hidden="true">
          {/* 수평선의 한치배 불빛을 점으로 그린 장식 */}
          <div className="absolute inset-x-0 bottom-6 h-px bg-white/20" />
          {[8, 20, 31, 45, 58, 70, 83, 92].map((x, i) => (
            <span
              key={x}
              className="absolute bottom-[1.35rem] size-2 animate-pulse rounded-full bg-[#eaffd0] shadow-[0_0_14px_6px_rgba(220,255,190,0.55)]"
              style={{ left: `${x}%`, animationDelay: `${i * 0.3}s` }}
            />
          ))}
          <span className="absolute right-8 top-5 size-8 rounded-full bg-[#fdf6d8] shadow-[0_0_30px_8px_rgba(253,246,216,0.35)]" />
        </div>
        <div className="space-y-2 p-5 pt-0 md:p-6 md:pt-0">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Moon size={18} aria-hidden="true" /> {NIGHT_SQUID.title}
          </h2>
          {NIGHT_SQUID.body.map((line) => (
            <p key={line} className="text-sm opacity-90">{line}</p>
          ))}
          <p className="text-xs opacity-70">{NIGHT_SQUID.note}</p>
          <Link href="/coast/3d?sky=night" className="mt-2 inline-block rounded-pill bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-mist">
            바당마당에서 밤바다 보기 →
          </Link>
        </div>
      </section>

      <section id="tales" aria-label="제주 바다 이야기 한 꼭지" className="scroll-mt-4 space-y-3">
        <h2 className="text-lg font-bold">제주 바다 이야기 한 꼭지</h2>
        <p className="text-sm text-muted">해녀 · 신화 · 포구 문화. 전승은 마을과 자료마다 조금씩 달라요.</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {JEJU_STORIES.map((s) => (
            <li key={s.title} className="space-y-1.5 rounded-card border border-line bg-surface p-4">
              <p className="font-bold">{s.emoji} {s.title}</p>
              <p className="text-sm">{s.story}</p>
              <p className="text-xs text-secondary">어울리는 곳: {s.places}</p>
              {s.caution && <p className="text-xs text-muted">⚠️ {s.caution}</p>}
              <a href={s.source.url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted underline">
                출처: {s.source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="ai-scenes" aria-label="AI 실사화 예시 이미지" className="scroll-mt-4 space-y-3">
        <h2 className="text-lg font-bold">하늘과 바다에서 본 서남부 · 포구 (AI 실사화 이미지)</h2>
        <p className="text-sm text-muted">{AI_IMAGE_NOTE}</p>
        <p className="text-sm text-muted">
          {AI_IMAGE_3D_NOTE}{" "}
          <Link href="/coast/3d" className="font-semibold text-secondary underline">
            바당마당 3D 보기
          </Link>
        </p>
        <ul className="grid gap-3 md:grid-cols-3">
          {AI_IMAGES.map((img) => (
            <li key={img.file}>
              <figure className="space-y-1.5 overflow-hidden rounded-card border border-line bg-surface">
                <div className="relative aspect-video">
                  <Image src={img.file} alt={`${img.title} (AI 실사화 근사 이미지)`} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                </div>
                <figcaption className="space-y-0.5 px-3 pb-3 text-xs">
                  <b className="block text-sm text-ink">{img.title}</b>
                  <span className="block text-muted">{img.credit}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-muted">{DEM_FOOTNOTE}</p>
      </section>

      <section id="festivals" aria-label="제주 바다 축제" className="scroll-mt-4 space-y-3">
        <h2 className="text-lg font-bold">제주 바다 축제</h2>
        <p className="text-sm text-muted">날짜는 해마다 바뀌어서 <b>예년 무렵</b>만 적었어요. 꼭 공식 안내로 확인하세요.</p>
        <FestivalCards />
      </section>

      <section id="village" aria-label={VILLAGE.title} className="scroll-mt-4 space-y-3 rounded-card bg-secondary p-6 text-white">
        <h2 className="text-xl font-extrabold">🏄 {VILLAGE.title}</h2>
        <p className="text-white/90">{VILLAGE.lead}</p>
        <p className="text-xs text-white/80">{VILLAGE_SOURCE}, {VILLAGE_BASE_DATE} 기준</p>
        <Link href="/coast/village" className="inline-flex items-center rounded-pill bg-white px-5 py-2.5 text-sm font-bold text-secondary hover:bg-mist">
          체험장 {VILLAGE_PLACES.length}곳 둘러보기 →
        </Link>
      </section>

      <OfficialLinks />
    </div>
  );
}
