// 안전 · 매너 안내: 해외 여행자도 읽을 수 있게 제목마다 영어 한 줄을 붙였습니다.
import { AlertTriangle, ExternalLink, Eye, Flame, LifeBuoy, Recycle, ShowerHead, Waves, type LucideIcon } from "lucide-react";
import { OfficialLinks } from "@/components/OfficialLinks";
import { KeepTabs } from "@/components/KeepTabs";
import { PageHero } from "@/components/PageHero";
import { COAST } from "@/lib/brand";
import { HAENYEO_WORDS, NOTICES, type Notice } from "@/lib/coast-data";
import { DIVE_RULES, RISKY_PLACES, SAFETY_LINKS } from "@/lib/haenyeo";

export const metadata = { title: "안전 · 매너" };

// 해파리 아이콘이 없어 물결 아이콘을 함께 씁니다.
const ICONS: Record<Notice["icon"], LucideIcon> = {
  eye: Eye,
  jellyfish: Waves,
  recycle: Recycle,
  fireworks: Flame,
  wave: Waves,
  toilet: ShowerHead,
};

export default function GuidePage() {
  return (
    <div className="space-y-8">
      <PageHero
        title="바다에서 지킬 것"
        crumbs={[{ href: "/coast/guide", label: "바다 지키기" }]}
        leadEn="Good manners for Jeju's coast"
        lead="바다도 지키고, 나도 지키는 약속이에요."
      >
        <KeepTabs />
      </PageHero>

      <ul className="grid gap-4 md:grid-cols-2">
        {NOTICES.map((n) => {
          const Icon = ICONS[n.icon];
          return (
            <li key={n.title} className="flex gap-4 rounded-card border border-line bg-surface p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary/10 text-secondary">
                <Icon size={22} aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 className="font-bold">{n.title}</h2>
                <p lang="en" className="text-xs text-secondary">{n.titleEn}</p>
                <p className="text-sm text-muted">{n.body}</p>
              </div>
            </li>
          );
        })}
      </ul>

      {/* 다이빙 · 물놀이 사고 */}
      <section id="dive" aria-label="다이빙 · 물놀이 사고 주의" className="scroll-mt-4 space-y-4 rounded-card border-2 border-primary/30 bg-primary/5 p-5">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <AlertTriangle size={20} className="text-primary" aria-hidden="true" /> 다이빙 · 물놀이 사고가 잦은 곳
          </h2>
          <p lang="en" className="text-xs text-secondary">Where diving and swimming accidents happen most</p>
          <p className="text-sm text-muted">
            장소별 사고 통계는 확인된 자료가 없어 특정 해변을 &lsquo;위험한 곳&rsquo;으로 적지 않았어요. 대신 사고가 자주 나는 <b>곳의 유형</b>을
            알려 드려요. 지정된 위험구역은 아래 공식 안내에서 확인하세요.
          </p>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {RISKY_PLACES.map((r) => (
            <li key={r.title} className="rounded-card bg-surface p-4">
              <p className="font-bold">⚠️ {r.title}</p>
              <p className="text-sm text-muted">{r.why}</p>
            </li>
          ))}
        </ul>
        <div className="rounded-card bg-surface p-4">
          <p className="flex items-center gap-2 font-bold">
            <LifeBuoy size={18} className="text-secondary" aria-hidden="true" /> 들어가기 전 다섯 가지 약속
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {DIVE_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {SAFETY_LINKS.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface px-4 py-3 text-sm hover:border-secondary">
                <span>
                  <span className="block font-semibold text-secondary">{l.label}</span>
                  <span className="text-muted">{l.what}</span>
                </span>
                <ExternalLink size={16} className="shrink-0 text-muted" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="해녀의 바다 낱말" className="space-y-3">
        <h2 className="text-lg font-bold">해녀의 바다 낱말</h2>
        <p className="text-sm text-muted">{COAST.storyNote}. 바닷가에서 들리면 반가워해 주세요.</p>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HAENYEO_WORDS.map((w) => (
            <div key={w.word} className="rounded-card bg-surface p-4 shadow-sm">
              <dt className="text-lg font-extrabold text-primary">{w.word}</dt>
              <dd className="text-sm text-muted">{w.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <OfficialLinks />
    </div>
  );
}
