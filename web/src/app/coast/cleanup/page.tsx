// 해안쓰레기 줍는 법: 모래 해변이라 다르게 해야 하는 것 → 준비물 → 위험한 쓰레기 → 나누기 → 버리기
import Link from "next/link";
import { ExternalLink, Footprints, ShieldAlert } from "lucide-react";
import { CLEANUP_GEAR, CLEANUP_LINKS, DANGER_ITEMS, DROP_OFF, SAND_STEPS, SORT_GUIDE } from "@/lib/cleanup";

export const metadata = { title: "줍깅 방법" };

export default function CleanupPage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-2xl font-extrabold md:text-3xl">해안쓰레기, 이렇게 주워요</h1>
        <p lang="en" className="text-xs text-secondary">How to pick up litter on a sandy beach</p>
        <p className="text-muted">모래 해변은 길이나 공원과 달라요. 모래는 남기고 쓰레기만, 생물은 지키면서 줍는 방법이에요.</p>
      </section>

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

      <Link
        href="/coast/3d?mode=plogging"
        className="flex items-center justify-center gap-2 rounded-pill bg-leaf px-5 py-3 font-semibold text-white hover:bg-leaf-dark"
      >
        <Footprints size={18} aria-hidden="true" /> 바당마당에서 줍깅 연습하기
      </Link>
    </div>
  );
}
