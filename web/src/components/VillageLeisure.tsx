"use client";

// 마을 해양레저 체험장 목록: 갈래 · 지역 칩으로 거르고, 해안 장소 둘레(2km)만 볼 수도 있어요.
// 자료에 없는 요금 · 운영시간은 적지 않고, 기준일과 '달라졌을 수 있다'는 안내를 늘 보여 줍니다.
import { useMemo, useState } from "react";
import { ExternalLink, MapPin, Phone, X } from "lucide-react";
import { COAST_SPOTS } from "@/lib/coast-data";
import { VILLAGE } from "@/lib/brand";
import { distanceText } from "@/lib/toilets";
import { visitKoreaSearch } from "@/lib/leisure";
import { chip } from "@/components/ui";
import {
  VILLAGE_BASE_DATE,
  VILLAGE_KINDS,
  VILLAGE_NEAR_RADIUS,
  VILLAGE_PLACES,
  VILLAGE_SOURCE,
  dongOptions,
  filterVillage,
  kindCounts,
  mapLink,
  telHref,
  villageNear,
  type VillageKind,
} from "@/lib/village-leisure";

export function VillageLeisure({ initialSpotId }: { initialSpotId?: string }) {
  const [kind, setKind] = useState<VillageKind | "전체">("전체");
  const [dong, setDong] = useState("전체");
  // 해안 장소 둘레만 보기 (주소의 ?spot= 에서 넘어올 때)
  const [spotId, setSpotId] = useState(COAST_SPOTS.some((s) => s.id === initialSpotId) ? initialSpotId : undefined);
  const spot = COAST_SPOTS.find((s) => s.id === spotId);

  const counts = useMemo(() => kindCounts(VILLAGE_PLACES), []);
  const dongs = useMemo(() => dongOptions(VILLAGE_PLACES), []);

  const rows = useMemo(() => {
    const near = spot ? villageNear(spot) : VILLAGE_PLACES.map((place) => ({ place, meters: -1 }));
    const kept = new Set(filterVillage(near.map((n) => n.place), kind, dong).map((p) => p.id));
    return near.filter((n) => kept.has(n.place.id));
  }, [spot, kind, dong]);

  return (
    <div className="space-y-4">
      <p role="note" className="rounded-card bg-primary/5 px-4 py-3 text-sm text-primary">
        ⚠️ {VILLAGE.oldNote}
      </p>

      {spot && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-lg bg-secondary/10 px-3 py-1.5 font-semibold text-secondary">
            {spot.name} 둘레 {distanceText(VILLAGE_NEAR_RADIUS)} 안
          </span>
          <button type="button" onClick={() => setSpotId(undefined)} className="inline-flex items-center gap-1 text-muted underline">
            <X size={14} aria-hidden="true" /> 전체 보기
          </button>
        </p>
      )}

      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4" role="group" aria-label="체험 갈래">
        <span className="shrink-0 text-sm font-semibold text-muted">갈래</span>
        {(["전체", ...VILLAGE_KINDS.filter((k) => counts[k] > 0)] as const).map((k) => (
          <button key={k} type="button" className={chip(k === kind)} onClick={() => setKind(k)} aria-pressed={k === kind}>
            {k}
            {k !== "전체" && <span className="ml-1 opacity-70">{counts[k]}</span>}
          </button>
        ))}
      </div>
      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4" role="group" aria-label="지역">
        <span className="shrink-0 text-sm font-semibold text-muted">지역</span>
        {[{ dong: "전체", count: VILLAGE_PLACES.length }, ...dongs].map((d) => (
          <button key={d.dong} type="button" className={chip(d.dong === dong)} onClick={() => setDong(d.dong)} aria-pressed={d.dong === dong}>
            {d.dong}
            <span className="ml-1 opacity-70">{d.count}</span>
          </button>
        ))}
      </div>
      <p role="status" className="text-sm text-muted">{rows.length}곳</p>

      {rows.length === 0 ? (
        <p className="rounded-card border border-dashed border-line px-4 py-8 text-center text-sm text-muted">{VILLAGE.empty}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rows.map(({ place: p, meters }) => (
            <li key={p.id} className="space-y-2 rounded-card border border-line bg-surface p-4 text-sm">
              <div>
                <p className="font-bold">{p.name}</p>
                <p className="text-xs text-muted">
                  {p.city} {p.dong} · {p.village}
                  {meters >= 0 && <span className="font-semibold text-secondary"> · {spot?.name}에서 {distanceText(meters)}</span>}
                </p>
              </div>
              <p className="flex flex-wrap gap-1 text-xs">
                {p.types.map((t) => (
                  <span key={t} className="rounded-pill bg-mist px-2 py-0.5">{t}</span>
                ))}
              </p>
              <p className="text-muted">{p.road || p.jibun}</p>
              {(p.env.length > 0 || p.safety.length > 0 || p.amenity.length > 0 || p.parking) && (
                <dl className="space-y-0.5 text-xs">
                  {p.env.length > 0 && <Row label="주변" value={p.env.join(" · ")} />}
                  {p.safety.length > 0 && <Row label="안전시설" value={p.safety.join(" · ")} />}
                  {p.amenity.length > 0 && <Row label="편의시설" value={p.amenity.join(" · ")} />}
                  {p.parking && <Row label="주차" value={`${p.parking}대`} />}
                </dl>
              )}
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-secondary">
                {p.tel && (
                  <a href={telHref(p.tel)} className="inline-flex items-center gap-1 underline">
                    <Phone size={13} aria-hidden="true" /> {p.tel}
                  </a>
                )}
                <a href={mapLink(p)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">
                  <MapPin size={13} aria-hidden="true" /> 지도에서 보기
                </a>
                <a href={visitKoreaSearch(p.name)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">
                  <ExternalLink size={13} aria-hidden="true" /> 공식 안내 찾기
                </a>
              </p>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs font-semibold text-muted">{VILLAGE.safetyNote}</p>
      <p className="text-[11px] text-muted">
        출처: {VILLAGE_SOURCE}(공공데이터), {VILLAGE_BASE_DATE} 기준. 갈래는 자료에 적힌 유형을 보고 이 화면에서 묶은 거예요.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-14 shrink-0 text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
