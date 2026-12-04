"use client";

// 풍덩이 창 안의 '내 Gemini 키' 칸. 무료 3번을 다 쓰면 자동으로 열립니다.
// 키는 이 브라우저에만 두고, 물을 때만 서버에 보냅니다(서버는 저장하지 않음).
import { useState } from "react";
import { CHAT } from "@/lib/brand";
import { btnOutline, btnPrimary, inputClass } from "./ui";

type Props = {
  masked: string | null; // 저장된 키(앞뒤 4자만)
  checking: boolean;
  message: string | null;
  onSave: (key: string) => Promise<boolean>;
  onRemove: () => void;
};

export function ChatKeyPanel({ masked, checking, message, onSave, onRemove }: Props) {
  const [value, setValue] = useState("");

  return (
    <div className="space-y-2 rounded-card border border-secondary/30 bg-surface p-3 text-ink">
      <p className="text-xs font-bold">🔑 내 Gemini 키</p>
      {masked ? (
        <div className="flex items-center gap-2 text-xs">
          <span className="flex-1">
            쓰는 중: <code>{masked}</code>
          </span>
          <button type="button" onClick={onRemove} className={`${btnOutline} px-3 py-1 text-xs`}>
            지우기
          </button>
        </div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await onSave(value)) setValue("");
          }}
          className="flex gap-2"
        >
          <input
            type="password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="AIza… 로 시작하는 키"
            aria-label="내 Gemini 키"
            autoComplete="off"
            className={inputClass}
          />
          <button type="submit" disabled={checking || !value.trim()} className={`${btnPrimary} shrink-0 px-3`}>
            {checking ? "확인 중" : "확인 · 저장"}
          </button>
        </form>
      )}
      {message && <p className="text-xs text-primary">{message}</p>}
      <p className="text-[11px] leading-relaxed text-muted">
        {CHAT.keyNote}{" "}
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-secondary underline">
          Google AI Studio 에서 키 만들기 ↗
        </a>
      </p>
    </div>
  );
}
