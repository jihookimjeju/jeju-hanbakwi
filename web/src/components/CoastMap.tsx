// 지도 라이브러리 없이 SVG 로 그린 제주 해안 모식도입니다. 위치는 대략이에요.
// 핀을 누르면 그 장소가 선택됩니다.
import type { CoastSpot } from "@/lib/coast-data";
import { outlinePoints, project } from "@/lib/coast";
import { TOILET_SOURCE, TOILETS } from "@/lib/toilets";

const W = 800;
const H = 400;

export function CoastMap({
  spots,
  selectedId,
  onSelect,
  showToilets = false,
}: {
  spots: CoastSpot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  showToilets?: boolean;
}) {
  const shownIds = new Set(spots.map((s) => s.id));
  return (
    <figure className="overflow-hidden rounded-card border border-line bg-[#dff1f7]">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="제주 해안 장소 지도(모식도)" className="block h-auto w-full">
        {/* 바다 물결 줄무늬 */}
        {[60, 140, 220, 300, 380].map((y) => (
          <path key={y} d={`M0 ${y} q 50 -10 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0`} fill="none" stroke="#cfe9e4" strokeWidth="2" />
        ))}
        <polygon points={outlinePoints(W, H)} fill="#e3f1e3" stroke="#0a7fa6" strokeWidth="3" strokeLinejoin="round" />
        {/* 한라산 자리 표시 */}
        <circle cx={project(126.53, 33.36, W, H).x} cy={project(126.53, 33.36, W, H).y} r="14" fill="#d9e6d2" />
        <text x={project(126.53, 33.36, W, H).x} y={project(126.53, 33.36, W, H).y + 34} textAnchor="middle" fontSize="13" fill="#6b7280">
          한라산
        </text>

        {/* 공중화장실: 지금 목록에 있는 장소 근처 것만 작은 파란 점으로 */}
        {showToilets &&
          TOILETS.filter((t) => shownIds.has(t.spot)).map((t) => {
            const p = project(t.lon, t.lat, W, H);
            return <circle key={t.id} cx={p.x} cy={p.y} r="3" fill="#2563eb" stroke="#fff" strokeWidth="1" />;
          })}

        {spots.map((s) => {
          const p = project(s.lon, s.lat, W, H);
          const on = s.id === selectedId;
          const color = s.kind === "포구" ? "#1f2430" : s.plogging ? "#2f9e5b" : "#f26b1d";
          return (
            <g
              key={s.id}
              role="button"
              tabIndex={0}
              aria-label={`${s.name} 선택`}
              onClick={() => onSelect(s.id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(s.id)}
              className="cursor-pointer"
            >
              <circle cx={p.x} cy={p.y} r={on ? 13 : 8} fill={color} stroke="#fff" strokeWidth="3" />
              {on && (
                <text x={p.x} y={p.y - 20} textAnchor="middle" fontSize="15" fontWeight="700" fill="#1f2430" stroke="#fff" strokeWidth="4" paintOrder="stroke">
                  {s.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line bg-surface px-4 py-2 text-xs text-muted">
        <span><b className="text-leaf">●</b> 줍깅하기 좋은 해변</span>
        <span><b className="text-primary">●</b> 명소</span>
        <span><b className="text-ink">●</b> 포구</span>
        {showToilets && <span><b className="text-blue-600">●</b> 공중화장실 ({TOILET_SOURCE})</span>}
        <span>위치는 대략이에요 (모식도)</span>
      </figcaption>
    </figure>
  );
}
