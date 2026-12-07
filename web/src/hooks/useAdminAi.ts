"use client";

// 관리자 'AI 에게 시키기'의 상태: 지시 보내기 → 미리 보기(고를 수 있음) → 고른 것만 반영 → 결과.
// AI(Gemini)는 서버가 부릅니다. 화면은 서버 주소(/admin/ai)만 불러요. (AGENTS.md)
import { useCallback, useState } from "react";
import { applyAdminAi, friendlyError, planAdminAi } from "@/lib/api";
import { applySummary, type AiApplyResult, type AiPlan } from "@/lib/admin";

export function useAdminAi(token: string | null, onApplied: () => void) {
  const [plan, setPlan] = useState<AiPlan | null>(null);
  const [picked, setPicked] = useState<Set<number>>(new Set()); // 반영할 줄 번호
  const [busy, setBusy] = useState<"plan" | "apply" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AiApplyResult[] | null>(null);
  const [resultText, setResultText] = useState<string | null>(null);

  const ask = useCallback(
    async (instruction: string) => {
      if (!token || !instruction.trim()) return;
      setBusy("plan");
      setError(null);
      setResults(null);
      setResultText(null);
      try {
        const next = await planAdminAi(token, instruction.trim());
        setPlan(next);
        setPicked(new Set(next.changes.map((_, i) => i))); // 처음에는 모두 고른 채로
      } catch (err) {
        setPlan(null);
        setError(friendlyError(err));
      } finally {
        setBusy(null);
      }
    },
    [token],
  );

  const toggle = useCallback((i: number) => {
    setPicked((before) => {
      const next = new Set(before);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }, []);

  const apply = useCallback(async () => {
    if (!token || !plan) return;
    const chosen = plan.changes.filter((_, i) => picked.has(i));
    if (chosen.length === 0) return;
    setBusy("apply");
    setError(null);
    try {
      const done = await applyAdminAi(token, chosen);
      setResults(done);
      setResultText(applySummary(done));
      setPlan(null); // 같은 제안을 두 번 반영하지 않게 닫습니다
      onApplied();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(null);
    }
  }, [token, plan, picked, onApplied]);

  const clear = useCallback(() => {
    setPlan(null);
    setResults(null);
    setResultText(null);
    setError(null);
  }, []);

  return { plan, picked, toggle, busy, error, results, resultText, ask, apply, clear };
}
