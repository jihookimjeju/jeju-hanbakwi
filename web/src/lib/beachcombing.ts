// 비치코밍: 쓰레기를 줍다가 뜻밖에 만나는 '바다가 보낸 것'. (학습용)
// 무엇이든 가져가는 놀이가 아니라, 가져가도 되는 것과 제자리에 두어야 하는 것을 구별하는 연습이에요.
// 제주 특별법은 자연석 · 화산송이 · 퇴적암 · 응회암 · 조개껍데기 · 검은 모래 등을 보존자원으로 정해
// 섬 밖 반출을 막고 있어요(2026-12-02 언론 보도로 확인). 가져가도 되는 것은 쓰레기였던 바다유리뿐으로 두었어요.

export interface BeachFind {
  id: string;
  name: string;
  emoji: string;
  what: string;
  keep: boolean; // 가져가도 되는가
  why: string; // 가져가도 되는 / 두고 가야 하는 까닭
}

export const BEACH_FINDS: BeachFind[] = [
  {
    id: "seaglass",
    name: "바다유리",
    emoji: "💎",
    what: "깨진 유리병 조각이 오랫동안 파도와 모래에 닳아 모서리가 둥글고 뿌옇게 된 조각이에요.",
    keep: true,
    why: "원래는 바다에 버려진 쓰레기라 가져가도 돼요. 아직 날카로운 조각은 유리 쓰레기로 나눠 담아요.",
  },
  {
    id: "shell",
    name: "조개껍데기",
    emoji: "🐚",
    what: "파도에 밀려 올라온 빈 조개껍데기예요. 오래되면 부서져 하얀 모래가 돼요.",
    keep: false,
    why: "제주에서 조개껍데기는 보존자원이라 섬 밖으로 가져갈 수 없어요. 해변 모래와 작은 생물의 몫이기도 해요. 사진으로 남기고 제자리에 두어요.",
  },
  {
    id: "conchshell",
    name: "빈 소라 껍데기",
    emoji: "🐌",
    what: "속이 빈 소라 껍데기예요. 소라게가 이사 와서 집으로 쓰기도 해요.",
    keep: false,
    why: "누군가의 다음 집일 수 있어요. 안을 살짝 들여다본 뒤 그대로 두어요.",
  },
  {
    id: "pebble",
    name: "매끈한 현무암 몽돌",
    emoji: "🪨",
    what: "구멍 숭숭한 현무암이 파도에 굴러 동글동글 매끈해진 돌이에요.",
    keep: false,
    why: "제주의 자연석 · 검은 모래 · 화산송이는 보존자원이라 섬 밖으로 가져가지 못하게 법으로 정해져 있어요. 손에 쥐어 보고 내려놓아요.",
  },
  {
    id: "driftwood",
    name: "유목(떠밀려 온 나무)",
    emoji: "🪵",
    what: "바다를 오래 떠돌다 밀려온 나뭇가지예요. 소금물에 씻겨 하얗고 매끈해요.",
    keep: false,
    why: "모래가 날리는 것을 막아 주고 작은 생물이 쉬어 가는 곳이에요. 그대로 두어요.",
  },
  {
    id: "urchinshell",
    name: "빈 성게 껍데기",
    emoji: "🟣",
    what: "가시가 다 떨어진 성게의 동그란 껍데기예요. 점무늬가 예쁘게 남아 있어요.",
    keep: false,
    why: "아주 얇아서 쉽게 부서져요. 사진만 찍고 두어요.",
  },
];

export function findById(id: string) {
  return BEACH_FINDS.find((f) => f.id === id) ?? null;
}

export const FIND_CHANCE = 0.35; // 쓰레기 하나를 주울 때 뜻밖의 발견이 생길 가능성

/**
 * 쓰레기를 주웠을 때 뜻밖의 발견이 있는지. 있으면 아직 못 만난 것부터 골라 줍니다.
 * rand 를 받아 테스트에서 결과를 정할 수 있어요.
 */
export function rollFind(found: string[], rand: () => number = Math.random): BeachFind | null {
  if (rand() >= FIND_CHANCE) return null;
  // 바다유리는 새활용 재료라 이미 만났어도 다시 나오고, 두 배로 자주 나와요(썬캐처엔 2개가 필요해서)
  const fresh = BEACH_FINDS.filter((f) => !found.includes(f.id) || f.keep);
  const pool = [...fresh, ...fresh.filter((f) => f.keep)];
  return pool[Math.floor(rand() * pool.length) % pool.length];
}

/** 가져갈지 둘지 고른 것이 맞았는지 → 화면에 띄울 말 */
export function judgeFind(find: BeachFind, takeIt: boolean): { right: boolean; message: string } {
  const right = takeIt === find.keep;
  if (right) return { right, message: takeIt ? `${find.emoji} ${find.name}을(를) 주머니에 넣었어요. ${find.why}` : `👍 좋아요! ${find.why}` };
  return { right, message: takeIt ? `잠깐! ${find.why}` : `가져가도 괜찮은 거였어요. ${find.why}` };
}
