// 해안쓰레기 줍는 법: 모래 해변이라 다르게 해야 하는 것 → 준비물 → 위험한 쓰레기 → 나누기 → 버리기 → 함께 줍는 단체
import Link from "next/link";
import { KeepTabs } from "@/components/KeepTabs";
import { PageHero } from "@/components/PageHero";
import { CalendarDays, ExternalLink, Footprints, ShieldAlert, Users } from "lucide-react";
import { COAST_SPOTS } from "@/lib/coast-data";
import { CLEANUP_COURSES, CLEANUP_GEAR, CLEANUP_GROUPS, CLEANUP_LINKS, DANGER_ITEMS, DROP_OFF, FIND_MORE, PLOGGING_SCHEDULE, SAND_STEPS, SORT_GUIDE } from "@/lib/cleanup";
import { TRASH_INFO } from "@/lib/coast";

export const metadata = { title: "줍깅 방법" };

export default function CleanupPage() {
  return (
    <div className="space-y-8">
      <PageHero
        title="해안쓰레기, 이렇게 주워요"
        crumbs={[{ href: "/coast/guide", label: "바다 지키기" }]}
        leadEn="How to pick up litter on a sandy beach"
        lead="모래 해변은 길이나 공원과 달라요. 모래는 남기고 쓰레기만, 생물은 지키면서 줍는 방법이에요."
      >
        <KeepTabs />
      </PageHero>

      <section aria-label="모래 해변에서 줍는 법" className="space-y-3">
        <h2 className="text-lg font-bold">🏖️ 모래 해변이라서 다르게 하는 것</h2>
        <ol className="grid gap-3 md:grid-cols-2">
          {SAND_STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-3 rounded-card border border-line bg-surface p-4">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-leaf font-bold text-white">{i + 1}</span>
              <span>
                <span className="block font-bold">{s.title}</span>
                <span className="text-sm text-muted">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="준비물" className="space-y-3">
        <h2 className="text-lg font-bold">🎒 준비물</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {CLEANUP_GEAR.map((g) => (
            <li key={g.name} className="space-y-1 rounded-card bg-surface p-4 shadow-sm">
              <p className="text-2xl" aria-hidden="true">{g.icon}</p>
              <p className="font-bold">{g.name}</p>
              <p className="text-xs text-muted">{g.why}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="떠밀려 오는 해양쓰레기" className="space-y-3">
        <h2 className="text-lg font-bold">🌊 바다에서 떠밀려 오는 쓰레기</h2>
        <p className="text-sm text-muted">
          해변 쓰레기는 여행자가 두고 간 것만이 아니에요. 바다를 떠돌다 파도와 바람에 밀려 올라오는 것도 많아요. 바당마당 줍깅에서도 섞여 나와요.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRASH_INFO.filter((t) => t.drift).map((t) => (
            <li key={t.kind} className="space-y-1 rounded-card border border-line bg-surface p-4">
              <p className="flex items-center justify-between gap-2">
                <b>{t.kind}</b>
                <span className="rounded-pill bg-mist px-2 py-0.5 text-xs font-semibold text-secondary">{t.bin}</span>
              </p>
              <p className="text-sm text-muted">어디서: {t.from}</p>
              <p className="text-sm">💡 {t.tip}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="위험한 쓰레기" className="space-y-3 rounded-card border-2 border-primary/30 bg-primary/5 p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <ShieldAlert size={20} className="text-primary" aria-hidden="true" /> 이런 건 조심해요
        </h2>
        <ul className="space-y-1.5 text-sm">
          {DANGER_ITEMS.map((d) => (
            <li key={d}>⚠️ {d}</li>
          ))}
        </ul>
      </section>

      <section aria-label="나눠 담기" className="space-y-3">
        <h2 className="text-lg font-bold">♻️ 나눠 담기</h2>
        <p className="text-sm text-muted">바다에서 온 쓰레기는 소금기와 모래 때문에 재활용이 어려운 것도 많아요. 모래를 털고, 그 지역의 안내를 따라 주세요.</p>
        <div className="overflow-hidden rounded-card border border-line bg-surface">
          <table className="w-full text-sm">
            <tbody>
              {SORT_GUIDE.map((s) => (
                <tr key={s.bin} className="border-b border-line last:border-0">
                  <th scope="row" className="w-28 bg-mist px-4 py-2.5 text-left font-semibold text-secondary">{s.bin}</th>
                  <td className="px-4 py-2.5">{s.items}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-label="해변별 줍깅 코스" className="space-y-3">
        <h2 className="text-lg font-bold">🚶 해변별 줍깅 코스</h2>
        <p className="text-sm text-muted">해변의 생김새로 짠 걷는 길이에요. 수거함 자리 · 버리는 시간은 바뀌기 쉬워 적지 않았어요.</p>
        <ul className="grid gap-3 md:grid-cols-2">
          {COAST_SPOTS.filter((s) => CLEANUP_COURSES[s.id]).map((s) => {
            const c = CLEANUP_COURSES[s.id];
            return (
              <li key={s.id} className="space-y-1 rounded-card border border-line bg-surface p-4 text-sm">
                <Link href={`/coast/3d?spot=${s.id}&mode=plogging`} className="font-bold text-secondary underline">{s.name}</Link>
                <p>{c.route}</p>
                <p className="text-muted">👀 {c.look}</p>
                <p className="text-primary">⚠️ {c.care}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="버리기" className="space-y-3">
        <h2 className="text-lg font-bold">🗑️ 주운 뒤에는</h2>
        <ul className="space-y-2 text-sm">
          {DROP_OFF.map((d) => (
            <li key={d} className="rounded-card bg-surface px-4 py-3 shadow-sm">{d}</li>
          ))}
        </ul>
        <ul className="grid gap-2 sm:grid-cols-2">
          {CLEANUP_LINKS.map((l) => (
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

      <section id="schedule" aria-label="함께하는 줍깅 일정" className="scroll-mt-4 space-y-3 rounded-card border border-leaf/30 bg-leaf/5 p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <CalendarDays size={20} className="text-leaf" aria-hidden="true" /> 함께하는 줍깅 일정
        </h2>
        <p className="text-sm text-muted">{PLOGGING_SCHEDULE.why}</p>
        {/* 제주플로깅 원문 일정 화면을 그대로 띄움 — 내용을 옮기지 않아 늘 최신이고, 신청도 이 안에서 원문으로 이어져요 */}
        <iframe
          src={PLOGGING_SCHEDULE.embedUrl}
          title="제주플로깅 단체 플로깅 일정 (원문)"
          loading="lazy"
          allow="geolocation"
          className="h-[520px] w-full rounded-card border border-line bg-surface md:h-[640px]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          {PLOGGING_SCHEDULE.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-secondary hover:underline">
              {l.label} <ExternalLink size={14} aria-hidden="true" />
            </a>
          ))}
          <a href={PLOGGING_SCHEDULE.guide.url} target="_blank" rel="noopener noreferrer" className="text-muted underline">
            {PLOGGING_SCHEDULE.guide.label}
          </a>
        </div>
        <p className="text-xs text-muted">출처: {PLOGGING_SCHEDULE.source} · 화면이 비어 보이면 &lsquo;새 창에서 크게 보기&rsquo;를 눌러 주세요.</p>
      </section>

      <section id="groups" aria-label="함께 줍는 제주 단체" className="scroll-mt-4 space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Users size={20} className="text-leaf" aria-hidden="true" /> 함께 줍는 제주 단체 · 캠페인
        </h2>
        <p className="text-sm text-muted">
          혼자보다 함께하면 더 많이, 더 안전하게 주울 수 있어요. 모임 날짜와 신청 방법은 단체마다 공지가 달라 적지 않았어요. 각 단체의 공식 인스타그램에서 확인하세요.
        </p>
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {CLEANUP_GROUPS.map((g) => (
            <li key={g.name} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
              <div>
                <span className="mb-1 inline-block rounded-pill bg-secondary/10 px-2 py-0.5 text-[11px] font-semibold text-secondary">{g.kind}</span>
                <p className="text-lg font-bold">{g.name}</p>
                <p lang="en" className="text-xs text-secondary">{g.nameEn}</p>
              </div>
              <p className="text-sm">{g.intro}</p>
              <ul className="flex flex-wrap gap-1.5 text-xs">
                {g.activities.map((a) => (
                  <li key={a} className="rounded-pill bg-leaf/10 px-2.5 py-1 font-semibold text-leaf">{a}</li>
                ))}
              </ul>
              <p className="text-sm text-muted">{g.join}</p>
              <a
                href={g.link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1.5 self-start rounded-pill border border-secondary px-4 py-2 text-sm font-semibold text-secondary hover:bg-secondary/5"
              >
                {g.link.label} <ExternalLink size={14} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm">
          🔎 {FIND_MORE.text}{" "}
          <a href={FIND_MORE.link.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-secondary underline">
            {FIND_MORE.link.label}
          </a>
        </p>
        <p className="text-[11px] text-muted">학습용 소개예요. 단체와 협의해 만든 내용이 아니며, 2026-11-30 에 각 공식 채널이 열려 있는 것을 확인했어요.</p>
      </section>

      <Link
        href="/coast/3d?mode=plogging"
        className="flex items-center justify-center gap-2 rounded-pill bg-leaf px-5 py-3 font-semibold text-white hover:bg-leaf-dark"
      >
        <Footprints size={18} aria-hidden="true" /> 바당마당에서 줍깅 연습하기
      </Link>
    </div>
  );
}
