"use client";

// 해안 지도: 왼쪽은 섬 한 바퀴 순서의 장소 목록, 오른쪽은 지도 (Wanderlog 의 '목록 + 지도' 배치를 참고)
// 장소를 고르면 아래에 소개 · 보기만 안내 · '3D 로 미리 보기' 버튼이 나옵니다.
// 장소 데이터는 서버(GET /coast/spots)에서 받고, 서버에 닿지 못하면 웹 샘플로 대신합니다. (hooks/useCoastPlaces)
import { useState } from "react";
import Link from "next/link";
import { Box, Eye, Footprints } from "lucide-react";
import { BeachInfoCard } from "@/components/BeachInfoCard";
import { CoastMap } from "@/components/CoastMap";
import { DataSourceNote } from "@/components/DataSourceNote";
import { NearbyToilets } from "@/components/NearbyToilets";
import { SpotPhoto } from "@/components/SpotPhoto";
import { OfficialLinks } from "@/components/OfficialLinks";
import { chip } from "@/components/ui";
import { COAST } from "@/lib/brand";
import { useCoastPlaces } from "@/hooks/useCoastPlaces";
import type { Area } from "@/lib/coast-data";
import { placeById } from "@/lib/coast-place";
import { AREA_ORDER, filterSpots, groupByArea, type SpotTab } from "@/lib/coast";

const TABS: SpotTab[] = ["전체", "플로깅", "포구", "보기만"];

export default function CoastMapPage() {
  const [tab, setTab] = useState<SpotTab>("전체");
  const [area, setArea] = useState<Area | "전체">("전체");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showToilets, setShowToilets] = useState(false);

  const { places, status, reason, retry } = useCoastPlaces();

  const list = filterSpots(places, tab, area);
  const groups = groupByArea(list);
  const selected = placeById(places, selectedId);

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-extrabold md:text-3xl">해안 지도</h1>
        <p className="text-muted">{COAST.tagline}. 마음에 드는 곳을 골라 3D 로 먼저 걸어 보세요.</p>
        <DataSourceNote status={status} reason={reason} onRetry={retry} />
      </section>

      <div className="space-y-2">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="종류">
          {TABS.map((t) => (
            <button key={t} type="button" className={chip(t === tab)} onClick={() => setTab(t)} aria-pressed={t === tab}>
              {t === "플로깅" ? "줍깅(플로깅)" : t === "보기만" ? "보기만 할 곳" : t}
            </button>
          ))}
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="지역">
          {(["전체", ...AREA_ORDER] as const).map((a) => (
            <button key={a} type="button" className={chip(a === area)} onClick={() => setArea(a)} aria-pressed={a === area}>
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* 지도: 넓은 화면에서는 오른쪽에 붙어 따라옵니다 */}
        <div className="lg:order-2">
          <div className="space-y-4 lg:sticky lg:top-4">
            <CoastMap spots={list} selectedId={selectedId} onSelect={setSelectedId} showToilets={showToilets} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={showToilets} onChange={(e) => setShowToilets(e.target.checked)} className="accent-[#2563eb]" />
              지도에 공중화장실 함께 보기
            </label>
            {selected ? (
              <article className="space-y-3 rounded-card border border-line bg-surface p-5">
                <SpotPhoto photo={selected.photo} name={selected.name} />
                <p className="text-xs font-semibold text-secondary">
                  {selected.area} · {selected.kind}
                  {selected.plogging && " · 줍깅 가능"}
                </p>
                <h2 className="text-xl font-extrabold">{selected.name}</h2>
                <p className="text-muted">{selected.oneLine}</p>
                {selected.story && <p className="rounded-card bg-mist px-4 py-3 text-sm">🌊 {selected.story}</p>}
                {selected.viewOnly && (
                  <p className="flex gap-2 rounded-card border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
                    <Eye size={18} className="shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      <b>보기만 해 주세요.</b> {selected.viewOnly}
                    </span>
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href={`/coast/3d?spot=${selected.id}`}
                    className="inline-flex items-center gap-1.5 rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
                  >
                    <Box size={16} aria-hidden="true" /> 3D 로 미리 보기
                  </Link>
                  {selected.plogging && (
                    <Link
                      href={`/coast/3d?spot=${selected.id}&mode=plogging`}
                      className="inline-flex items-center gap-1.5 rounded-pill border border-leaf px-4 py-2 text-sm font-semibold text-leaf"
                    >
                      <Footprints size={16} aria-hidden="true" /> 여기서 줍깅해 보기
                    </Link>
                  )}
                </div>
                <BeachInfoCard place={selected} />
                <NearbyToilets spot={selected} />
              </article>
            ) : (
              <p className="rounded-card border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                지도에서 핀을 누르거나 목록에서 장소를 고르세요.
              </p>
            )}
          </div>
        </div>

        {/* 목록: 섬 한 바퀴 순서로 묶음 */}
        <div className="space-y-5 lg:order-1">
          {status === "loading" && (
            <ul aria-label="불러오는 중" className="space-y-2">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="h-24 animate-pulse rounded-card bg-surface" />
              ))}
            </ul>
          )}
          {status !== "loading" && groups.length === 0 && (
            <p className="rounded-card border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              이 조건에 맞는 장소가 없어요. 다른 지역이나 종류를 골라 보세요.
            </p>
          )}
          {groups.map((g, i) => (
            <section key={g.area} className="space-y-2">
              <h2 className="flex items-center gap-2 font-bold">
                <span className="grid size-6 place-items-center rounded-full bg-secondary text-xs text-white">{i + 1}</span>
                {g.area} 해안
                <span className="text-sm font-normal text-muted">{g.spots.length}곳</span>
              </h2>
              <ul className="space-y-2">
                {g.spots.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(s.id)}
                      aria-pressed={s.id === selectedId}
                      className={`flex w-full items-start gap-3 rounded-card border bg-surface p-4 text-left transition-colors ${
                        s.id === selectedId ? "border-primary" : "border-line hover:border-secondary"
                      }`}
                    >
                      <SpotPhoto photo={s.photo} name={s.name} compact />
                      <span className="min-w-0">
                        <span className="block font-semibold">{s.name}</span>
                        <span className="block text-sm text-muted">{s.oneLine}</span>
                        <span className="mt-1 flex flex-wrap gap-1 text-xs">
                          <span className="rounded-pill bg-mist px-2 py-0.5">{s.kind}</span>
                          {s.plogging && <span className="rounded-pill bg-leaf/10 px-2 py-0.5 text-leaf">줍깅</span>}
                          {s.viewOnly && <span className="rounded-pill bg-primary/10 px-2 py-0.5 text-primary">보기만</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <OfficialLinks />
    </div>
  );
}
