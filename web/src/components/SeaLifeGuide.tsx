"use client";

// 제주 바다 생물 도감: 무리 칩으로 거르고, 카드마다 이름 · 제주어 · 설명 · '만나면' 팁.
import { useState } from "react";
import { chip } from "@/components/ui";
import { LIFE_GROUPS, lifeByGroup, type LifeGroup } from "@/lib/sea-life";

export function SeaLifeGuide() {
  const [group, setGroup] = useState<LifeGroup | "전체">("전체");
  const list = lifeByGroup(group);

  return (
    <div className="space-y-3">
      <div role="group" aria-label="생물 무리" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {(["전체", ...LIFE_GROUPS] as const).map((g) => (
          <button key={g} type="button" onClick={() => setGroup(g)} aria-pressed={g === group} className={chip(g === group)}>
            {g}
          </button>
        ))}
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((l) => (
          <li key={l.id} className="flex gap-3 rounded-card border border-line bg-surface p-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary/10 text-2xl" aria-hidden="true">
              {l.emoji}
            </span>
            <div className="min-w-0 space-y-1">
              <p className="font-bold">
                {l.name} {l.jeju && <span className="text-sm font-semibold text-leaf">· {l.jeju}</span>}
              </p>
              <p className="text-sm">{l.what}</p>
              <p className="text-xs text-secondary">👀 {l.tip}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
