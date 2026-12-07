// 해안 화면 공통 틀: 맨 위에 늘 '학습용' 표시를 붙입니다. (기업 과제 조건)
import type { Metadata } from "next";
import { LearningBadge } from "@/components/LearningBadge";
import { COAST } from "@/lib/brand";

export const metadata: Metadata = { title: COAST.title, description: COAST.description };

export default function CoastLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LearningBadge />
      {/* pt-6: 화면 맨 위의 제목 띠(PageHero)는 이 여백을 지워 학습용 띠에 바로 붙고, 제목 띠가 없는 화면은 띄워 둡니다 */}
      <div className="pt-6">{children}</div>
    </>
  );
}
