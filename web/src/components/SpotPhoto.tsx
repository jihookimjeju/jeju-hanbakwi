// 해안 장소의 사진 + 출처(찍은 사람 · 라이선스 · 원본). 사진과 출처는 서버(또는 웹 샘플)가 준 값을 그대로 씁니다.
// 그 장소 사진이 없으면 다른 곳 사진(예시)을 쓰지 않고 바다색 대체 그림만 그립니다.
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
        <Image src={photo.url} alt="" fill sizes="64px" className="object-cover" />
      </span>
    );
  }

  return (
    <figure className="space-y-1">
      <div className="relative aspect-[16/9] overflow-hidden rounded-card">
        <Image src={photo.url} alt={`${name} 사진`} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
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
