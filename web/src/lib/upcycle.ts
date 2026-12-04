// 새활용(업사이클링) 공방: 줍깅 · 비치코밍으로 모은 '가져가도 되는 것'만 재료로 써서 작품을 만들어요. (학습용)
// 조개껍데기 · 몽돌처럼 두고 가야 하는 것은 재료가 될 수 없어요.
import type { TrashKind } from "./coast";

export type Material = "바다유리" | "밧줄" | "병뚜껑";
export const MATERIALS: Material[] = ["바다유리", "밧줄", "병뚜껑"];
export const MATERIAL_EMOJI: Record<Material, string> = { 바다유리: "💎", 밧줄: "🪢", 병뚜껑: "🔴" };

export type Materials = Record<Material, number>;
export const NO_MATERIALS: Materials = { 바다유리: 0, 밧줄: 0, 병뚜껑: 0 };

/**
 * 줍깅에서 바르게 나눠 담은 쓰레기 가운데 새활용 재료가 되는 것.
 * (씻고 말린 뒤에 쓰는 것으로 생각해요. 스티로폼 · 그물은 잘게 부서지기 쉬워 재료로 쓰지 않아요)
 */
export function materialFromTrash(kind: TrashKind): Material | null {
  if (kind === "밧줄") return "밧줄";
  if (kind === "페트병" || kind === "외국 글자 페트병") return "병뚜껑";
  return null;
}

export interface Craft {
  id: string;
  name: string;
  emoji: string;
  needs: Partial<Materials>;
  how: string; // 실제로 만들 때의 한 줄 방법
}

export const CRAFTS: Craft[] = [
  { id: "necklace", name: "바다유리 목걸이", emoji: "📿", needs: { 바다유리: 1, 밧줄: 1 }, how: "바다유리를 철사로 감싸 고리를 만들고, 풀어 씻은 밧줄 가닥을 끈으로 꿰어요." },
  { id: "suncatcher", name: "바다유리 썬캐처", emoji: "☀️", needs: { 바다유리: 2 }, how: "나뭇가지나 고리에 바다유리를 낚싯줄로 매달아 창가에 걸면 햇빛이 비쳐 반짝여요." },
  { id: "keyring", name: "폐밧줄 키링", emoji: "🔑", needs: { 밧줄: 1, 병뚜껑: 1 }, how: "밧줄을 매듭지어 고리를 만들고, 구멍 낸 병뚜껑을 달아 꾸며요." },
  { id: "mosaic", name: "병뚜껑 모자이크", emoji: "🎨", needs: { 병뚜껑: 3 }, how: "색깔별로 모은 병뚜껑을 판에 붙여 물고기 · 파도 모양을 만들어요." },
];

export function craftById(id: string) {
  return CRAFTS.find((c) => c.id === id) ?? null;
}

/** 재료가 충분한지 */
export function canMake(craft: Craft, have: Materials): boolean {
  return MATERIALS.every((m) => have[m] >= (craft.needs[m] ?? 0));
}

/** 만들고 남은 재료. 모자라면 null */
export function make(craft: Craft, have: Materials): Materials | null {
  if (!canMake(craft, have)) return null;
  const left = { ...have };
  for (const m of MATERIALS) left[m] -= craft.needs[m] ?? 0;
  return left;
}

/** "💎1 🪢1" 처럼 필요한 재료를 짧게 */
export function needsText(craft: Craft): string {
  return MATERIALS.filter((m) => craft.needs[m]).map((m) => `${MATERIAL_EMOJI[m]} ${m} ${craft.needs[m]}`).join(" · ");
}
