// 해양 축제 카드: 이름 · 장소 · 예년 무렵만 적고, 날짜는 공식 안내로 확인하게 합니다. (지어내지 않기)
import { CalendarDays, MapPin } from "lucide-react";
import { FESTIVALS } from "@/lib/coast-data";

export function FestivalCards() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {FESTIVALS.map((f) => (
        <li key={f.name} className="space-y-2 rounded-card border border-line bg-surface p-4">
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
