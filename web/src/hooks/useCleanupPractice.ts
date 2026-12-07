"use client";

// 바당마당 '단계별 줍깅 연습'의 상태: 지금 단계 · 낀 준비물 · 모래 위에서 처리한 것 · 나눈 것 · 띄울 말.
// 판정과 단계 넘기기는 lib/cleanup-practice.ts 의 순수 함수를 씁니다.
import { useState } from "react";
import {
  answerItem,
  canAdvance,
  EMPTY_FIELD,
  EMPTY_SORT,
  fieldItemById,
  nextStep,
  nextToSort,
  sortInto,
  toggleGear,
  type FieldItem,
  type PracticeStep,
  type SortBin,
} from "@/lib/cleanup-practice";

export function useCleanupPractice() {
  const [on, setOn] = useState(false);
  const [step, setStep] = useState<PracticeStep>("준비");
  const [worn, setWorn] = useState<string[]>([]);
  const [field, setField] = useState(EMPTY_FIELD);
  const [sort, setSort] = useState(EMPTY_SORT);
  const [asking, setAsking] = useState<FieldItem | null>(null); // 지금 '어떻게 할까요?'를 묻는 물건
  const [message, setMessage] = useState<{ text: string; right: boolean } | null>(null);

  const reset = () => {
    setStep("준비");
    setWorn([]);
    setField(EMPTY_FIELD);
    setSort(EMPTY_SORT);
    setAsking(null);
    setMessage(null);
  };

  return {
    on,
    step,
    worn,
    field,
    sort,
    asking,
    message,
    toSort: nextToSort(field.bag, sort),
    ready: canAdvance(step, worn, field, sort),
    mistakes: field.mistakes + sort.mistakes,
    start() {
      reset();
      setOn(true);
    },
    stop() {
      setOn(false);
      reset();
    },
    again: reset,
    wear(name: string) {
      setWorn((w) => toggleGear(w, name));
    },
    next() {
      if (!canAdvance(step, worn, field, sort)) return;
      setStep(nextStep(step));
      setMessage(null);
    },
    /** 3D 모래 위 물건을 눌렀을 때 (줍기 단계에서만, 이미 처리한 것은 무시) */
    touch(id: string) {
      if (step !== "줍기" || field.handled.includes(id)) return;
      setAsking(fieldItemById(id) ?? null);
      setMessage(null);
    },
    choose(right: boolean) {
      if (!asking) return;
      const r = answerItem(field, asking.id, right, worn);
      setField(r.state);
      setMessage({ text: r.message, right: r.right });
      if (r.right) setAsking(null);
    },
    closeAsk() {
      setAsking(null);
    },
    sortInto(bin: SortBin) {
      const item = nextToSort(field.bag, sort);
      if (!item) return;
      const r = sortInto(sort, item.id, bin);
      setSort(r.sort);
      setMessage({ text: r.message, right: r.right });
    },
  };
}
