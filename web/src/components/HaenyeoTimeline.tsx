// 해녀 이야기: 해마다 있었던 일을 차례로. 줄마다 출처 링크를 붙여 사실을 직접 확인할 수 있게 합니다.
import { HAENYEO_FACTS } from "@/lib/haenyeo";

export function HaenyeoTimeline() {
  return (
    <ol className="space-y-3 border-l-2 border-secondary/30 pl-4">
      {HAENYEO_FACTS.map((f) => (
        <li key={f.year + f.title} className="relative rounded-card border border-line bg-surface p-4">
          <span aria-hidden="true" className="absolute -left-[23px] top-5 size-3 rounded-full bg-secondary" />
          <p className="text-xs font-semibold text-secondary">{f.year}</p>
          <h3 className="font-bold">{f.title}</h3>
          <p className="text-sm text-muted">{f.body}</p>
          <a href={f.source.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs font-semibold text-secondary underline">
            출처: {f.source.label}
          </a>
        </li>
      ))}
    </ol>
  );
}
