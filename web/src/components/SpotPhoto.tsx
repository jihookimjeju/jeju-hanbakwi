// 해안 장소의 사진 + 출처(찍은 사람 · 저작권 · 원본). 모두 저작권 없는 사진이고,
// 그 장소 사진이 없으면 제주 해안 예시 사진을 쓰면서 "예시 사진(이 장소가 아님)"이라고 밝힙니다.
import Image from "next/image";
import { photoFor } from "@/lib/coast-photos";

export function SpotPhoto({ spotId, name, compact = false }: { spotId: string; name: string; compact?: boolean }) {
  const photo = photoFor(spotId);

  if (compact) {
    return (
      <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
        <Image src={photo.file} alt="" fill sizes="64px" className={`object-cover ${photo.example ? "opacity-70 grayscale-[30%]" : ""}`} />
        {photo.example && <span className="absolute inset-x-0 bottom-0 bg-ink/60 text-center text-[9px] text-white">예시</span>}
      </span>
    );
  }

  return (
    <figure className="space-y-1">
      <div className="relative aspect-[16/9] overflow-hidden rounded-card">
        <Image src={photo.file} alt={photo.example ? `제주 해안 예시 사진 (${name} 아님)` : `${photo.subject} 사진`} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        {photo.example && (
          <span className="absolute left-2 top-2 rounded-pill bg-ink/70 px-2.5 py-1 text-xs font-semibold text-white">예시 사진 · {name} 아님</span>
        )}
      </div>
      <figcaption className="text-[11px] text-muted">
        사진: {photo.subject} · {photo.author} · {photo.license} ·{" "}
        <a href={photo.source} target="_blank" rel="noopener noreferrer" className="underline">
          원본
        </a>
      </figcaption>
    </figure>
  );
}
