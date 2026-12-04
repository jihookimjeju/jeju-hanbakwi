// 바당마당 서핑 · 요트 게임의 계산. 3D 없이 테스트할 수 있게 순수 함수로 모았습니다.
//
// 큰 너울(swell) 하나가 먼바다(z = -46)에서 해변 쪽(z = -4)으로 밀려오다 부서지고,
// 잠깐 쉬었다가 다음 너울이 옵니다. 서핑은 너울 마루가 내 곁을 지날 때 '일어서기'를 눌러 타고,
// 요트는 너울을 넘으며 부표 세 개를 차례로 돌아요.

export const SWELL = {
  startZ: -46, // 너울이 생기는 곳
  breakZ: -4, // 해변 가까이 부서지는 곳
  travel: 6.5, // 생겨서 부서질 때까지 걸리는 초
  period: 8.5, // 다음 너울까지(쉬는 시간 포함)
};

/** t 초에 너울 마루의 z 위치. 너울이 없는 쉬는 시간이면 null. */
export function swellCrestZ(t: number): number | null {
  const local = ((t % SWELL.period) + SWELL.period) % SWELL.period;
  if (local > SWELL.travel) return null;
  const k = local / SWELL.travel;
  return SWELL.startZ + (SWELL.breakZ - SWELL.startZ) * k;
}

/** 지금 너울이 몇 번째인지 (같은 너울을 두 번 세지 않으려고) */
export function swellIndex(t: number): number {
  return Math.floor(t / SWELL.period);
}

/**
 * z 위치의 너울 높이. 해변 쪽 앞면(z > 마루)은 가파르고, 뒷면은 완만합니다.
 * 부서지는 곳에 가까울수록 조금 더 높아졌다가(솟구침) 끝에서 사그라들어요.
 */
export function swellHeight(z: number, crestZ: number | null, amp: number): number {
  if (crestZ === null || amp === 0) return 0;
  const d = z - crestZ;
  const width = d > 0 ? 2.4 : 6.5;
  const progress = (crestZ - SWELL.startZ) / (SWELL.breakZ - SWELL.startZ); // 0 → 1
  const rise = 0.7 + 0.6 * Math.sin(Math.min(progress, 1) * Math.PI * 0.85);
  const fade = progress > 0.92 ? Math.max(0, (1 - progress) / 0.08) : 1;
  return amp * rise * fade * Math.exp(-((d / width) ** 2));
}

/** 너울 앞면의 기울기(앞뒤로 얼마나 기우는지). 보드 · 요트를 파도면에 맞춰 기울일 때 씁니다. */
export function swellSlope(z: number, crestZ: number | null, amp: number): number {
  const e = 0.05;
  return (swellHeight(z + e, crestZ, amp) - swellHeight(z - e, crestZ, amp)) / (2 * e);
}

export type CatchResult = "catch" | "early" | "late" | "none";

/** 3D 장면이 화면에 알려 주는 서핑 소식 */
export type WaveEvent =
  | { kind: "ready" } // 너울이 내 곁에 왔어요 — 지금 일어서기!
  | { kind: CatchResult } // 일어서기를 눌렀을 때 결과
  | { kind: "missed" } // 일어서지 않아 너울이 지나갔어요
  | { kind: "ride-end"; meters: number; reachedBreak: boolean; score: number };

/** 서핑 소식 → 화면에 띄울 짧은 말 */
export function waveMessage(e: WaveEvent): string {
  switch (e.kind) {
    case "ready": return "🌊 파도가 와요! 지금 일어서기!";
    case "catch": return "🏄 탔다! 파도 앞면을 타고 내려가요";
    case "early": return "아직 일러요. 파도가 내 뒤로 바짝 올 때까지 기다려요";
    case "late": return "늦었어요. 파도가 지나갔어요. 다음 파도를 노려요";
    case "none": return "지금은 파도가 없어요. 먼바다에서 너울이 오길 기다려요";
    case "missed": return "파도를 놓쳤어요. 다음 파도에 일어서 봐요";
    case "ride-end":
      return e.reachedBreak ? `끝까지 탔어요! ${Math.round(e.meters)}m · ${e.score}점` : `${Math.round(e.meters)}m 탔어요 · ${e.score}점`;
  }
}

/**
 * '일어서기'를 눌렀을 때: 마루가 내 바로 뒤(먼바다 쪽)에서 막 다가올 때 눌러야 탈 수 있어요.
 * 너무 일찍(마루가 아직 멀리) / 너무 늦게(이미 지나감) / 너울 없음.
 */
export function tryCatch(playerZ: number, crestZ: number | null): CatchResult {
  if (crestZ === null) return "none";
  const behind = playerZ - crestZ; // 양수면 마루가 아직 내 뒤(먼바다 쪽)
  // 마루는 1초에 약 6.5m 움직여요. 4.5m ~ -2m 사이면 약 1초 동안 탈 수 있어요(처음 해 보는 사람도 맞출 만큼)
  if (behind > 4.5) return "early";
  if (behind < -2) return "late";
  return "catch";
}

/** 너울이 지금 내 곁에 와서 '지금!' 이라고 알려 줄 때인가 */
export function isCatchWindow(playerZ: number, crestZ: number | null): boolean {
  return tryCatch(playerZ, crestZ) === "catch";
}

/** 탄 거리(m)로 점수: 1m 에 10점, 끝까지(부서지는 곳 근처) 타면 보너스 50점 */
export function rideScore(meters: number, reachedBreak: boolean): number {
  return Math.max(0, Math.round(meters * 10)) + (reachedBreak ? 50 : 0);
}

// ── 요트: 부표 돌기 ─────────────────────────────────────
export const BUOYS: { x: number; z: number }[] = [
  { x: -12, z: -22 },
  { x: 12, z: -30 },
  { x: 0, z: -44 },
];
export const BUOY_RADIUS = 3.2; // 이만큼 가까이 지나가면 돈 것으로

/** 다음 부표에 닿았으면 다음 순서로. 세 개를 다 돌면 한 바퀴(lap) 더하고 처음으로. */
export function passBuoy(next: number, x: number, z: number): { next: number; lapDone: boolean; passed: boolean } {
  const b = BUOYS[next];
  if (Math.hypot(x - b.x, z - b.z) > BUOY_RADIUS) return { next, lapDone: false, passed: false };
  const after = (next + 1) % BUOYS.length;
  return { next: after, lapDone: after === 0, passed: true };
}
