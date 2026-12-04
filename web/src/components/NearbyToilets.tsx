// 고른 장소 반경 1km 의 공중화장실을 작은 지도와 목록으로 보여 줍니다. (OpenStreetMap 자료)
// 샤워실이 있는지도 함께 한 줄로 알려 줍니다. (lib/showers.ts — 지정 해수욕장인지로 나눔)
import { Accessibility, ExternalLink } from "lucide-react";
import type { CoastSpot } from "@/lib/coast-data";
import { projectAround } from "@/lib/coast";
import { showerInfo } from "@/lib/showers";
import { distanceText, TOILET_RADIUS, TOILET_SOURCE, toiletsNear } from "@/lib/toilets";

const SIZE = 220;

export function NearbyToilets({ spot }: { spot: CoastSpot }) {
  const toilets = toiletsNear(spot.id);
  const center = { lat: spot.lat, lon: spot.lon };
  const shower = showerInfo(spot.id);

  return (
    <section aria-label="근처 화장실" className="space-y-3">
      <h3 className="font-bold">🚻 근처 화장실 <span className="text-sm font-normal text-muted">반경 {distanceText(TOILET_RADIUS)} · {toilets.length}곳</span></h3>
      <p className={`rounded-card px-3 py-2 text-sm ${shower.has ? "bg-secondary/10 text-ink" : "border border-dashed border-line text-muted"}`}>
        <span className="font-bold">🚿 샤워실</span> {shower.text}
      </p>

      {toilets.length === 0 ? (
        <p className="rounded-card border border-dashed border-line px-4 py-4 text-sm text-muted">
          지도 자료에 등록된 화장실이 없어요. 실제로 없다는 뜻은 아니니 현장 안내판이나 공식 안내로 확인하세요.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-[220px_minmax(0,1fr)]">
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${spot.name} 근처 화장실 지도`} className="w-full max-w-[220px] rounded-card bg-[#dff1f7]">
            <circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2 - 2} fill="#e3f1e3" stroke="#0a7fa6" strokeDasharray="4 4" />
            <circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 4} fill="none" stroke="#cbd5e1" strokeDasharray="2 4" />
            <text x={SIZE / 2 + 4} y={SIZE / 4 + 12} fontSize="9" fill="#6b7280">500m</text>
            <text x={SIZE / 2} y="12" textAnchor="middle" fontSize="9" fill="#6b7280">북 ↑</text>
            {toilets.map((t, i) => {
              const p = projectAround(center, t, TOILET_RADIUS, SIZE);
              return (
                <g key={t.id}>
                  <circle cx={p.x} cy={p.y} r="8" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                  <text x={p.x} y={p.y + 3} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">{i + 1}</text>
                </g>
              );
            })}
            <circle cx={SIZE / 2} cy={SIZE / 2} r="9" fill="#f26b1d" stroke="#fff" strokeWidth="3" />
          </svg>

          <ol className="max-h-56 space-y-1.5 overflow-y-auto text-sm">
            {toilets.map((t, i) => (
              <li key={t.id} className="flex items-center gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-blue-600 text-[10px] font-bold text-white">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">{t.name}</span>
                {t.wheelchair && <Accessibility size={14} className="text-secondary" aria-label="휠체어 이용 가능" />}
                <span className="text-muted">{distanceText(t.meters)}</span>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${t.lat}&mlon=${t.lon}#map=18/${t.lat}/${t.lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${i + 1}번 화장실 지도에서 보기`}
                  className="text-muted hover:text-secondary"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="text-[11px] text-muted">
        <span className="text-primary">●</span> {spot.name} · <span className="text-blue-600">●</span> 화장실 — 지도 자료: {TOILET_SOURCE}. 개방 여부는 알 수 없으니 현장에서 확인하세요.
      </p>
    </section>
  );
}
