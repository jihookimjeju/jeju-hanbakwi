// 기업 과제 조건: 결과물에 '학습용'이라는 표시를 합니다. 해안 화면 맨 위에 늘 붙습니다.
import { GraduationCap } from "lucide-react";
import { COAST } from "@/lib/brand";

export function LearningBadge() {
  return (
    <p className="flex items-start gap-2 rounded-card border border-secondary/30 bg-secondary/5 px-4 py-2.5 text-xs text-secondary">
      <GraduationCap size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{COAST.learningNote}</span>
    </p>
  );
}
