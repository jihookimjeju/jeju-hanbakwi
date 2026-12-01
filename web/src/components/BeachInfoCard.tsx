// 해수욕장 정보(샘플): 공공데이터 '해양수산부_해수욕장정보 서비스'와 같은 항목을 보여 줍니다.
// 지금은 샘플 데이터라 확인할 수 없는 숫자는 "공공데이터 연결 후"로 나옵니다.
import { Database } from "lucide-react";
import { meters, sampleBeachFor } from "@/lib/sample-beaches";

export function BeachInfoCard({ spotId }: { spotId: string }) {
  const b = sampleBeachFor(spotId);
  if (!b) return null;
  const rows: [string, string][] = [
    ["시도 · 구군", `${b.sidoNm} ${b.gugunNm}`],
    ["특징", b.beachKnd],
    ["해변폭", meters(b.beachWid)],
    ["해변 길이", meters(b.beachLen)],
  ];

  return (
    <section aria-label="해수욕장 정보 (샘플)" className="space-y-2 rounded-card bg-mist p-4">
      <h3 className="flex items-center gap-1.5 text-sm font-bold">
        <Database size={15} className="text-secondary" aria-hidden="true" /> 해수욕장 정보
        <span className="rounded-pill bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">샘플 데이터</span>
      </h3>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted">{k}</dt>
            <dd className={v === "공공데이터 연결 후" ? "text-xs text-muted" : "font-semibold"}>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-[11px] text-muted">
        항목은 공공데이터포털 &lsquo;해양수산부_해수욕장정보 서비스&rsquo;와 같아요. 인증키를 받으면 실제 값으로 바뀝니다.
      </p>
    </section>
  );
}
