"use client";

// 개인정보 수집 · 이용 동의 창. 구글 로그인(= 회원 가입) 전에 띄우고, 필수 항목 둘을 모두 체크해야 '동의하고 계속'이 눌립니다.
// mode "before": 로그인 전 (취소하면 그냥 닫음) / "after": 로그인은 했는데 지금 방침에 동의가 없을 때 (취소하면 로그아웃)
// 글은 lib/privacy.ts 에서 옵니다. 전문은 /privacy 페이지.
import Link from "next/link";
import { useId, useState } from "react";
import { canAgree } from "@/lib/consent";
import { CONSENT_CHECKS, CONSENT_NOTE, CONSENT_SUMMARY } from "@/lib/privacy";
import { btnOutline, btnPrimary } from "./ui";

type Props = {
  mode: "before" | "after";
  busy: boolean;
  error: string | null;
  onAgree: () => void;
  onCancel: () => void;
};

export function ConsentDialog({ mode, busy, error, onAgree, onCancel }: Props) {
  const [privacy, setPrivacy] = useState(false);
  const [age14, setAge14] = useState(false);
  const titleId = useId();

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-2 sm:items-center">
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-card border border-line bg-surface shadow-2xl">
        <div className="space-y-3 overflow-y-auto p-4 text-sm text-ink">
          <h2 id={titleId} className="text-lg font-extrabold">
            개인정보 수집 · 이용 동의
          </h2>
          <p className="text-muted">
            {mode === "before" ? "구글로 로그인하면 회원으로 가입돼요. 먼저 아래 내용을 읽고 동의해 주세요." : "방침이 새로 생겼거나 바뀌었어요. 동의해야 로그인한 채로 쓸 수 있어요."}
          </p>
          <dl className="space-y-2 rounded-card bg-mist p-3 text-xs">
            {CONSENT_SUMMARY.map((row) => (
              <div key={row.label}>
                <dt className="font-bold">{row.label}</dt>
                <dd className="text-muted">{row.text}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-muted">{CONSENT_NOTE}</p>
          <Link href="/privacy" target="_blank" className="inline-block text-xs font-semibold text-secondary underline">
            개인정보 처리방침 전문 보기 ↗
          </Link>
          <label className="flex items-start gap-2">
            <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
            <span>{CONSENT_CHECKS.privacy}</span>
          </label>
          <label className="flex items-start gap-2">
            <input type="checkbox" checked={age14} onChange={(e) => setAge14(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
            <span>{CONSENT_CHECKS.age14}</span>
          </label>
          {error && <p className="rounded-card border border-primary/40 p-2 text-xs">{error}</p>}
        </div>
        <div className="flex gap-2 border-t border-line p-3">
          <button type="button" onClick={onCancel} disabled={busy} className={`${btnOutline} flex-1`}>
            {mode === "before" ? "동의하지 않음" : "동의 안 함 · 로그아웃"}
          </button>
          <button type="button" onClick={onAgree} disabled={busy || !canAgree(privacy, age14)} className={`${btnPrimary} flex-1`}>
            동의하고 계속
          </button>
        </div>
      </div>
    </div>
  );
}
