// 해안 장소의 사진 + 출처(찍은 사람 · 라이선스 · 원본). 사진과 출처는 서버(또는 웹 샘플)가 준 값을 그대로 씁니다.
// 그 장소 사진이 없어 예시 사진을 쓰면 "예시 사진(이 장소가 아님)"이라고 밝힙니다.
import Image from "next/image";
import { Waves } from "lucide-react";
import type { PlacePhoto } from "@/lib/coast-place";

export function SpotPhoto({ photo, name, compact = false }: { photo: PlacePhoto | null; name: string; compact?: boolean }) {
  // 사진이 아예 없으면 바다색 대체 그림
  if (!photo) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-[#a7e3c4] to-secondary text-white ${compact ? "size-16 shrink-0 rounded-xl" : "aspect-[16/9] rounded-card"}`}>
        <Waves size={compact ? 20 : 32} aria-hidden="true" />
      </div>
    );
  }

  if (compact) {
    return (
      <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
        <Image src={photo.url} alt="" fill sizes="64px" className={`object-cover ${photo.example ? "opacity-70 grayscale-[30%]" : ""}`} />
        {photo.example && <span className="absolute inset-x-0 bottom-0 bg-ink/60 text-center text-[9px] text-white">예시</span>}
      </span>
    );
  }

  return (
    <figure className="space-y-1">
      <div className="relative aspect-[16/9] overflow-hidden rounded-card">
        <Image src={photo.url} alt={photo.example ? `제주 해안 예시 사진 (${name} 아님)` : `${name} 사진`} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        {photo.example && (
          <span className="absolute left-2 top-2 rounded-pill bg-ink/70 px-2.5 py-1 text-xs font-semibold text-white">예시 사진 · {name} 아님</span>
        )}
      </div>
      <figcaption className="text-[11px] text-muted">
        사진: {photo.credit}
        {photo.sourceUrl && (
          <>
            {" · "}
            <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
              원본
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
