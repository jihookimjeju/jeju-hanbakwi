// 바당마당 '단계별 줍깅 연습': 준비물 착용 → 줍기 → 정리(나누기 · 버리기).
// 내용은 '줍깅 방법' 화면과 같은 자료(cleanup.ts)를 씁니다. 화면 없이 테스트하려고 판정은 모두 여기 순수 함수로 둡니다.
import { CLEANUP_GEAR, DANGER_ITEMS, SAND_STEPS, SORT_GUIDE } from "./cleanup";

export type PracticeStep = "준비" | "줍기" | "정리" | "끝";
export const PRACTICE_STEPS: PracticeStep[] = ["준비", "줍기", "정리"];

export type SortBin = (typeof SORT_GUIDE)[number]["bin"];
export const SORT_BINS: SortBin[] = SORT_GUIDE.map((g) => g.bin);

/** 모래 위에 놓인 것 하나. 누르면 '어떻게 할까요?' 두 가지 중 하나를 고릅니다. */
export interface FieldItem {
  id: string;
  emoji: string;
  name: string;
  right: string; // 바른 방법
  wrong: string; // 흔히 하는 실수
  why: string; // 왜 그런지 (cleanup.ts 의 문장 그대로)
  bin: SortBin | null; // 봉투에 담아 나눌 곳. null 이면 담지 않음(그대로 두기 · 알리기)
  bagged?: string; // 봉투에 담기는 것의 이름이 다를 때 (해초는 두고 병뚜껑만 담으니까)
  needs?: string; // 이 일에 꼭 필요한 준비물 이름 (CLEANUP_GEAR 의 name)
  x: number; // 3D 모래 위 자리
  z: number;
}

const GLOVES = CLEANUP_GEAR[0].name;
const SIEVE = CLEANUP_GEAR[3].name;

// 자리: 공방(x < -7) · 불턱(x > 4)을 피해 모래 위에 고루. 모래 언덕은 해변 맨 뒤(z 가 큰 쪽).
export const FIELD_ITEMS: FieldItem[] = [
  { id: "pet", emoji: "🧴", name: "모래 묻은 페트병", right: "집게로 집고 톡톡 털어 담기", wrong: "모래째 한 움큼 퍼 담기", why: SAND_STEPS[0].body, bin: "플라스틱", x: -4.5, z: 3 },
  { id: "styro", emoji: "⚪", name: "스티로폼 알갱이", right: "모래를 떠서 체로 걸러 담기", wrong: "손가락으로 하나씩 줍기", why: SAND_STEPS[1].body, bin: "스티로폼", needs: SIEVE, x: -1.5, z: 4 },
  { id: "butt", emoji: "🚬", name: "반쯤 묻힌 담배꽁초", right: "겉에 보이는 것만 집게로 줍기", wrong: "둘레 모래를 깊이 파서 더 찾기", why: SAND_STEPS[2].body, bin: "일반", x: 1.8, z: 3.2 },
  { id: "seaweed", emoji: "🌿", name: "병뚜껑이 낀 해초 더미", right: "해초는 두고 병뚜껑만 골라 줍기", wrong: "해초째 봉투에 담기", why: SAND_STEPS[3].body, bin: "캔 · 고철", bagged: "해초 속 병뚜껑", x: 3.2, z: 6 },
  { id: "net", emoji: "🕸️", name: "모래에 묻힌 그물", right: "둘레 모래를 헤쳐 살살 빼기", wrong: "힘껏 잡아당기기", why: SAND_STEPS[4].body, bin: "어구", x: -5.5, z: 7 },
  { id: "vinyl", emoji: "🛍️", name: "물에 젖은 비닐", right: "물을 빼고 담기", wrong: "물이 든 채로 담기", why: SAND_STEPS[5].body, bin: "일반", x: -2.5, z: 8 },
  { id: "glass", emoji: "🍾", name: "깨진 유리병", right: "장갑 끼고 신문지에 싸서 따로 담기", wrong: "맨손으로 얼른 줍기", why: DANGER_ITEMS[0], bin: "유리", needs: GLOVES, x: 0.5, z: 7 },
  { id: "hook", emoji: "🪝", name: "바늘 달린 낚싯줄", right: "바늘 끝을 감싸서 담기", wrong: "바늘째 봉투에 그냥 넣기", why: DANGER_ITEMS[1], bin: "어구", needs: GLOVES, x: 2.8, z: 9.5 },
  { id: "syringe", emoji: "💉", name: "주사기", right: "만지지 말고 관리사무소에 알리기", wrong: "집게로 집어 봉투에 담기", why: DANGER_ITEMS[2], bin: null, x: -4, z: 10.5 },
  { id: "dune", emoji: "🌾", name: "모래 언덕 풀숲 속 캔", right: "풀숲에 들어가지 않고 돌아가기", wrong: "풀을 밟고 들어가 줍기", why: SAND_STEPS[6].body, bin: null, x: -0.5, z: 12.5 },
];

export function fieldItemById(id: string): FieldItem | undefined {
  return FIELD_ITEMS.find((f) => f.id === id);
}

/** 두 가지 방법을 보여 줄 차례. 늘 바른 답이 앞에 오지 않게 물건마다 번갈아 섞습니다. */
export function choicesFor(item: FieldItem): { label: string; right: boolean }[] {
  const both = [
    { label: item.right, right: true },
    { label: item.wrong, right: false },
  ];
  return FIELD_ITEMS.indexOf(item) % 2 === 0 ? both : both.reverse();
}

// ── 1단계 준비 ─────────────────────────────────
export const GEAR_NAMES = CLEANUP_GEAR.map((g) => g.name);

/** 준비물을 누르면 끼우고, 다시 누르면 벗습니다. */
export function toggleGear(worn: string[], name: string): string[] {
  if (!GEAR_NAMES.includes(name)) return worn;
  return worn.includes(name) ? worn.filter((n) => n !== name) : [...worn, name];
}

export function gearReady(worn: string[]) {
  return GEAR_NAMES.every((n) => worn.includes(n));
}

// ── 2단계 줍기 ─────────────────────────────────
export interface FieldState {
  handled: string[]; // 바르게 처리한 것
  bag: string[]; // 봉투에 담은 것 (정리 단계에서 나눌 것)
  mistakes: number;
}
export const EMPTY_FIELD: FieldState = { handled: [], bag: [], mistakes: 0 };

/** 고른 방법을 판정합니다. 틀리면 실수만 세고, 같은 것을 다시 고를 수 있어요. */
export function answerItem(state: FieldState, id: string, choseRight: boolean, worn: string[] = GEAR_NAMES) {
  const item = fieldItemById(id);
  if (!item || state.handled.includes(id)) return { state, right: false, message: "" };
  // 꼭 필요한 준비물을 벗었다면 바른 방법을 골라도 아직 못 해요
  if (choseRight && item.needs && !worn.includes(item.needs)) {
    return { state, right: false, message: `${item.needs}이(가) 있어야 할 수 있어요. 준비물을 다시 챙겨요.` };
  }
  if (!choseRight) {
    return { state: { ...state, mistakes: state.mistakes + 1 }, right: false, message: `앗, 잠깐! ${item.why}` };
  }
  const next: FieldState = {
    ...state,
    handled: [...state.handled, id],
    bag: item.bin ? [...state.bag, id] : state.bag,
  };
  const done = item.bin ? `봉투에 담았어요.` : `담지 않고 그대로 둬요.`;
  return { state: next, right: true, message: `딩동! ${done} ${item.why}` };
}

export function fieldDone(state: FieldState) {
  return FIELD_ITEMS.every((f) => state.handled.includes(f.id));
}

/** 3D 모래 위에서 치울 것: 봉투에 담은 것만 사라지고, 그대로 두거나 알린 것은 남아요. */
export function removedFromSand(state: FieldState) {
  return state.bag;
}

// ── 3단계 정리 ─────────────────────────────────
export interface SortState {
  sorted: string[];
  mistakes: number;
}
export const EMPTY_SORT: SortState = { sorted: [], mistakes: 0 };

/** 봉투 속에서 아직 안 나눈 것 중 맨 앞 */
export function nextToSort(bag: string[], sort: SortState): FieldItem | null {
  const id = bag.find((b) => !sort.sorted.includes(b));
  return id ? (fieldItemById(id) ?? null) : null;
}

export function sortInto(sort: SortState, id: string, bin: SortBin) {
  const item = fieldItemById(id);
  if (!item?.bin || sort.sorted.includes(id)) return { sort, right: false, message: "" };
  if (item.bin !== bin) {
    const hint = SORT_GUIDE.find((g) => g.bin === item.bin)!;
    return { sort: { ...sort, mistakes: sort.mistakes + 1 }, right: false, message: `아쉬워요. ${baggedName(item)}은(는) '${item.bin}'이에요 (${hint.items}).` };
  }
  return { sort: { ...sort, sorted: [...sort.sorted, id] }, right: true, message: `딩동! ${baggedName(item)} → ${bin}` };
}

/** 정리 단계에서 부르는 이름 */
export function baggedName(item: FieldItem) {
  return item.bagged ?? item.name;
}

export function sortDone(bag: string[], sort: SortState) {
  return bag.length > 0 && bag.every((b) => sort.sorted.includes(b));
}

// ── 단계 넘기기 · 칭찬 ─────────────────────────
export function canAdvance(step: PracticeStep, worn: string[], field: FieldState, sort: SortState) {
  if (step === "준비") return gearReady(worn);
  if (step === "줍기") return fieldDone(field);
  if (step === "정리") return sortDone(field.bag, sort);
  return false;
}

export function nextStep(step: PracticeStep): PracticeStep {
  const i = PRACTICE_STEPS.indexOf(step);
  return i < 0 || i === PRACTICE_STEPS.length - 1 ? "끝" : PRACTICE_STEPS[i + 1];
}

/** 실수 수로 배지를 줍니다. 실수해도 끝까지 했으면 칭찬해요. */
export function praiseFor(mistakes: number) {
  if (mistakes === 0) return { badge: "🥇", title: "바다 지킴이 금배지", text: "한 번도 틀리지 않았어요! 이제 진짜 해변에서 해 봐도 좋아요." };
  if (mistakes <= 3) return { badge: "🥈", title: "바다 지킴이 은배지", text: "거의 다 맞혔어요. 헷갈린 것만 '줍깅 방법'에서 한 번 더 보고 가요." };
  return { badge: "🌱", title: "새싹 바다 지킴이", text: "끝까지 해낸 게 제일 중요해요. 한 번 더 해 보면 금방 익숙해져요." };
}
