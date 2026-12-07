"use client";

// 바당마당 '단계별 줍깅 연습' 화면: 3D 장면 위에 단계 띠 · 단계별 칸 · '어떻게 할까요?' 창 · 칭찬 화면을 띄웁니다.
// 상태는 useCleanupPractice, 판정은 lib/cleanup-practice.ts 에 있어요. 내용은 '줍깅 방법' 화면과 같은 cleanup.ts.
import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { useCleanupPractice } from "@/hooks/useCleanupPractice";
import { CLEANUP_GEAR, DROP_OFF } from "@/lib/cleanup";
import { baggedName, choicesFor, FIELD_ITEMS, praiseFor, PRACTICE_STEPS, SORT_BINS } from "@/lib/cleanup-practice";

type Practice = ReturnType<typeof useCleanupPractice>;

// 단계 칸 자리: 넓은 화면은 장면 아래 가운데에 띄우고, 휴대폰은 아바타 · 모래 위 물건을 가리지 않게 장면 밑에 둡니다.
const PANEL = {
  stage: "absolute bottom-2 left-1/2 hidden max-h-[48%] w-[34rem] -translate-x-1/2 space-y-2 overflow-y-auto rounded-card bg-white/95 p-4 text-sm shadow-lg md:block",
  page: "space-y-2 rounded-card border border-line bg-surface p-4 text-sm md:hidden",
};
const nextBtn = "w-full rounded-lg bg-primary py-2 text-sm font-bold text-white disabled:bg-line disabled:text-muted";

function Message({ p }: { p: Practice }) {
  if (!p.message?.text) return null;
  return (
    <p role="status" className={`rounded-lg px-2 py-1.5 text-xs ${p.message.right ? "bg-leaf/10 text-leaf-dark" : "bg-primary/10 text-primary-dark"}`}>
      {p.message.text}
    </p>
  );
}

/** part="stage": 3D 장면 위(단계 띠 · 물어보는 창 · 칭찬 화면 + 넓은 화면의 단계 칸), part="page": 휴대폰에서 장면 밑의 단계 칸 */
export function CleanupPractice({ p, part }: { p: Practice; part: "stage" | "page" }) {
  const panel = PANEL[part];
  const onStage = part === "stage";
  const [lastGear, setLastGear] = useState<string | null>(null);
  const stepNo = PRACTICE_STEPS.indexOf(p.step);
  const praise = praiseFor(p.mistakes);

  return (
    <>
      {/* 위: 단계 띠 (지금 단계 · 지난 단계 표시) + 그만하기 */}
      {onStage && (
        <div className="absolute inset-x-2 top-14 flex items-center justify-center gap-1 md:top-16">
          <ol aria-label="연습 단계" className="flex gap-1 rounded-lg bg-white/90 p-1 text-xs font-semibold shadow-md">
            {PRACTICE_STEPS.map((s, i) => (
              <li
                key={s}
                aria-current={s === p.step ? "step" : undefined}
                className={`rounded-md px-2 py-1 ${s === p.step ? "bg-secondary text-white" : i < stepNo || p.step === "끝" ? "text-leaf" : "text-muted"}`}
              >
                {i < stepNo || p.step === "끝" ? "✓" : i + 1} {s}
              </li>
            ))}
          </ol>
          <button type="button" onClick={p.stop} className="rounded-lg bg-white/90 px-2 py-1.5 text-xs font-semibold text-muted shadow-md hover:text-ink">
            그만하기
          </button>
        </div>
      )}

      {/* 1단계 준비 */}
      {p.step === "준비" && (
        <section aria-label="1단계 준비" className={panel}>
          <p className="font-bold">
            1단계 준비 · 준비물을 눌러 챙겨 주세요 <span className="text-secondary">({p.worn.length}/{CLEANUP_GEAR.length})</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {CLEANUP_GEAR.map((g) => {
              const on = p.worn.includes(g.name);
              return (
                <button
                  key={g.name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    p.wear(g.name);
                    setLastGear(on ? null : g.name);
                  }}
                  className={`rounded-lg border px-2 py-1 text-xs font-semibold md:py-1.5 ${on ? "border-secondary bg-secondary text-white" : "border-line bg-surface hover:border-secondary"}`}
                >
                  {on ? "✓" : g.icon} {g.name}
                </button>
              );
            })}
          </div>
          {lastGear && (
            <p className="text-xs text-muted">
              {CLEANUP_GEAR.find((g) => g.name === lastGear)?.icon} <b className="text-ink">{lastGear}</b> — {CLEANUP_GEAR.find((g) => g.name === lastGear)?.why}
            </p>
          )}
          <button type="button" onClick={p.next} disabled={!p.ready} className={nextBtn}>
            {p.ready ? "다 챙겼어요! 2단계 줍기로 →" : "준비물을 모두 챙기면 다음으로 가요"}
          </button>
        </section>
      )}

      {/* 2단계 줍기 */}
      {p.step === "줍기" && !p.asking && (
        <section aria-label="2단계 줍기" className={panel}>
          <p className="font-bold">
            2단계 줍기 · 노란 고리를 눌러 보세요 <span className="text-secondary">({p.field.handled.length}/{FIELD_ITEMS.length})</span>
          </p>
          <p className="text-xs text-muted">쓰레기만 있는 게 아니에요. 그대로 둘 것 · 알릴 것도 있어요. 처리한 곳은 초록 고리가 돼요.</p>
          {/* 3D 를 누르기 어려운 사람(키보드 · 화면 읽기)을 위한 목록 */}
          <div className="flex flex-wrap gap-1">
            {FIELD_ITEMS.map((f) => {
              const done = p.field.handled.includes(f.id);
              return (
                <button key={f.id} type="button" onClick={() => p.touch(f.id)} disabled={done} className={`rounded-md px-1.5 py-0.5 text-xs ${done ? "bg-leaf/10 text-leaf" : "bg-mist hover:bg-line"}`}>
                  {done ? "✓" : f.emoji} {f.name}
                </button>
              );
            })}
          </div>
          <Message p={p} />
          {p.ready && (
            <button type="button" onClick={p.next} className={nextBtn}>
              모두 처리했어요! 3단계 정리로 →
            </button>
          )}
        </section>
      )}
      {onStage && p.asking && (
        <div role="dialog" aria-label={`${p.asking.name} 어떻게 할까요`} className="absolute left-1/2 top-1/2 w-[min(21rem,calc(100%-1rem))] -translate-x-1/2 -translate-y-1/2 space-y-2.5 rounded-card bg-white p-4 text-center shadow-xl">
          <div className="flex items-start justify-between">
            <span className="text-3xl" aria-hidden="true">{p.asking.emoji}</span>
            <button type="button" onClick={p.closeAsk} aria-label="닫기" className="rounded-full p-1 hover:bg-mist">
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <p className="text-base font-bold">{p.asking.name}</p>
          <p className="text-sm text-muted">어떻게 할까요?</p>
          <div className="grid gap-2">
            {choicesFor(p.asking).map((c) => (
              <button key={c.label} type="button" onClick={() => p.choose(c.right)} className="rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:border-secondary">
                {c.label}
              </button>
            ))}
          </div>
          <Message p={p} />
        </div>
      )}

      {/* 3단계 정리 */}
      {p.step === "정리" && (
        <section aria-label="3단계 정리" className={panel}>
          <p className="font-bold">
            3단계 정리 · 봉투 속 것을 나눠 담아요 <span className="text-secondary">({p.sort.sorted.length}/{p.field.bag.length})</span>
          </p>
          {p.toSort ? (
            <>
              <p className="text-base">
                <span aria-hidden="true">{p.toSort.emoji}</span> <b>{baggedName(p.toSort)}</b>은(는) 어디에?
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {SORT_BINS.map((b) => (
                  <button key={b} type="button" onClick={() => p.sortInto(b)} className="rounded-lg border border-line py-1.5 text-xs font-semibold hover:border-secondary md:text-sm">
                    {b}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          <Message p={p} />
          {p.ready && (
            <button type="button" onClick={p.next} className={nextBtn}>
              다 나눴어요! 버리러 가기 →
            </button>
          )}
        </section>
      )}

      {/* 끝: 버리는 곳 안내 + 칭찬 */}
      {/* 휴대폰은 단계 칸을 보던 자리(장면 밑)에 그대로 이어서 보여 줍니다 */}
      {p.step === "끝" && (
        <div
          role="dialog"
          aria-label="줍깅 연습 끝"
          className={
            onStage
              ? "absolute bottom-2 left-1/2 top-24 hidden w-[30rem] -translate-x-1/2 space-y-2 overflow-y-auto rounded-card bg-white p-4 text-sm shadow-xl md:block"
              : "space-y-2 rounded-card border border-line bg-surface p-4 text-sm md:hidden"
          }
        >
          <div className="text-center">
            <p className="text-4xl" aria-hidden="true">{praise.badge}</p>
            <p className="text-lg font-extrabold">{praise.title}</p>
            <p className="text-muted">{praise.text}</p>
            <p className="text-xs text-muted">
              준비물 {CLEANUP_GEAR.length}개 · 처리 {FIELD_ITEMS.length}곳 · 나눠 담기 {p.field.bag.length}개 · 실수 {p.mistakes}번
            </p>
          </div>
          <p className="font-bold">🗑️ 이제 어디에 버릴까요?</p>
          <ul className="list-disc space-y-1 pl-5 text-xs">
            {DROP_OFF.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button type="button" onClick={p.again} className="rounded-lg border border-line py-2 font-semibold hover:border-secondary">
              다시 해 보기
            </button>
            <button type="button" onClick={p.stop} className="rounded-lg bg-primary py-2 font-bold text-white">
              끝내기
            </button>
          </div>
          <Link href="/coast/cleanup" className="block text-center text-xs font-semibold text-secondary underline">
            줍깅 방법 자세히 보기
          </Link>
        </div>
      )}
    </>
  );
}
