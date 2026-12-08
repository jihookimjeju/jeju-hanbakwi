import { useLanguage } from "@/i18n/LanguageProvider";
import { localizePlace, translateKind, formatCoastSectionTitle, formatSpotCount } from "@/i18n/spotI18n";
"use client";

// 해안 지도: 왼쪽은 섬 한 바퀴 순서의 장소 목록, 오른쪽은 지도 (Wanderlog 의 '목록 + 지도' 배치를 참고)
// 장소를 고르면 아래에 소개 · 돌고래 안내 · '3D 로 미리 보기' 버튼이 나옵니다.
// 장소 데이터는 서버(GET /coast/spots)에서 받고, 서버에 닿지 못하면 웹 샘플로 대신합니다. (hooks/useCoastPlaces)
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Box, Footprints } from "lucide-react";
import { BeachInfoCard } from "@/components/BeachInfoCard";
import { CoastMap } from "@/components/CoastMap";
import { DataSourceNote } from "@/components/DataSourceNote";
import { NearbyToilets } from "@/components/NearbyToilets";
import { SpotLeisure } from "@/components/SpotLeisure";
import { SpotPhoto } from "@/components/SpotPhoto";
import { OfficialLinks } from "@/components/OfficialLinks";
import { PageHero, heroTab } from "@/components/PageHero";
import { chip } from "@/components/ui";
import { COAST } from "@/lib/brand";
import { useCoastPlaces } from "@/hooks/useCoastPlaces";
import type { Area } from "@/lib/coast-data";
import { placeById } from "@/lib/coast-place";
import { DOLPHIN_RULE, linksFor } from "@/lib/spot-links";
import { AREA_ORDER, filterSpots, groupByArea, type SpotTab } from "@/lib/coast";

const TABS: SpotTab[] = ["전체", "해수욕장", "플로깅", "포구", "돌고래"];

// 주소의 ?spot=장소 를 읽으려면(useSearchParams) Suspense 로 감싸야 해요 (Next.js 안내)
export default function CoastMapPage() {
  return (
    <Suspense>
      <CoastMapView />
    </Suspense>
  );
}

function CoastMapView() {
  // 바당마당의 '진짜 OO 찾아가기'처럼 /coast?spot=sagye 로 들어오면 그 장소를 고른 채로 엽니다
  const initialSpot = useSearchParams().get("spot");
  const [tab, setTab] = useState<SpotTab>("전체");
  const [area, setArea] = useState<Area | "전체">("전체");
  const [selectedId, setSelectedId] = useState<string | null>(initialSpot);
  const detailRef = useRef<HTMLDivElement>(null);
  // 장소를 골라 들어왔으면 그 장소 설명이 보이게 스크롤
  useEffect(() => {
    if (initialSpot) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [initialSpot]);

  const { places: rawPlaces, status, reason, retry } = useCoastPlaces();
  const { lang } = useLang();
  const places = rawPlaces.map((p) => localizePlace(p, lang));

  const list = filterSpots(places, tab, area);
  const groups = groupByArea(list);
  const selected = placeById(places, selectedId);

  return (
    <div className="space-y-6">
      <PageHero title={lang === "en" ? "Coast Map" : lang === "ja" ? "海岸マップ" : lang === "zh" ? "海岸地图" : "해안 지도"} lead={`${COAST.tagline}. 마음에 드는 곳을 골라 3D 로 먼저 걸어 보세요.`}>
        {/* 종류는 제목 띠 아래 밑줄 탭으로 (웹사이트의 분류 탭처럼) */}
        <div className="no-scrollbar -mx-4 -mb-5 flex gap-5 overflow-x-auto px-4" role="group" aria-label="종류">
          {TABS.map((t) => (
            <button key={translateTab(t, lang)} type="button" className={heroTab(t === tab)} onClick={() => setTab(t)} aria-pressed={t === tab}>
              {t === "해수욕장" ? "지정 해수욕장" : t === "플로깅" ? "줍깅(플로깅)" : t === "돌고래" ? "돌고래 보이는 곳" : t}
            </button>
          ))}
        </div>
      </PageHero>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4" role="group" aria-label="지역">
          <span className="shrink-0 text-sm font-semibold text-muted">지역</span>
          {(["전체", ...AREA_ORDER] as const).map((a) => (
            <button key={translateArea(a, lang)} type="button" className={chip(a === area)} onClick={() => setArea(a)} aria-pressed={a === area}>
              {translateArea(a, lang)}
            </button>
          ))}
        </div>
        <span className="text-sm text-muted">{formatSpotCount(list.length, lang)}</span>
      </div>
      <DataSourceNote status={status} reason={reason} onRetry={retry} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* 지도: 넓은 화면에서는 오른쪽에 붙어 따라옵니다 */}
        <div className="lg:order-2">
          <div ref={detailRef} className="scroll-mt-4 space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
            <CoastMap spots={list} selectedId={selectedId} onSelect={setSelectedId} />
            {selected ? (
              <article className="space-y-3 rounded-card border border-line bg-surface p-5">
                <SpotPhoto photo={selected.photo} name={selected.name} />
                <p className="text-xs font-semibold text-secondary">
                  {selected.area} · {selected.kind}
                  {selected.designated && " · 지정 해수욕장"}
                  {selected.plogging && " · 줍깅 가능"}
                </p>
                <h2 className="text-xl font-extrabold">{selected.name}</h2>
                <p className="text-muted">{selected.oneLine}</p>
                {selected.story && <p className="rounded-card bg-mist px-4 py-3 text-sm">🌊 {selected.story}</p>}
                {selected.dolphin && (
                  <p className="flex gap-2 rounded-card border border-secondary/30 bg-secondary/5 px-4 py-3 text-sm">
                    <span aria-hidden="true">🐬</span>
                    <span>
                      <b>남방큰돌고래</b> {selected.dolphin}
                      <span className="mt-1 block text-xs font-semibold text-primary">
                        ⚠️ {DOLPHIN_RULE.text}{" "}
                        <a href={DOLPHIN_RULE.link.url} target="_blank" rel="noopener noreferrer" className="underline">근거</a>
                      </span>
                    </span>
                  </p>
                )}
                {/* 이 장소의 공식 안내 (트윈쉽스 참고자료) — 운항 · 요금 · 개방 여부는 여기서 확인 */}
                {linksFor(selected.id).length > 0 && (
                  <div className="space-y-1.5 rounded-card border border-line px-4 py-3 text-sm">
                    <p className="text-xs font-semibold text-secondary">공식 안내 · 가기 전에 확인하세요</p>
                    <ul className="space-y-1.5">
                      {linksFor(selected.id).map((l) => (
                        <li key={l.url + l.label}>
                          <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-secondary underline">
                            {l.label}
                          </a>{" "}
                          <span className="text-xs text-muted">({l.source})</span>
                          {l.note && <span className="block text-xs text-muted">⚠️ {l.note}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <SpotLeisure spotId={selected.id} />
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
              {locale === "en" ? "No spots match this filter. Try another area or category." : locale === "ja" ? "条件に合う場所がありません。別のエリアやカテゴリーをお試しください。" : locale === "zh" ? "没有符合条件的地点，请尝试其他区域或类别。" : "{lang === "en" ? "No spots match this filter. Try another area or category." : lang === "ja" ? "条件に合う場所がありません。別のエリアやカテゴリーをお試しください。" : lang === "zh" ? "没有符合条件的地点，请尝试其他区域或类别。" : "이 조건에 맞는 장소가 없어요. 다른 지역이나 종류를 골라 보세요."}"}
            </p>
          )}
          {groups.map((g, i) => (
            <section key={g.area} className="space-y-2">
              <h2 className="flex items-center gap-2 font-bold">
                <span className="grid size-6 place-items-center rounded-full bg-secondary text-xs text-white">{i + 1}</span>
                {formatCoastSectionTitle(g.area, locale)}
                <span className="text-sm font-normal text-muted">{formatSpotCount(g.spots.length, locale)}</span>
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
                          <span className="rounded-pill bg-mist px-2 py-0.5">{translateKind(s.kind, locale)}</span>
                          {s.designated && <span className="rounded-pill bg-secondary/10 px-2 py-0.5 text-secondary">지정 해수욕장</span>}
                          {s.plogging && <span className="rounded-pill bg-leaf/10 px-2 py-0.5 text-leaf">줍깅</span>}
                          {s.dolphin && <span className="rounded-pill bg-secondary/10 px-2 py-0.5 text-secondary">🐬 돌고래</span>}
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


