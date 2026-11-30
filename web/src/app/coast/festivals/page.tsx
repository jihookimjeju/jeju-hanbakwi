// 해양 축제: 이름 · 장소 · 예년 무렵만 적고, 날짜는 공식 안내로 확인하게 합니다. (지어내지 않기)
import { CalendarDays, MapPin } from "lucide-react";
import { OfficialLinks } from "@/components/OfficialLinks";
import { FESTIVALS } from "@/lib/coast-data";

export const metadata = { title: "해양 축제" };

export default function FestivalsPage() {
  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-extrabold md:text-3xl">제주 바다 축제</h1>
        <p className="text-muted">
          포구와 해변에서 열리는 축제예요. 날짜는 해마다 바뀌어서 <b>예년 무렵</b>만 적었어요. 꼭 공식 안내로 확인하세요.
        </p>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FESTIVALS.map((f) => (
          <li key={f.name} className="space-y-3 rounded-card border border-line bg-surface p-5">
            <h2 className="text-lg font-bold">{f.name}</h2>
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

      <OfficialLinks note="축제 날짜 · 장소 · 열리는지 여부는 해마다 바뀝니다. 비짓제주의 축제 안내에서 확인하세요." />
    </div>
  );
}
