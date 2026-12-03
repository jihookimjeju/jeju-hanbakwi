"use client";

// 모든 화면 오른쪽 아래의 '풍덩이' 챗봇 창. 답은 서버(POST /chat)가 Gemini 로 만들고,
// 화면은 답 · 답에 나온 장소(해안 지도로 이어짐) · 공식 링크만 보여 줍니다.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useChat } from "@/hooks/useChat";
import { CHAT } from "@/lib/brand";
import { CHAT_SUGGESTIONS, MESSAGE_MAX, spotHref } from "@/lib/chat";
import { btnPrimary, inputClass } from "./ui";

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const { messages, loading, error, send, retry, canRetry } = useChat();
  const listRef = useRef<HTMLDivElement>(null);

  // 새 말풍선이 오면 맨 아래로
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, error]);

  const submit = (q: string) => {
    void send(q);
    setText("");
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-pill bg-secondary px-4 py-3 text-sm font-bold text-white shadow-lg hover:opacity-90"
      >
        <span aria-hidden>🐬</span> {CHAT.name}
      </button>
    );
  }

  return (
    <section
      aria-label={CHAT.name}
      className="fixed inset-x-2 bottom-2 z-50 flex max-h-[80vh] flex-col overflow-hidden rounded-card border border-line bg-surface shadow-2xl sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-96"
    >
      <header className="flex items-center gap-2 bg-secondary px-4 py-3 text-white">
        <span aria-hidden>🐬</span>
        <div className="flex-1">
          <h2 className="text-sm font-bold">{CHAT.name}</h2>
          <p className="text-xs opacity-90">{CHAT.tagline}</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="챗봇 닫기" className="rounded-pill px-2 py-1 text-lg hover:bg-white/20">
          ×
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-mist p-3 text-sm">
        <p className="rounded-card bg-surface p-3 text-ink">{CHAT.greeting}</p>
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-1.5">
            {CHAT_SUGGESTIONS.map((q) => (
              <button key={q} type="button" onClick={() => submit(q)} className="rounded-pill border border-line bg-surface px-3 py-1.5 text-xs text-ink hover:border-secondary">
                {q}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <p key={i} className="ml-8 whitespace-pre-wrap rounded-card bg-secondary p-3 text-white">
              {m.text}
            </p>
          ) : (
            <div key={i} className="mr-4 space-y-2 rounded-card bg-surface p-3 text-ink">
              {m.mode === "guide" && <p className="text-xs font-semibold text-primary">간단 안내 (AI 가 쉬는 중이라 정해진 자료로 답했어요)</p>}
              <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
              {m.spots && m.spots.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {m.spots.map((s) => (
                    <Link key={s.id} href={spotHref(s.id)} onClick={() => setOpen(false)} className="rounded-pill bg-leaf px-2.5 py-1 text-xs font-semibold text-white hover:bg-leaf-dark">
                      📍 {s.name}
                    </Link>
                  ))}
                </div>
              )}
              {m.links && m.links.length > 0 && (
                <ul className="space-y-1 border-t border-line pt-2 text-xs">
                  <li className="text-muted">공식 링크에서 확인하세요</li>
                  {m.links.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noreferrer" className="text-secondary underline">
                        {l.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ),
        )}

        {loading && <p className="mr-4 rounded-card bg-surface p-3 text-muted">풍덩이가 생각하는 중… 🌊</p>}
        {error && (
          <div className="rounded-card border border-primary/40 bg-surface p-3 text-ink">
            <p>답을 받지 못했어요: {error}</p>
            {canRetry && (
              <button type="button" onClick={retry} className="mt-2 text-xs font-semibold text-primary underline">
                다시 보내기
              </button>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
        className="flex gap-2 border-t border-line p-2"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MESSAGE_MAX}
          placeholder="예: 서쪽 바다 줍깅 코스 짜 줘"
          aria-label="챗봇에게 물어보기"
          className={inputClass}
        />
        <button type="submit" disabled={loading || !text.trim()} className={`${btnPrimary} shrink-0 px-4`}>
          보내기
        </button>
      </form>
      <p className="px-3 pb-2 text-[11px] text-muted">{CHAT.note}</p>
    </section>
  );
}
