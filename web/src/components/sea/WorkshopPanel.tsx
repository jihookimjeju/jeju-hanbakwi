// 새활용 공방 창: 모은 재료를 보고, 작품을 골라 만들어요. 만든 작품은 3D 공방 탁자 위에 놓여요.
// 계산(재료가 충분한지, 남는 재료)은 lib/upcycle.ts 의 순수 함수를 씁니다.
import Link from "next/link";
import { X } from "lucide-react";
import { canMake, CRAFTS, craftById, MATERIAL_EMOJI, MATERIALS, needsText, type Materials } from "@/lib/upcycle";

export function WorkshopPanel({
  materials,
  crafts,
  onMake,
  onView,
  onClose,
}: {
  materials: Materials;
  crafts: string[];
  onMake: (id: string) => void;
  onView: (id: string) => void; // 내 작품을 누르면 크게 보기
  onClose: () => void;
}) {
  return (
    <div role="dialog" aria-label="새활용 공방" className="absolute inset-x-3 top-14 bottom-16 z-10 mx-auto max-w-md space-y-3 overflow-y-auto rounded-card bg-white/95 p-4 text-sm shadow-xl md:bottom-20">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-base font-bold">🛠️ 새활용 공방</p>
          <p className="text-xs text-muted">줍깅 · 비치코밍에서 모은 ‘가져가도 되는 것’으로만 만들어요.</p>
        </div>
        <button type="button" onClick={onClose} aria-label="닫기" className="rounded-full p-1 hover:bg-mist">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <section aria-label="내 재료" className="rounded-card bg-mist p-3">
        <p className="mb-1 text-xs font-semibold text-secondary">내 재료</p>
        <p className="flex flex-wrap gap-3">
          {MATERIALS.map((m) => (
            <span key={m}>
              {MATERIAL_EMOJI[m]} {m} <b>{materials[m]}</b>
            </span>
          ))}
        </p>
        <p className="mt-1 text-xs text-muted">
          💎 바다유리는 비치코밍에서 ‘가져가기’, 🪢 밧줄 · 🔴 병뚜껑은 줍깅에서 밧줄 · 페트병을 바르게 나누면 모여요.
        </p>
      </section>

      <ul className="space-y-2">
        {CRAFTS.map((c) => {
          const ok = canMake(c, materials);
          return (
            <li key={c.id} className="flex items-start gap-3 rounded-card border border-line p-3">
              <span className="text-2xl" aria-hidden="true">{c.emoji}</span>
              <span className="flex-1">
                <span className="block font-bold">{c.name}</span>
                <span className="block text-xs text-secondary">{needsText(c)}</span>
                <span className="block text-xs text-muted">{c.how}</span>
              </span>
              <button
                type="button"
                disabled={!ok}
                onClick={() => onMake(c.id)}
                className="shrink-0 rounded-pill bg-primary px-3 py-1.5 text-xs font-semibold text-white disabled:bg-line disabled:text-muted"
              >
                만들기
              </button>
            </li>
          );
        })}
      </ul>

      <section aria-label="내 작품">
        <p className="text-xs font-semibold text-secondary">내 작품 {crafts.length}개 {crafts.length > 0 && <span className="font-normal text-muted">— 눌러서 크게 보기</span>}</p>
        {crafts.length === 0 ? (
          <p className="text-sm text-muted">아직 없어요. 재료를 모아 첫 작품을 만들어 보세요.</p>
        ) : (
          <div className="mt-1 flex flex-wrap gap-2">
            {[...new Set(crafts)].map((id) => {
              const c = craftById(id);
              const count = crafts.filter((x) => x === id).length;
              return (
                <button key={id} type="button" onClick={() => onView(id)} className="rounded-pill border border-line px-3 py-1 text-xs font-semibold hover:border-secondary">
                  {c?.emoji} {c?.name}{count > 1 && ` ×${count}`}
                </button>
              );
            })}
          </div>
        )}
      </section>

      <p className="rounded-card bg-leaf/10 p-3 text-xs text-leaf">
        실제로 해 보고 싶다면: 제주에는 바다유리 업사이클링 워크숍을 여는 단체도 있어요.{" "}
        <Link href="/coast/cleanup#groups" className="font-semibold underline">함께 줍는 제주 단체 보기</Link>
        <br />조개껍데기 · 돌 · 검은 모래는 보존자원이라 재료로 가져가지 않아요.
      </p>
    </div>
  );
}
