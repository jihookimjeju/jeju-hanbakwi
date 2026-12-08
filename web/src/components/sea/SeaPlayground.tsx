"use client";

// 바당마당 화면 조립: 가운데 3D 장면 위에 버튼을 띄웁니다. (물멍 사이트의 '꽉 찬 장면 + 떠 있는 버튼' 배치를 참고)
// 왼쪽 위: 장소 고르기 / 오른쪽 위: 하늘 · 전체 화면 / 왼쪽: 이야기 · 낱말 · 매너 / 오른쪽: 미션 / 아래: 동작 바
// 휴대폰에서는 장면이 너무 꽉 차지 않게, 사진 카드와 미션 칸을 장면 아래로 내려 여백을 둡니다.
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Maximize, MapPin, Moon, ShieldCheck, Sun, Sunset, Users, X } from "lucide-react";
import { usePresence } from "@/hooks/usePresence";
import { useSeaPlay } from "@/hooks/useSeaPlay";
import { useCleanupPractice } from "@/hooks/useCleanupPractice";
import { removedFromSand } from "@/lib/cleanup-practice";
import { CleanupPractice } from "./CleanupPractice";
import { COAST } from "@/lib/brand";
import { HAENYEO_WORDS, NOTICES } from "@/lib/coast-data";
import { placeById, samplePlaces } from "@/lib/coast-place";
import { useCoastPlaces } from "@/hooks/useCoastPlaces";
import { DataSourceNote } from "@/components/DataSourceNote";
import { featureInfoById, lookFor } from "@/lib/beach-look";
import { BEACH_FINDS } from "@/lib/beachcombing";
import { MATERIAL_EMOJI, materialFromTrash, MATERIALS } from "@/lib/upcycle";
import { CraftViewer } from "./CraftViewer";
import { WorkshopPanel } from "./WorkshopPanel";
import { BINS, breathAt, clock, trashInfo } from "@/lib/coast";
import { cleanupCourseFor } from "@/lib/cleanup";
import { creatureById, haenyeoThingById } from "@/lib/haenyeo";
import { snorkelMapFor } from "@/lib/snorkel-map";
import { lifeById } from "@/lib/sea-life";
import { BUOYS } from "@/lib/waves";
import { NpcTalk } from "./NpcTalk";
import type { Mode } from "./avatar";
import { SeaScene, type Sky } from "./SeaScene";

const MODES: { mode: Mode; emoji: string; hint: string }[] = [
  { mode: "물멍", emoji: "🌊", hint: "가만히 파도를 보며 숨 고르기" },
  { mode: "줍깅", emoji: "🛍️", hint: "모래 위 쓰레기를 눌러 줍고 나눠 버리기. 줍다 보면 가끔 모래 위에 뭔가 반짝여요(비치코밍)" },
  { mode: "물질", emoji: "🤿", hint: "해녀처럼 잠수했다 숨비소리 내기 (가상 체험). 물 위 주황 테왁과 해변의 불턱도 눌러 보세요" },
  { mode: "서핑", emoji: "🏄", hint: "너울이 밀려오면 '일어서기'(스페이스 키)로 파도 타기! 타는 동안 바다를 눌러 좌우로" },
  { mode: "요트", emoji: "⛵", hint: "바다를 눌러 요트를 몰고, 노란 고리가 두른 부표를 차례로 돌기" },
  { mode: "스노쿨", emoji: "🥽", hint: "바다속으로! 바로 앞 바다속 정원에 생물이 모여 있어요. 가까이 가면 이름표가 떠요" },
];


const round = "grid size-9 place-items-center rounded-full bg-white/90 text-ink shadow-md backdrop-blur hover:bg-white md:size-11";

export function SeaPlayground({ spotId, initialMode, initialSky = "낮" }: { spotId: string; initialMode: Mode; initialSky?: Sky }) {
  const play = useSeaPlay(initialMode, initialSky);
  // 단계별 줍깅 연습 (줍깅 동작에서만). 켜져 있는 동안은 다른 버튼을 숨겨 연습에만 집중하게 합니다.
  const practice = useCleanupPractice();
  const practicing = practice.on && play.mode === "줍깅";
  const practiceView = useMemo(
    () => ({ on: practicing, worn: practice.worn, handled: practice.field.handled, removed: removedFromSand(practice.field) }),
    [practicing, practice.worn, practice.field],
  );
  // 장소 목록은 서버(GET /coast/spots)에서. 불러오는 동안에도 3D 를 바로 보여 주려고 그동안은 웹 샘플을 씁니다.
  const coast = useCoastPlaces();
  const places = coast.places.length > 0 ? coast.places : samplePlaces();
  const [spotKey, setSpotKey] = useState(spotId);
  const spot = placeById(places, spotKey) ?? places[0];
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [panel, setPanel] = useState<"words" | "manners" | null>(null);
  const [bigPhoto, setBigPhoto] = useState(false);
  const credit = spot.photo; // 서버가 준 그 장소의 실제 사진과 출처 (없으면 null — 다른 곳 사진은 쓰지 않음)
  const look = lookFor(spot.id, spot.kind); // 이 해변의 물빛 · 모래색 · 풍경 요소
  const snorkel = snorkelMapFor(spot.id); // 이 바다의 물속 맵(수심 · 바닥 · 생물 · 볼거리)
  const course = cleanupCourseFor(spot.id); // 이 해변의 실제 줍깅 코스 (포구 · 명소처럼 줍깅 코스가 없으면 null)
  const photo = credit?.url;
  const presence = usePresence(spot.id, play.mode);
  const stageRef = useRef<HTMLDivElement>(null);
  const calm = play.mode === "물멍";
  const breath = breathAt(play.calmSeconds);
  const SkyIcon = play.sky === "낮" ? Sun : play.sky === "노을" ? Sunset : Moon;
  const foundCount = play.found.filter((id) => snorkel.life.includes(id)).length; // 이 바다에 사는 생물만 셉니다(돌고래 · 다른 바다 생물 빼고)
  // 누른 것: 바다 생물 도감에 없으면 해녀의 물건 · 자리(테왁 · 불턱)에서 찾습니다
  // 해변 풍경(섬 · 오름 · 등대 …)이면 풍경 설명에서 찾습니다
  const seen = play.creature
    ? (lifeById(play.creature) ?? haenyeoThingById(play.creature) ?? featureInfoById(play.creature))
    : null;
  const surfing = play.mode === "서핑";

  // 서핑: 스페이스 키로도 일어서기 (키보드로 쓰는 사람 · 넓은 화면)
  useEffect(() => {
    if (!surfing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || (e.target as HTMLElement)?.closest("input, select, textarea, button")) return;
      e.preventDefault();
      play.standUp();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [surfing, play]);

  // 지금 동작의 미션 내용. 넓은 화면에서는 장면 위에, 휴대폰에서는 장면 아래에 같은 내용을 보여 줍니다.
  const mission = (
    <>
      <p className="font-bold">{spot.name}</p>
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <span className="inline-flex gap-0.5" aria-hidden="true">
          <span className="size-2.5 rounded-full" style={{ background: look.shallow }} />
          <span className="size-2.5 rounded-full" style={{ background: look.deep }} />
          <span className="size-2.5 rounded-full border border-line" style={{ background: look.sand }} />
        </span>
        {look.note}
      </p>
      {look.features.length > 0 && play.mode !== "스노쿨" && (
        <p className="text-xs text-secondary">🏝️ 섬 · 오름 · 등대 같은 풍경을 눌러 보면 무엇인지 알려 줘요.</p>
      )}
      {presence.status === "live" && (
        <p className="text-xs text-secondary">
          나는 <b>{presence.me.name}</b>(으)로 보여요. 같은 해변을 고른 사람끼리 만나요.
        </p>
      )}
      {play.mode === "줍깅" && (
        <>
          <button type="button" onClick={practice.start} disabled={practicing} className="w-full rounded-lg bg-leaf px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60">
            🧑‍🏫 {practicing ? "단계별 연습 중" : "단계별로 해 보기 (준비 → 줍기 → 정리)"}
          </button>
          <p>주운 쓰레기 <b>{play.picked}</b> · 맞게 나눔 <b>{play.sortedRight}</b></p>
          <p>착한 걸음 점수 <b className="text-secondary">{play.score}</b></p>
          <p className="text-xs text-muted">남은 쓰레기 {play.trashLeft}개</p>
          {course ? (
            <div className="space-y-0.5 rounded bg-leaf/10 px-2 py-1.5 text-xs">
              <p className="font-semibold text-leaf">🚶 진짜 {spot.name} 줍깅 코스</p>
              <p>{course.route}</p>
              <p>👀 많이 보이는 것: {course.look}</p>
              <p className="text-primary">⚠️ {course.care}</p>
              <p className="text-muted">🗑️ 개장 기간엔 해수욕장 수거함, 아니면 동네 클린하우스 · 재활용도움센터 · 숙소로 (요일 · 시간은 지자체 안내)</p>
            </div>
          ) : (
            <p className="text-xs text-muted">이곳은 모래사장이 좁거나 일터(포구)라 실제 줍깅 코스는 따로 두지 않았어요.</p>
          )}
          <p className="text-xs">
            ✨ 비치코밍 발견 <b>{play.metFinds.length}</b> / {BEACH_FINDS.length} · 바르게 고름 <b>{play.goodChoices}</b>
          </p>
          <p className="text-xs">
            🛠️ 새활용 재료 {MATERIALS.map((m) => `${MATERIAL_EMOJI[m]}${play.materials[m]}`).join(" ")}{" "}
            <button type="button" onClick={play.openWorkshop} className="font-semibold text-secondary underline">공방 열기</button>
          </p>
          <p className="text-xs text-leaf">♻️ 초록 고리가 둘린 쓰레기(밧줄 · 페트병)를 바르게 나누면 재료가 돼요. 💎 바다유리는 반짝이는 비치코밍에서!</p>
          {play.eventFind && <p className="animate-pulse text-xs font-semibold text-primary">✨ 모래 위에 반짝이는 게 있어요. 눌러 보세요!</p>}
          <p className="text-xs text-leaf">
            조끼 입은 바다 지킴이를 누르면 줍깅 요령을 알려 줘요.{" "}
            <Link href="/coast/cleanup" className="font-semibold underline">줍깅 방법</Link>
          </p>
          {play.trashLeft === 0 && !play.pending && (
            <button type="button" onClick={play.spreadAgain} className="mt-1 rounded-pill bg-secondary px-3 py-1 text-xs font-semibold text-white">
              한 번 더 줍기
            </button>
          )}
        </>
      )}
      {play.mode === "물질" && (
        <>
          <p>숨비소리 <b>{play.sumbi}</b>번</p>
          <p className="text-xs text-secondary">검은 옷의 해녀 숨비를 눌러 이야기를 들어 보세요.</p>
          <p className="text-xs text-secondary">🟠 해녀 곁에 뜬 테왁 · 🔥 모래밭의 돌담 불턱도 눌러 보세요.</p>
          <p className="text-xs text-muted">가상 체험이에요. 실제 마을어장에 들어가거나 해산물을 따면 안 돼요. 해녀 체험은 공식 프로그램으로만.</p>
        </>
      )}
      {play.mode === "스노쿨" && (
        <>
          <p className="text-xs">
            🌊 수심 <b>{snorkel.depth}</b> · 바닥 <b>{snorkel.bottom}</b> · {snorkel.note}
          </p>
          <p>찾은 바다 생물 <b>{foundCount}</b> / {snorkel.life.length}</p>
          <ul aria-label="이 바다에서 만나는 생물" className="flex flex-wrap gap-1">
            {snorkel.life.map((id) => {
              const got = play.found.includes(id);
              return (
                <li key={id} className={`rounded-pill px-2 py-0.5 text-xs ${got ? "bg-secondary text-white" : "bg-mist text-muted"}`}>
                  {got ? "✓ " : ""}{creatureById(id)?.name}
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-secondary">👀 {snorkel.sights.join(" · ")}</p>
          <p className="text-xs text-primary">⚠️ {snorkel.cautions.join(" · ")}</p>
          <p className="text-xs text-muted">
            만지거나 따지 않고 보기만! 실제 스노쿨링은 구명조끼를 입고, 혼자 말고, 정해진 구역에서만 해요.{" "}
            <Link href="/coast/guide#dive" className="font-semibold text-secondary">안전 안내</Link>
          </p>
        </>
      )}
      {surfing && (
        <>
          <p>파도 점수 <b className="text-secondary">{play.surfScore}</b> · 탄 파도 <b>{play.rides}</b></p>
          <p className="text-xs text-muted">가장 길게 탄 거리 {play.bestRide}m</p>
          <p className="text-xs text-secondary">먼바다에서 너울이 밀려와요. 파도가 내 뒤에 바짝 오면 일어서기!</p>
        </>
      )}
      {play.mode === "요트" && (
        <>
          <p>다음 부표 <b className="text-secondary">{play.nextBuoy + 1}</b> / {BUOYS.length} · 완주 <b>{play.laps}</b>바퀴</p>
          <p className="text-xs text-secondary">노란 고리가 두른 부표 곁으로 바다를 눌러 지나가요. 너울을 넘을 때 배가 출렁여요.</p>
        </>
      )}
      {(play.mode === "서핑" || play.mode === "요트") && (
        <p className="text-xs text-muted">
          실제 {play.mode} 업체 · 운항 시간 · 요금은 지어내지 않았어요. 가기 전에 공식 안내에서 확인하세요.
        </p>
      )}
      {play.sky === "밤" && play.mode !== "스노쿨" && (
        <p className="text-xs text-secondary">
          🌙 수평선의 불빛은 한치잡이 배의 집어등이에요.{" "}
          <Link href="/coast/story#night" className="font-semibold underline">밤바다 이야기</Link>
        </p>
      )}
      {play.mode !== "스노쿨" && <p className="text-xs text-muted">🐬 멀리 뛰어오르는 남방큰돌고래를 눌러 보세요.</p>}
      {spot.dolphin && <p className="rounded bg-secondary/10 px-2 py-1 text-xs text-secondary">🐬 {spot.dolphin}</p>}
    </>
  );

  return (
    <div className="space-y-6">
      <section className="space-y-1">
        <h1 className="text-2xl font-extrabold md:text-3xl">바당마당</h1>
        <p className="text-muted">아바타로 먼저 해 보고, 마음에 들면 직접 와서 해 보세요. {COAST.storyNote}.</p>
        <DataSourceNote status={coast.status} reason={coast.reason} onRetry={coast.retry} />
      </section>

      {/* 휴대폰: 화면 높이의 58% 로 낮추고 둥근 모서리 · 양옆 여백을 둡니다 */}
      <div ref={stageRef} className="relative h-[58vh] min-h-[420px] overflow-hidden rounded-card bg-[#9fd8ef] shadow-sm md:h-[72vh] md:min-h-[520px]">
        {status !== "error" && (
          <SeaScene
            mode={play.mode}
            sky={play.sky}
            look={look}
            snorkel={snorkel}
            trashRound={play.trashRound}
            onPickTrash={play.pickTrash}
            onSumbi={play.surfaced}
            onTalk={play.openTalk}
            onCreature={play.showCreature}
            eventFind={play.eventFind?.id ?? null}
            leftFinds={play.leftFinds}
            onFind={play.openFind}
            crafts={play.crafts}
            onWorkshop={play.openWorkshop}
            onViewCraft={play.viewCraft}
            wearingNecklace={play.wearingNecklace}
            surfTry={play.surfTry}
            onWave={play.wave}
            onBuoy={play.buoy}
            others={presence.others}
            onMove={presence.report}
            practice={practiceView}
            onPracticeItem={practice.touch}
            onReady={() => setStatus("ready")}
            onError={() => setStatus("error")}
          />
        )}

        {status === "loading" && (
          <p className="absolute inset-0 grid place-items-center text-sm font-semibold text-ink">바다를 불러오는 중…</p>
        )}
        {status === "error" && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div className="space-y-2">
              <p className="font-bold">이 기기에서는 3D 장면을 열 수 없어요.</p>
              <p className="text-sm text-muted">대신 해안 지도와 안내를 둘러보세요.</p>
              <Link href="/coast" className="inline-block rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white">
                해안 지도 보기
              </Link>
            </div>
          </div>
        )}

        {/* 위: 장소 · 사용법 · 하늘 · 전체 화면 */}
        <div className={`pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 transition-opacity ${calm ? "opacity-60" : ""}`}>
          <label className="pointer-events-auto flex items-center gap-1.5 rounded-pill bg-white/90 py-1.5 pl-3 pr-2 text-sm font-semibold shadow-md">
            <MapPin size={15} className="text-primary" aria-hidden="true" />
            <span className="sr-only">장소</span>
            <select
              value={spot.id}
              onChange={(e) => {
                setSpotKey(e.target.value);
                play.newBeach(); // 새 해변엔 새 쓰레기(재료 포함)가 깔려요
              }}
              className="max-w-[7.5rem] bg-transparent outline-none md:max-w-[9rem]"
            >
              {places.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          {/* 같은 해변에 함께 접속한 사람 수 (실시간) */}
          <p
            role="status"
            className="pointer-events-auto hidden items-center gap-1.5 rounded-pill bg-white/90 px-3 py-1.5 text-xs font-semibold shadow-md sm:flex"
            title={presence.status === "live" ? `나는 '${presence.me.name}'(으)로 보여요` : undefined}
          >
            <Users size={14} className="text-secondary" aria-hidden="true" />
            {presence.status === "live" && `지금 ${presence.others.length + 1}명 함께`}
            {presence.status === "connecting" && "함께 볼 사람 찾는 중…"}
            {presence.status === "off" && "혼자 보기"}
            {presence.status === "error" && "실시간 연결 안 됨 · 혼자 보기"}
          </p>
          <p className="hidden rounded-pill bg-ink/60 px-3 py-1.5 text-xs text-white lg:block">
            눌러서 이동 · 끌어서 둘러보기 · 해녀와 바다 지킴이를 누르면 이야기해요
          </p>
          <div className="pointer-events-auto flex gap-2">
            <button type="button" className={round} onClick={play.nextSky} aria-label={`하늘 바꾸기 (지금 ${play.sky})`}>
              <SkyIcon size={20} aria-hidden="true" />
            </button>
            <button type="button" className={round} onClick={() => stageRef.current?.requestFullscreen?.()} aria-label="전체 화면">
              <Maximize size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 왼쪽 위: 이 해변의 사진 (누르면 크게). 그 장소 사진이 없으면 칸을 만들지 않음 */}
        {!calm && credit && photo && (
          <button
            type="button"
            onClick={() => setBigPhoto(true)}
            className="absolute left-3 top-16 hidden w-36 overflow-hidden rounded-card bg-white/90 text-left text-xs shadow-md md:block"
            aria-label={`${spot.name} 사진 크게 보기`}
          >
            <span className="relative block aspect-[4/3]">
              <Image src={photo} alt="" fill sizes="144px" className="object-cover" />
            </span>
            <span className="block px-2 py-1 font-semibold">📷 실제 모습 보기</span>
          </button>
        )}
        {bigPhoto && credit && photo && (
          <div role="dialog" aria-label={`${spot.name} 실제 사진`} className="absolute inset-0 z-10 grid place-items-center bg-ink/70 p-4">
            <figure className="w-full max-w-2xl space-y-2 rounded-card bg-white p-3">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                <Image src={photo} alt={`${spot.name} 사진`} fill sizes="672px" className="object-cover" />
              </div>
              <figcaption className="flex items-start justify-between gap-3 text-xs text-muted">
                <span>
                  <b className="text-ink">{spot.name}</b> · 사진: {credit.credit} ·{" "}
                  <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">원본</a>
                  <br />3D 장면은 이 해변의 특징(물빛 · 모래색 · 풍경)을 단순하게 옮긴 거예요.
                </span>
                <button type="button" onClick={() => setBigPhoto(false)} className="rounded-full p-1 hover:bg-mist" aria-label="닫기">
                  <X size={18} aria-hidden="true" />
                </button>
              </figcaption>
            </figure>
          </div>
        )}

        {/* 왼쪽: 해녀 낱말 · 매너 (물멍 중에는 숨김) */}
        {!calm && !practicing && (
          <div className="absolute bottom-20 left-3 flex flex-col gap-2 md:bottom-24">
            {/* 3D 속 해녀를 찾기 어렵거나 키보드로 쓸 때를 위한 버튼 */}
            <button type="button" className={`${round} text-lg`} onClick={() => play.openTalk("haenyeo")} aria-label="해녀 숨비와 이야기">
              <span aria-hidden="true">🤿</span>
            </button>
            <button type="button" className={`${round} text-lg`} onClick={() => play.openTalk("keeper")} aria-label="바다 지킴이와 이야기">
              <span aria-hidden="true">🦺</span>
            </button>
            <button type="button" className={`${round} text-lg`} onClick={play.openWorkshop} aria-label="새활용 공방">
              <span aria-hidden="true">🛠️</span>
            </button>
            <button type="button" className={round} onClick={() => setPanel(panel === "words" ? null : "words")} aria-label="해녀 낱말" aria-pressed={panel === "words"}>
              <BookOpen size={18} aria-hidden="true" />
            </button>
            <button type="button" className={round} onClick={() => setPanel(panel === "manners" ? null : "manners")} aria-label="바다 매너" aria-pressed={panel === "manners"}>
              <ShieldCheck size={18} aria-hidden="true" />
            </button>
          </div>
        )}
        {!calm && !practicing && panel && (
          <div className="absolute bottom-20 left-14 max-h-[55%] w-60 space-y-2 overflow-y-auto rounded-card bg-white/95 p-4 text-sm shadow-lg md:bottom-24 md:left-16 md:w-64">
            {panel === "words" ? (
              <>
                <p className="font-bold">해녀의 바다 낱말</p>
                {HAENYEO_WORDS.map((w) => (
                  <p key={w.word}>
                    <b className="text-primary">{w.word}</b> <span className="text-muted">{w.meaning}</span>
                  </p>
                ))}
              </>
            ) : (
              <>
                <p className="font-bold">바다 매너</p>
                {NOTICES.slice(0, 4).map((n) => (
                  <p key={n.title}>· {n.title}</p>
                ))}
                <Link href="/coast/guide" className="font-semibold text-secondary">
                  자세히 보기 →
                </Link>
              </>
            )}
          </div>
        )}

        {/* 오른쪽: 지금 동작의 미션 (넓은 화면에서만 장면 위에) */}
        {!calm && !practicing && (
          <aside className="absolute right-3 top-16 hidden w-56 space-y-1.5 rounded-card bg-white/90 p-4 text-sm shadow-md md:block">{mission}</aside>
        )}

        {/* 분리배출 문제 / 결과 */}
        {play.pending && (
          <div role="dialog" aria-label="분리배출" className="absolute left-1/2 top-1/2 w-[min(20rem,calc(100%-1.5rem))] -translate-x-1/2 -translate-y-1/2 space-y-3 rounded-card bg-white p-5 text-center shadow-xl">
            <p className="font-bold">{play.pending}을(를) 주웠어요!</p>
            {trashInfo(play.pending).drift && (
              <p className="rounded bg-secondary/10 px-2 py-1 text-xs font-semibold text-secondary">🌊 바다에서 떠밀려 온 해양쓰레기예요</p>
            )}
            {materialFromTrash(play.pending) && (
              <p className="rounded bg-leaf/10 px-2 py-1 text-xs font-semibold text-leaf">
                ♻️ 바르게 나누면 새활용 재료({MATERIAL_EMOJI[materialFromTrash(play.pending)!]} {materialFromTrash(play.pending)})가 돼요
              </p>
            )}
            <p className="text-sm text-muted">어느 수거함에 버릴까요?</p>
            <div className="grid grid-cols-3 gap-2">
              {BINS.map((b) => (
                <button key={b} type="button" onClick={() => play.sortInto(b)} className="rounded-pill border border-line py-2 text-sm font-semibold hover:border-secondary">
                  {b}
                </button>
              ))}
            </div>
          </div>
        )}
        {/* 비치코밍: 쓰레기를 줍다 뜻밖에 만난 것 — 가져갈까, 두고 갈까? */}
        {play.pendingFind && (
          <div role="dialog" aria-label="뜻밖의 발견" className="absolute left-1/2 top-1/2 w-[min(21rem,calc(100%-1.5rem))] -translate-x-1/2 -translate-y-1/2 space-y-3 rounded-card bg-white p-5 text-center shadow-xl">
            <p className="text-sm font-bold text-secondary">✨ 줍깅하다 뜻밖의 발견! — 비치코밍</p>
            <p className="text-4xl" aria-hidden="true">{play.pendingFind.emoji}</p>
            <p className="text-lg font-bold">{play.pendingFind.name}</p>
            <p className="text-sm text-muted">{play.pendingFind.what}</p>
            <p className="text-sm font-semibold">가져갈까요, 두고 갈까요?</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => play.chooseFind(true)} className="rounded-pill border border-line py-2 text-sm font-semibold hover:border-secondary">
                🎒 가져가기
              </button>
              <button type="button" onClick={() => play.chooseFind(false)} className="rounded-pill border border-line py-2 text-sm font-semibold hover:border-secondary">
                📷 사진만 찍고 두기
              </button>
            </div>
          </div>
        )}
        {play.feedback && !practicing && !play.pending && !play.pendingFind && (
          <p role="status" className="absolute left-1/2 top-16 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 rounded-card bg-ink/80 px-4 py-2 text-center text-sm text-white">
            {play.feedback}
          </p>
        )}
        {/* 서핑 · 요트 소식 (파도가 와요 / 탔다 / 놓쳤어요 / 부표 통과) */}
        {play.waveMsg && !play.pending && (
          <p role="status" className="absolute left-1/2 top-1/4 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 rounded-pill bg-white px-4 py-2 text-center text-sm font-bold text-secondary shadow-lg">
            {play.waveMsg}
          </p>
        )}
        {/* 서핑: 일어서기 버튼 (파도가 탈 자리에 오면 주황으로 깜빡여요) */}
        {surfing && status === "ready" && (
          <button
            type="button"
            onClick={play.standUp}
            className={`absolute bottom-16 left-1/2 -translate-x-1/2 rounded-pill px-6 py-3 text-base font-extrabold shadow-xl md:bottom-20 ${
              play.waveReady ? "animate-pulse bg-primary text-white" : "bg-white/95 text-ink"
            }`}
          >
            🏄 일어서기 <span className="hidden text-xs font-semibold opacity-80 md:inline">(스페이스)</span>
          </button>
        )}
        {play.sumbiFlash && (
          <p role="status" className="absolute left-1/2 top-1/3 -translate-x-1/2 rounded-pill bg-white px-4 py-2 font-bold text-secondary shadow-lg">
            호오이~ (숨비소리)
          </p>
        )}

        {/* 해녀 숨비 · 바다 지킴이와 이야기 */}
        {play.talkWith && <NpcTalk who={play.talkWith} index={play.talkIndex} onAsk={play.ask} onClose={play.closeTalk} />}

        {/* 새활용 공방: 모은 재료로 작품 만들기 */}
        {play.workshopOpen && (
          <WorkshopPanel materials={play.materials} crafts={play.crafts} onMake={play.makeCraft} onView={play.viewCraft} onClose={play.closeWorkshop} />
        )}
        {/* 작품 크게 보기 (다 만들었을 때 · 내 작품 · 탁자 위 작품을 눌렀을 때) */}
        {play.viewingCraft && (
          <CraftViewer craftId={play.viewingCraft} onClose={play.closeCraftView} wearing={play.wearingNecklace} onToggleWear={play.toggleNecklace} />
        )}

        {/* 스노쿨: 누른 바다 생물의 이름표 */}
        {/* 누른 바다 생물(스노쿨 생물 · 남방큰돌고래)의 이름표 */}
        {seen && (
          <div role="dialog" aria-label={seen.name} className="absolute bottom-20 left-1/2 w-[min(18rem,calc(100%-1.5rem))] -translate-x-1/2 space-y-1 rounded-card bg-white/95 p-4 text-sm shadow-xl md:bottom-24">
            <div className="flex items-start justify-between gap-2">
              <p className="text-base font-bold">
                {seen.emoji} {seen.name} {seen.jeju && <span className="text-sm font-semibold text-leaf">제주어: {seen.jeju}</span>}
              </p>
              <button type="button" onClick={play.hideCreature} aria-label="닫기" className="rounded-full p-0.5 hover:bg-mist">
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <p className="text-muted">{seen.what}</p>
            <p className="text-xs text-secondary">👀 {seen.tip}</p>
          </div>
        )}

        {/* 물멍: 숨비소리 호흡 안내 */}
        {calm && status === "ready" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-20 flex flex-col items-center gap-1 text-white drop-shadow md:bottom-24">
            <p className="text-3xl font-extrabold">{breath.label}</p>
            <p className="text-sm">{breath.left}초 · 물멍 {clock(play.calmSeconds)}</p>
          </div>
        )}

        {/* 단계별 줍깅 연습: 준비 → 줍기 → 정리 */}
        {practicing && status === "ready" && <CleanupPractice p={practice} part="stage" />}
        {play.mode === "줍깅" && !practicing && status === "ready" && !play.pending && !play.pendingFind && (
          <button
            type="button"
            onClick={practice.start}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-leaf px-4 py-2 text-sm font-bold text-white shadow-lg md:bottom-20"
          >
            🧑‍🏫 단계별로 해 보기
          </button>
        )}

        {/* 아래: 동작 바 (연습 중에는 숨김) */}
        <div className={`absolute inset-x-0 bottom-3 flex justify-center px-2 md:px-3 ${practicing ? "hidden" : ""}`}>
          <div role="group" aria-label="동작" className="no-scrollbar flex gap-1 overflow-x-auto rounded-pill bg-white/90 p-1 shadow-md">
            {MODES.map((m) => (
              <button
                key={m.mode}
                type="button"
                title={m.hint}
                onClick={() => play.setMode(m.mode)}
                aria-pressed={play.mode === m.mode}
                className={`shrink-0 rounded-pill px-2.5 py-1.5 text-xs font-semibold md:px-3 md:py-2 md:text-sm ${
                  play.mode === m.mode ? "bg-primary text-white" : "text-ink hover:bg-mist"
                }`}
              >
                {m.emoji} {m.mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 휴대폰: 장면 아래에 미션 · 함께 보기 · 실제 사진을 차곡차곡 */}
      <div className="grid gap-3 md:hidden">
        {practicing && status === "ready" && <CleanupPractice p={practice} part="page" />}
        <section aria-label="지금 미션" className="space-y-1.5 rounded-card border border-line bg-surface p-4 text-sm">
          {mission}
          <p className="flex items-center gap-1.5 pt-1 text-xs font-semibold text-muted">
            <Users size={14} className="text-secondary" aria-hidden="true" />
            {presence.status === "live" ? `지금 ${presence.others.length + 1}명 함께` : presence.status === "connecting" ? "함께 볼 사람 찾는 중…" : "혼자 보기"}
          </p>
        </section>
        {credit && photo && (
        <button type="button" onClick={() => setBigPhoto(true)} className="flex items-center gap-3 rounded-card border border-line bg-surface p-3 text-left text-sm">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
            <Image src={photo} alt="" fill sizes="64px" className="object-cover" />
          </span>
          <span>
            <span className="block font-semibold">📷 {spot.name} 실제 모습 보기</span>
            <span className="block text-xs text-muted">사진: {credit.credit}</span>
          </span>
        </button>
        )}
      </div>

      <p className="text-sm text-muted">
        {MODES.find((m) => m.mode === play.mode)?.hint}
        {credit && (
          <span className="block text-[11px]">
            사진: {credit.credit} ·{" "}
            <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">원본</a>
          </span>
        )}
      </p>

      {/* 직접 와서 해 보고 싶어지도록: 다음 행동 */}
      <section aria-label="직접 가 보기" className="grid gap-3 md:grid-cols-3">
        <Link href={`/coast?spot=${spot.id}`} className="rounded-card border border-line bg-surface p-4 hover:border-secondary md:p-5">
          <p className="font-bold">🗺️ 진짜 {spot.name} 찾아가기</p>
          <p className="text-sm text-muted">해안 지도에서 가까운 줍깅 해변과 화장실을 함께 보세요.</p>
        </Link>
        <Link href="/coast/story" className="rounded-card border border-line bg-surface p-4 hover:border-secondary md:p-5">
          <p className="font-bold">🐬 바다 이야기</p>
          <p className="text-sm text-muted">바다 생물 도감 · 해녀가 캐는 것 · 한치배 밤바다 · 축제</p>
        </Link>
        <Link href="/coast/guide" className="rounded-card border border-line bg-surface p-4 hover:border-secondary md:p-5">
          <p className="font-bold">🛟 바다 지키기</p>
          <p className="text-sm text-muted">해파리 · 분리배출 · 폭죽 · 해녀 일터 매너 · 줍깅 방법</p>
        </Link>
      </section>
    </div>
  );
}
