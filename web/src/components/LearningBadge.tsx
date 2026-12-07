// 기업 과제 조건: 결과물에 '학습용'이라는 표시를 합니다. 해안 화면 맨 위에 늘 붙습니다.
// 머리글 바로 아래 화면 폭 전체의 얇은 띠로 둡니다. (카드 상자로 두면 앱 화면처럼 보여서)
import { GraduationCap } from "lucide-react";
import { COAST } from "@/lib/brand";

export function LearningBadge() {
  return (
    <p className="relative left-1/2 -mt-6 w-screen -translate-x-1/2 border-b border-secondary/20 bg-secondary/5 text-xs text-secondary">
      <span className="mx-auto flex max-w-6xl items-start gap-2 px-4 py-2">
        <GraduationCap size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>{COAST.learningNote}</span>
      </span>
    </p>
  );
}
