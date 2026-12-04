"use client";

// 모든 화면 오른쪽 아래의 '풍덩이' 챗봇 창. 답은 서버(POST /chat)가 Gemini 로 만들고,
// 화면은 답 · 답에 나온 장소(해안 지도로 이어짐) · 공식 링크만 보여 줍니다.
// 로그인 안 해도 처음 3번은 무료(브라우저의 익명 id 로 셈). 다 쓰면 '로그인하거나 내 키 넣기'를 안내합니다.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAiKey } from "@/hooks/useAiKey";
import { useChat } from "@/hooks/useChat";
import { loadOrCreateAnonId } from "@/lib/anonId";
import { CHAT } from "@/lib/brand";
import { CHAT_SUGGESTIONS, MESSAGE_MAX, spotHref, usageLabel } from "@/lib/chat";
import { useAuth } from "./AuthProvider";
import { ChatKeyPanel } from "./ChatKeyPanel";
import { btnPrimary, inputClass } from "./ui";

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [keyOpen, setKeyOpen] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const auth = useAuth();
  const aiKey = useAiKey(auth.token);
  // 익명 id 는 브라우저에만 있어요. 서버에서 그릴 때는 null (창을 연 뒤에만 쓰여서 어긋나지 않아요)
  const [anonId] = useState<string | null>(() => (typeof window === "undefined" ? null : loadOrCreateAnonId(window.localStorage)));
  const { messages, loading, error, errorCode, send, retry, canRetry, freeLeft } = useChat(auth.token, anonId, aiKey.key, open);
  const listRef = useRef<HTMLDivElement>(null);
  const loggedIn = auth.token !== null;
  // 무료를 다 썼거나 키가 틀렸으면 키 칸을 오류 바로 아래에 엽니다 (🔑 로 연 것은 맨 위에)
  const keyByError = errorCode === "free_used_up" || errorCode === "bad_key";
  const usedUpAnon = !loggedIn && errorCode === "free_used_up";
  const keyPanel = <ChatKeyPanel masked={aiKey.masked} checking={aiKey.checking} message={aiKey.message} onSave={aiKey.save} onRemove={aiKey.remove} />;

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
          <p className="text-xs opacity-90">{usageLabel(freeLeft, aiKey.key !== null, loggedIn) || CHAT.tagline}</p>
        </div>
        <button type="button" onClick={() => setKeyOpen((v) => !v)} aria-label="내 Gemini 키" title="내 Gemini 키" className="rounded-pill px-2 py-1 text-sm hover:bg-white/20">
          🔑
        </button>
        <button type="button" onClick={() => setOpen(false)} aria-label="챗봇 닫기" className="rounded-pill px-2 py-1 text-lg hover:bg-white/20">
          ×
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-mist p-3 text-sm">
        <p className="rounded-card bg-surface p-3 text-ink">{CHAT.greeting}</p>
        {!loggedIn && !usedUpAnon && (
          <p className="text-xs text-muted">
            🎁 {CHAT.anonFree}
            {auth.configured && (
              <>
                {" · "}
                <button type="button" onClick={() => void auth.signInWithGoogle()} disabled={auth.loading} className="font-semibold text-secondary underline">
                  구글로 로그인
                </button>
              </>
            )}
          </p>
        )}
        {keyOpen && !keyByError && keyPanel}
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
        {usedUpAnon && (
          <div className="space-y-2 rounded-card border border-secondary/30 bg-surface p-3 text-ink">
            <p>{CHAT.usedUpAnon}</p>
            {auth.configured ? (
              <button type="button" onClick={() => void auth.signInWithGoogle()} disabled={auth.loading} className={`${btnPrimary} w-full`}>
                구글로 로그인하고 3번 더
              </button>
            ) : (
              <p className="text-xs text-muted">로그인 설정이 아직 없어요. (Supabase 주소 · 공개 키)</p>
            )}
          </div>
        )}
        {error && !usedUpAnon && (
          <div className="rounded-card border border-primary/40 bg-surface p-3 text-ink">
            <p>답을 받지 못했어요: {error}</p>
            {errorCode === "consent_required" && (
              <button type="button" onClick={auth.requireConsent} className="mt-2 text-xs font-semibold text-primary underline">
                동의하기
              </button>
            )}
            {errorCode === "login_required" && auth.configured && (
              <button type="button" onClick={() => void auth.signInWithGoogle()} className="mt-2 text-xs font-semibold text-primary underline">
                다시 로그인
              </button>
            )}
            {canRetry && errorCode !== "login_required" && errorCode !== "consent_required" && (
              <button type="button" onClick={retry} className="mt-2 text-xs font-semibold text-primary underline">
                다시 보내기
              </button>
            )}
          </div>
        )}
        {keyByError && keyPanel}
        {usedUpAnon && canRetry && aiKey.key && (
          <button type="button" onClick={retry} className="text-xs font-semibold text-primary underline">
            내 키로 다시 보내기
          </button>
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
      <p className="px-3 pb-1 text-[11px] text-muted">{CHAT.note}</p>
      <p className="px-3 pb-2 text-[11px] text-muted">
        {!loggedIn && <>{CHAT.privacyNote} </>}
        <Link href="/privacy" onClick={() => setOpen(false)} className="font-semibold text-secondary underline">
          {CHAT.privacyLink}
        </Link>
        {loggedIn && (
          <>
            {" · "}
            <button type="button" onClick={() => void auth.signOut()} className="underline">
              로그아웃
            </button>
            {" · "}
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm(CHAT.withdrawAsk)) return;
                setWithdrawError(await auth.withdrawConsent());
              }}
              className="underline"
            >
              {CHAT.withdraw}
            </button>
          </>
        )}
        {withdrawError && <span className="block text-primary">철회하지 못했어요: {withdrawError}</span>}
      </p>
    </section>
  );
}
