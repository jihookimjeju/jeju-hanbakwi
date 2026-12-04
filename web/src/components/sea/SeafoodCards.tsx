// 3D 아래에 붙는 '해녀가 캐는 바다 것들' 카드. 이름 · 제주어 이름 · 한 줄 소개.
import { SEAFOOD } from "@/lib/haenyeo";

export function SeafoodCards() {
  return (
    <section aria-label="해녀가 캐는 바다 것들" className="space-y-3">
      <div className="space-y-1">
        <h2 className="text-lg font-bold">해녀가 캐는 바다 것들</h2>
        <p className="text-sm text-muted">
          제주어 이름도 함께 알아 두세요. 잡는 철과 잡지 않는 기간(금채기)은 마을마다 달라요. 마을어장의 해산물은 해녀의 몫이라 여행자는 따지 않습니다.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {SEAFOOD.map((s) => (
          <li key={s.name} className="space-y-1 rounded-card border border-line bg-surface p-4">
            <p className="text-3xl" aria-hidden="true">{s.emoji}</p>
            <p className="font-bold">
              {s.name} <span className="text-sm font-semibold text-leaf">· {s.jeju}</span>
            </p>
            <p className="text-sm text-muted">{s.what}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
