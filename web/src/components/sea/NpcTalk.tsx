// 3D 속 캐릭터(해녀 숨비 · 바다 지킴이)와 이야기하는 창. 질문을 누르면 대답이 바뀝니다.
// AI 를 쓰지 않고 미리 적어 둔 대답만 보여 줍니다. 화면에서 AI 를 직접 부르지 않는 규칙 때문이에요.
import { X } from "lucide-react";
import type { Speech } from "@/lib/cleanup";
import { HAENYEO_GREETING, HAENYEO_TALKS } from "@/lib/haenyeo";
import { KEEPER_GREETING, KEEPER_TALKS } from "@/lib/cleanup";

export type Npc = "haenyeo" | "keeper";

// 해녀는 제주어로 말하고 표준어 풀이를 붙입니다
const toSpeech = (t: { q: string; jeju: string; standard: string }): Speech => ({ q: t.q, main: t.jeju, sub: `표준어: ${t.standard}` });

const NPCS: Record<Npc, { name: string; emoji: string; badge: string; greeting: Speech; talks: Speech[]; note: string }> = {
  haenyeo: {
    name: "해녀 숨비",
    emoji: "🤿",
    badge: "bg-ink",
    greeting: toSpeech({ q: "", ...HAENYEO_GREETING }),
    talks: HAENYEO_TALKS.map(toSpeech),
    note: "제주어 표현은 학습용으로 쓴 것이라 실제 마을 말과 다를 수 있어요.",
  },
  keeper: {
    name: "바다 지킴이 바당이",
    emoji: "🦺",
    badge: "bg-leaf",
    greeting: KEEPER_GREETING,
    talks: KEEPER_TALKS,
    note: "화면 속 가상의 캐릭터예요. 버리는 요일 · 방법은 동네 안내를 따라 주세요.",
  },
};

export function NpcTalk({ who, index, onAsk, onClose }: { who: Npc; index: number | null; onAsk: (i: number) => void; onClose: () => void }) {
  const npc = NPCS[who];
  const answer = index === null ? npc.greeting : npc.talks[index];

  return (
    <div role="dialog" aria-label={`${npc.name}와 이야기`} className="absolute inset-x-3 bottom-20 z-10 mx-auto max-w-lg space-y-3 rounded-card bg-white/97 p-4 shadow-xl">
      <div className="flex items-start gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-full text-xl ${npc.badge}`} aria-hidden="true">
          {npc.emoji}
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-semibold text-leaf">{npc.name} (가상의 안내 캐릭터)</p>
          {index !== null && <p className="text-xs text-muted">Q. {answer.q}</p>}
          <p className="rounded-card rounded-tl-none bg-secondary/10 px-3 py-2 font-semibold">{answer.main}</p>
          {answer.sub && <p className="text-xs text-muted">{answer.sub}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="이야기 닫기" className="rounded-full p-1 hover:bg-mist">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="물어볼 것">
        {npc.talks.map((t, i) => (
          <button
            key={t.q}
            type="button"
            onClick={() => onAsk(i)}
            aria-pressed={i === index}
            className={`shrink-0 rounded-pill border px-3 py-1.5 text-xs font-semibold ${
              i === index ? "border-leaf bg-leaf text-white" : "border-line bg-surface hover:border-leaf"
            }`}
          >
            {t.q}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-muted">{npc.note}</p>
    </div>
  );
}
