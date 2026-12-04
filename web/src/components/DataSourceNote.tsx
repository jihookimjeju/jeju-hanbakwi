// 지금 보이는 해안 데이터가 어디서 왔는지 알려 주는 작은 줄. (서버 / 웹 샘플)
import { Database, RotateCw } from "lucide-react";
import type { CoastStatus } from "@/hooks/useCoastPlaces";

export function DataSourceNote({ status, reason, onRetry }: { status: CoastStatus; reason: string | null; onRetry: () => void }) {
  if (status === "loading") {
    return <p role="status" className="text-xs text-muted">서버에서 해안 장소를 불러오는 중…</p>;
  }
  if (status === "live") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-leaf">
        <Database size={13} aria-hidden="true" /> 서버(DB)에서 불러온 데이터예요.
      </p>
    );
  }
  return (
    <p role="status" className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-card bg-primary/5 px-3 py-2 text-xs text-primary">
      <span>서버에 연결하지 못해 웹에 들어 있는 샘플을 보여 줘요.{reason && <span className="text-muted"> ({reason})</span>}</span>
      <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 rounded-pill border border-primary/40 px-2 py-0.5 font-semibold hover:bg-primary/10">
        <RotateCw size={12} aria-hidden="true" /> 다시 시도
      </button>
    </p>
  );
}
