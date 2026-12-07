// 지도 라이브러리 없이 SVG 로 그린 제주 해안 모식도입니다. 위치는 대략이에요.
// 핀을 누르면 그 장소가 선택됩니다. (근처 화장실은 장소를 고른 뒤 아래 '근처 화장실'에서 봅니다)
// 핀은 흰 동그라미 안의 이모지(해변 ⛱️ · 포구 ⛵ · 명소 📸). 40곳이라 겹치지 않게 작게 그리고, 이름은 고른 곳만 보여 줍니다.
// 고른 핀은 맨 마지막에 그려 다른 핀에 가려지지 않게 합니다.
import { COAST_SOURCES, type CoastSpot } from "@/lib/coast-data";
import { MARKER_EMOJI, outlinePoints, project } from "@/lib/coast";

const W = 800;
const H = 400;

export function CoastMap({
  spots,
  selectedId,
  onSelect,
}: {
  spots: CoastSpot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <figure className="overflow-hidden rounded-card border border-line bg-[#dff1f7]">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="제주 해안 장소 지도(모식도)" className="block h-auto w-full">
        {/* 바다 물결 줄무늬 */}
        {[60, 140, 220, 300, 380].map((y) => (
          <path key={y} d={`M0 ${y} q 50 -10 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0`} fill="none" stroke="#cfe9e4" strokeWidth="2" />
        ))}
        <polygon points={outlinePoints(W, H)} fill="#e3f1e3" />
        {/* 한라산 자리 표시 */}
        <circle cx={project(126.53, 33.36, W, H).x} cy={project(126.53, 33.36, W, H).y} r="14" fill="#d9e6d2" />
        <text x={project(126.53, 33.36, W, H).x} y={project(126.53, 33.36, W, H).y + 34} textAnchor="middle" fontSize="13" fill="#6b7280">
          한라산
        </text>

        {[...spots.filter((s) => s.id !== selectedId), ...spots.filter((s) => s.id === selectedId)].map((s) => {
          const p = project(s.lon, s.lat, W, H);
          const on = s.id === selectedId;
          const r = on ? 21 : 13; // 동그라미 반지름 — 고르면 크게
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
              {/* 손가락으로 누르기 쉽게 보이지 않는 큰 원을 깔아 둡니다 */}
              <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
              {/* 흰 바탕 동그라미. 지정 해수욕장은 바다색 테두리 */}
              <circle cx={p.x} cy={p.y} r={r} fill="#fff" stroke={s.designated ? "#0a7fa6" : "#cfd8dc"} strokeWidth={s.designated ? 2.5 : 1} />
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize={on ? 24 : 15} aria-hidden="true">
                {MARKER_EMOJI[s.kind]}
              </text>
              {/* 줍깅하기 좋은 곳은 오른쪽 위에 작은 초록 점 */}
              {s.plogging && <circle cx={p.x + r * 0.75} cy={p.y - r * 0.75} r={on ? 4.5 : 3} fill="#2f9e5b" stroke="#fff" strokeWidth="1.5" />}
              {on && (
                <text x={p.x} y={p.y - 30} textAnchor="middle" fontSize="15" fontWeight="700" fill="#1f2430" stroke="#fff" strokeWidth="4" paintOrder="stroke">
                  {s.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line bg-surface px-4 py-2 text-xs text-muted">
        <span>{MARKER_EMOJI.해변} 해변</span>
        <span>{MARKER_EMOJI.포구} 포구</span>
        <span>{MARKER_EMOJI.명소} 명소</span>
        <span><b className="text-secondary">◯</b> 지정 해수욕장</span>
        <span><b className="text-leaf">●</b> 줍깅하기 좋은 곳</span>
        <span>모식도예요 ·</span>
        {COAST_SOURCES.map((c) => (
          <a key={c.url} href={c.url} target="_blank" rel="noopener noreferrer" className="underline">
            {c.label}
          </a>
        ))}
      </figcaption>
    </figure>
  );
}
