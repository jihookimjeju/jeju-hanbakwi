// 해수욕장 정보: 공공데이터 '해양수산부_해수욕장정보 서비스'와 같은 항목을 보여 줍니다.
// 값은 서버(GET /coast/spots)가 준 것입니다. 해변폭 · 해변 길이는 방문자에게 쓸모가 적어 보여 주지 않습니다(자료 칸은 그대로).
import { Database } from "lucide-react";
import type { CoastPlace } from "@/lib/coast-place";

export function BeachInfoCard({ place }: { place: CoastPlace }) {
  const rows: [string, string][] = [
    ["시도 · 구군", `제주 ${place.gugun}`],
    ["특징", place.beachKind || "—"],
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
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-[11px] text-muted">
        항목은 공공데이터포털 &lsquo;해양수산부_해수욕장정보 서비스&rsquo;와 같아요.
      </p>
    </section>
  );
}
