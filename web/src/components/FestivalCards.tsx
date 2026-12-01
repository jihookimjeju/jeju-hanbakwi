// 해양 축제 카드: 이름 · 장소 · 예년 무렵만 적고, 날짜는 공식 안내로 확인하게 합니다. (지어내지 않기)
import { CalendarDays, MapPin } from "lucide-react";
import { FESTIVALS } from "@/lib/coast-data";

export function FestivalCards() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {FESTIVALS.map((f) => (
        <li key={f.name} className={`space-y-2 rounded-card border bg-surface p-4 ${f.inSea ? "border-secondary/40" : "border-line"}`}>
          {f.inSea && (
            <p className="w-fit rounded-pill bg-secondary/10 px-2 py-0.5 text-xs font-semibold text-secondary">🏄 바다에서 즐기는 축제</p>
          )}
          <h3 className="font-bold">{f.name}</h3>
          <p className="text-sm">{f.what}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <MapPin size={15} aria-hidden="true" /> {f.place}
          </p>
          <p className="flex items-center gap-1.5 text-sm text-secondary">
            <CalendarDays size={15} aria-hidden="true" /> {f.usually} <span className="text-muted">(확인 필요)</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
