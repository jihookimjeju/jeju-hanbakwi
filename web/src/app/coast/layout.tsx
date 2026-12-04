// 해안 화면 공통 틀: 맨 위에 늘 '학습용' 표시를 붙입니다. (기업 과제 조건)
import type { Metadata } from "next";
import { LearningBadge } from "@/components/LearningBadge";
import { COAST } from "@/lib/brand";

export const metadata: Metadata = { title: COAST.title, description: COAST.description };

export default function CoastLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <LearningBadge />
      {children}
    </div>
  );
}
