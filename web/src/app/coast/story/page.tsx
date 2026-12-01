// 바다 이야기: 제주 바다 생물 도감 → 해녀가 캐는 바다 것들 → 한치배 밤바다 → 해양 축제
// 위 메뉴를 늘리지 않으려고 '알아보는' 내용을 한 화면에 모았고, 맨 위 바로가기로 원하는 곳으로 내려갑니다.
import Link from "next/link";
import { Moon } from "lucide-react";
import { FestivalCards } from "@/components/FestivalCards";
import { OfficialLinks } from "@/components/OfficialLinks";
import { SeaLifeGuide } from "@/components/SeaLifeGuide";
import { SeafoodCards } from "@/components/sea/SeafoodCards";
import { NIGHT_SQUID } from "@/lib/sea-life";

export const metadata = { title: "바다 이야기" };

const JUMPS = [
  { href: "#life", label: "🐬 바다 생물" },
  { href: "#seafood", label: "🐚 해녀가 캐는 것" },
  { href: "#night", label: "🌙 한치배 밤바다" },
  { href: "#festivals", label: "🎉 바다 축제" },
];

export default function StoryPage() {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-2xl font-extrabold md:text-3xl">바다 이야기</h1>
        <p className="text-muted">제주 바다에 사는 생물, 해녀가 캐는 것, 밤바다 풍경과 축제를 한곳에 모았어요.</p>
        <nav aria-label="바로가기" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {JUMPS.map((j) => (
            <a key={j.href} href={j.href} className="shrink-0 rounded-pill border border-line bg-surface px-3.5 py-2 text-sm font-semibold hover:border-secondary">
              {j.label}
            </a>
          ))}
        </nav>
      </section>

      <section id="life" aria-label="제주 바다 생물" className="scroll-mt-4 space-y-3">
        <h2 className="text-lg font-bold">제주 바다 생물 도감</h2>
        <SeaLifeGuide />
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

      <section id="festivals" aria-label="제주 바다 축제" className="scroll-mt-4 space-y-3">
        <h2 className="text-lg font-bold">제주 바다 축제</h2>
        <p className="text-sm text-muted">날짜는 해마다 바뀌어서 <b>예년 무렵</b>만 적었어요. 꼭 공식 안내로 확인하세요.</p>
        <FestivalCards />
      </section>

      <OfficialLinks />
    </div>
  );
}
