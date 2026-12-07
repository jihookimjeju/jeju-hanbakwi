// 고른 장소의 바다 레저(요트 · 서핑 · 카약 · 스노클링 · 잠수함). 운영 여부 · 요금은 적지 않고 공식 링크로 보냅니다.
import { leisureFor } from "@/lib/leisure";

export function SpotLeisure({ spotId }: { spotId: string }) {
  const list = leisureFor(spotId);
  if (list.length === 0) return null; // 확인된 레저가 없는 곳은 칸을 만들지 않아요
  return (
    <section aria-label="바다 레저" className="space-y-2 rounded-card border border-line px-4 py-3 text-sm">
      <p className="text-xs font-semibold text-secondary">바다 레저 · 운영 여부와 요금은 링크에서 확인하세요</p>
      <ul className="space-y-2">
        {list.map((l) => (
          <li key={l.title}>
            <span className="mr-1.5 rounded-pill bg-mist px-2 py-0.5 text-xs">{l.kind}</span>
            <b>{l.title}</b>
            <span className="block text-muted">{l.what}</span>
            {l.status && <span className="block text-xs font-semibold text-primary">⚠️ {l.status}</span>}
            <a href={l.link.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-secondary underline">
              {l.link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
