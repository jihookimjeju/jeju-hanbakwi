// 첫 화면 '풍덩' 그림의 움직임을 계산하는 순수 함수. (그리기는 components/sea/HeroSea.tsx)
// 한 바퀴(LOOP 초) 동안: 바위 위에서 기다리기 → 바다로 뛰어들기(풍덩!) → 물에 둥둥 → 바위로 다시 올라가기

export const LOOP = 5;
const WAIT = 0.8; // 바위 위에서 기다리기
const JUMP = 0.9; // 뛰어드는 시간
const FLOAT = 2.3; // 물에 떠 있는 시간
// 남는 시간(5 - 0.8 - 0.9 - 2.3 = 1.0초)은 바위로 다시 올라가는 시간

export const ROCK = { x: -2.6, y: 1.3, z: 1.5 }; // 뛰어내리는 바위 위
export const WATER = { x: -0.2, y: -0.25, z: 0.6 }; // 떨어지는 바다 지점
const PEAK = 2.4; // 뛰어오르는 높이

export type Phase = "wait" | "jump" | "float" | "climb";

/** 지난 시간(초) → 지금 단계와 그 단계 안에서의 진행(0~1) */
export function phaseAt(elapsed: number): { phase: Phase; k: number } {
  const t = ((elapsed % LOOP) + LOOP) % LOOP;
  if (t < WAIT) return { phase: "wait", k: t / WAIT };
  if (t < WAIT + JUMP) return { phase: "jump", k: (t - WAIT) / JUMP };
  if (t < WAIT + JUMP + FLOAT) return { phase: "float", k: (t - WAIT - JUMP) / FLOAT };
  return { phase: "climb", k: (t - WAIT - JUMP - FLOAT) / (LOOP - WAIT - JUMP - FLOAT) };
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** 포물선: 두 점 사이를 k(0~1) 만큼 갈 때의 위치. 가운데에서 가장 높이 솟습니다. */
export function arc(from: typeof ROCK, to: typeof ROCK, k: number, peak = PEAK) {
  return {
    x: lerp(from.x, to.x, k),
    y: lerp(from.y, to.y, k) + peak * 4 * k * (1 - k),
    z: lerp(from.z, to.z, k),
  };
}

/** 지난 시간 → '나' 캐릭터의 위치와, 이번 프레임에 물에 막 닿았는지(풍덩!) */
export function jumperAt(elapsed: number, prevElapsed: number) {
  const { phase, k } = phaseAt(elapsed);
  let pos = { ...ROCK };
  if (phase === "jump") pos = arc(ROCK, WATER, k);
  else if (phase === "float") pos = { ...WATER, y: WATER.y + Math.sin(k * Math.PI * 4) * 0.12 };
  else if (phase === "climb") pos = arc(WATER, ROCK, k, 1.2);
  const before = phaseAt(prevElapsed).phase;
  const splash = before === "jump" && phase === "float";
  return { phase, pos, splash };
}
