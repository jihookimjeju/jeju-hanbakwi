"use client";

// 관리자 'AI 에게 시키기' 칸: 글로 시키면 AI 가 바꿀 내용을 제안하고, 관리자가 고른 것만 반영합니다.
// AI 제안은 바로 DB 에 쓰지 않습니다(서버가 다시 검사, 버린 것은 까닭과 함께 보여 줌).
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useAdminAi } from "@/hooks/useAdminAi";
import { ACTION_LABEL, describeFields } from "@/lib/admin";
import { ADMIN } from "@/lib/brand";
import { btnOutline, btnPrimary, card } from "../ui";

export function AiAssistant({ token, onApplied }: { token: string; onApplied: () => void }) {
  const ai = useAdminAi(token, onApplied);
  const [text, setText] = useState("");

  return (
    <section className={`${card} space-y-3 p-4`} aria-label="AI 에게 시키기">
      <h2 className="flex items-center gap-1.5 text-lg font-bold">
        <Sparkles size={18} className="text-secondary" aria-hidden="true" /> {ADMIN.aiTitle}
      </h2>
      <p className="text-xs text-muted">{ADMIN.aiNote}</p>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          void ai.ask(text);
        }}
      >
        <textarea
          className="min-h-20 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm"
          placeholder={ADMIN.aiPlaceholder}
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className={btnPrimary} disabled={ai.busy !== null || !text.trim()}>
          {ai.busy === "plan" ? "AI 가 생각하는 중… (최대 40초)" : "AI 에게 제안받기"}
        </button>
      </form>

      {ai.error && (
        <p role="alert" className="rounded-xl bg-mist p-3 text-sm text-primary-dark">
          {ai.error}
        </p>
      )}

      {ai.resultText && (
        <div role="status" className="space-y-1 rounded-xl bg-mist p-3 text-sm">
          <p className="font-semibold">{ai.resultText}</p>
          {ai.results
            ?.filter((r) => !r.ok)
            .map((r, i) => (
              <p key={i} className="text-xs text-primary-dark">
                {r.id}: {r.error}
              </p>
            ))}
        </div>
      )}

      {ai.plan && (
        <div className="space-y-3">
          <p className="rounded-xl bg-mist p-3 text-sm">
            <b>AI:</b> {ai.plan.summary || "요약이 없어요."}
          </p>
          {ai.plan.changes.length === 0 ? (
            <p className="text-sm text-muted">반영할 바꿀 내용이 없어요. 지시를 더 구체적으로 적어 보세요.</p>
          ) : (
            <ul className="space-y-2" aria-label="바꿀 내용 미리 보기">
              {ai.plan.changes.map((c, i) => (
                <li key={`${c.action}-${c.id}-${i}`} className="rounded-xl border border-line p-3 text-sm">
                  <label className="flex items-start gap-2">
                    <input type="checkbox" className="mt-1" checked={ai.picked.has(i)} onChange={() => ai.toggle(i)} />
                    <span className="min-w-0 space-y-1">
                      <span className="block font-semibold">
                        <span className={c.action === "delete" ? "text-primary-dark" : "text-secondary"}>{ACTION_LABEL[c.action]}</span> · {c.id}
                      </span>
                      {describeFields(c.fields).map((line) => (
                        <span key={line} className="block break-words text-xs">
                          {line}
                        </span>
                      ))}
                      {c.reason && <span className="block text-xs text-muted">까닭: {c.reason}</span>}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          {ai.plan.dropped.length > 0 && (
            <details className="text-xs text-muted">
              <summary>서버가 버린 제안 {ai.plan.dropped.length}개</summary>
              <ul className="mt-1 space-y-0.5">
                {ai.plan.dropped.map((d, i) => (
                  <li key={i}>
                    {d.action} · {d.id}: {d.why}
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div className="flex flex-wrap gap-2">
            {ai.plan.changes.length > 0 && (
              <button className={btnPrimary} onClick={() => void ai.apply()} disabled={ai.busy !== null || ai.picked.size === 0}>
                {ai.busy === "apply" ? "반영하는 중…" : `고른 ${ai.picked.size}개 반영하기`}
              </button>
            )}
            <button className={btnOutline} onClick={ai.clear} disabled={ai.busy !== null}>
              버리기
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
