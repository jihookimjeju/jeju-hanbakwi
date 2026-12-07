// 해변 파라솔 아이콘. lucide 의 Umbrella 는 비 오는 날 우산(손잡이 갈고리)이라 직접 그렸어요.
// lucide 아이콘과 같은 24칸 · 선 굵기 방식이라 나란히 써도 어울립니다.
import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement> & { color?: string; strokeWidth?: number };

export function BeachUmbrella({ color = "currentColor", strokeWidth = 2, ...rest }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      {/* 비스듬히 꽂힌 파라솔: 넓고 납작한 덮개 + 물결 아랫단 + 곧은 기둥 */}
      <g transform="rotate(-18 12 12)">
        <path d="M2.5 10.5 C4 4.5 20 4.5 21.5 10.5" />
        <path d="M2.5 10.5 q2.4 -1.6 4.75 0 q2.4 -1.6 4.75 0 q2.4 -1.6 4.75 0 q2.4 -1.6 4.75 0" />
        <path d="M12 6 V21" />
      </g>
      {/* 모래 */}
      <path d="M4 21.5 H20" />
    </svg>
  );
}
