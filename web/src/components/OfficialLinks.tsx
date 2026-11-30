// 운항 시간 · 요금 · 개방 여부 · 축제 날짜처럼 자주 바뀌는 정보는 지어내지 않고 공식 안내로 보냅니다.
import { ExternalLink } from "lucide-react";
import { OFFICIAL_LINKS } from "@/lib/coast-data";

export function OfficialLinks({ note }: { note?: string }) {
  return (
    <section aria-label="공식 안내" className="space-y-3 rounded-card border border-line bg-surface p-5">
      <h2 className="font-bold">가기 전에 공식 안내에서 확인하세요</h2>
      <p className="text-sm text-muted">
        {note ?? "운항 시간 · 요금 · 개방 여부 · 축제 날짜는 자주 바뀌어서 이 화면에 적지 않았어요."}
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {OFFICIAL_LINKS.map((l) => (
          <li key={l.url}>
            <a
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-card border border-line px-4 py-3 text-sm hover:border-secondary"
            >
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
  );
}
