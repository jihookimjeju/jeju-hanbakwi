// 해안 장소의 실제 사진 + 출처(저작자 · 라이선스 · 원본). 사진이 없으면 바다색 대체 그림.
import Image from "next/image";
import { Waves } from "lucide-react";
import { COAST_PHOTOS, photoUrl } from "@/lib/coast-photos";

export function SpotPhoto({ spotId, name, compact = false }: { spotId: string; name: string; compact?: boolean }) {
  const url = photoUrl(spotId);
  const credit = COAST_PHOTOS[spotId];

  if (!url || !credit) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-[#a7e3c4] to-secondary text-white ${compact ? "size-16 shrink-0 rounded-xl" : "aspect-[16/9] rounded-card"}`}>
        <span className="flex flex-col items-center gap-1 text-xs">
          <Waves size={compact ? 20 : 32} aria-hidden="true" />
          {!compact && "알맞은 공개 사진을 아직 찾지 못했어요"}
        </span>
      </div>
    );
  }

  if (compact) {
    return (
      <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
        <Image src={url} alt="" fill sizes="64px" className="object-cover" />
      </span>
    );
  }

  return (
    <figure className="space-y-1">
      <div className="relative aspect-[16/9] overflow-hidden rounded-card">
        <Image src={url} alt={`${credit.subject} 실제 사진`} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
      </div>
      <figcaption className="text-[11px] text-muted">
        사진: {credit.subject} · {credit.author} · {credit.license} ·{" "}
        <a href={credit.source} target="_blank" rel="noopener noreferrer" className="underline">
          원본
        </a>
        {credit.subject !== name && " (장소 근처의 모습)"}
      </figcaption>
    </figure>
  );
}
