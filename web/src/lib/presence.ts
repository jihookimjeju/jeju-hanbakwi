// 바당마당에 함께 접속한 방문자를 다루는 순수 함수. (실시간 연결은 hooks/usePresence.ts)
// 개인 정보는 주고받지 않습니다: 임의 별명 · 색 · 동작 · 위치(x, z)만 보냅니다.
import type { Mode } from "@/components/sea/avatar";

export interface Visitor {
  id: string; // 접속할 때마다 새로 만드는 임의 id (로그인 정보와 상관없음)
  name: string; // 임의 별명 (예: "귤 여행자 23")
  color: string;
  mode: Mode;
  x: number;
  z: number;
}

const MODES: Mode[] = ["물멍", "줍깅", "물질", "서핑", "요트", "스노쿨"];
const WORDS = ["귤", "돌하르방", "테왁", "바당", "오름", "동백", "한라봉", "갈매기", "구쟁기", "숨비"];
export const VISITOR_COLORS = ["#0a7fa6", "#2f9e5b", "#8b5cf6", "#e11d48", "#0891b2", "#ca8a04", "#db2777", "#4f46e5"];

/** 0 이상 1 미만의 수(rand)로 임의 별명 만들기. 화면에서는 Math.random 을 넘깁니다. */
export function makeNickname(rand: () => number) {
  const word = WORDS[Math.floor(rand() * WORDS.length)];
  const num = 10 + Math.floor(rand() * 90);
  return `${word} 여행자 ${num}`;
}

/** id 로 늘 같은 색을 고릅니다(같은 사람이 매번 다른 색으로 바뀌지 않게). */
export function colorFor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return VISITOR_COLORS[h % VISITOR_COLORS.length];
}

/** 같은 해변끼리만 만나도록 장소마다 방을 나눕니다. */
export function roomFor(spotId: string) {
  return `badang-madang:${spotId.replace(/[^a-z0-9-]/gi, "")}`;
}

const clampNum = (v: unknown, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : null;

/**
 * 다른 사람이 보낸 상태를 믿지 않고 검사합니다. 모양이 틀리면 null.
 * 이름은 24자로 자르고, 위치는 바당마당 범위 안으로 맞춥니다.
 */
export function cleanVisitor(raw: unknown): Visitor | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const x = clampNum(r.x, -60, 60);
  const z = clampNum(r.z, -70, 20);
  if (typeof r.id !== "string" || !r.id || x === null || z === null) return null;
  if (!MODES.includes(r.mode as Mode)) return null;
  const name = typeof r.name === "string" && r.name.trim() ? r.name.trim().slice(0, 24) : "여행자";
  return { id: r.id.slice(0, 40), name, color: colorFor(r.id), mode: r.mode as Mode, x, z };
}

/**
 * Supabase presence 상태({ 키: [상태, ...] })에서 나를 뺀 방문자 목록을 만듭니다.
 * 한 사람이 탭을 여러 개 열면 같은 id 가 여러 번 올 수 있어 하나로 줄입니다.
 */
export function othersFrom(state: Record<string, unknown[]>, myId: string): Visitor[] {
  const seen = new Map<string, Visitor>();
  for (const list of Object.values(state)) {
    for (const raw of list) {
      const v = cleanVisitor(raw);
      if (v && v.id !== myId) seen.set(v.id, v);
    }
  }
  return [...seen.values()];
}

/** 위치를 너무 자주 보내지 않도록: 충분히 움직였거나 시간이 지났을 때만 보냅니다. */
export function shouldSend(
  last: { x: number; z: number; at: number } | null,
  now: { x: number; z: number; at: number },
  minMove = 0.5,
  minGapMs = 400,
) {
  if (!last) return true;
  if (now.at - last.at < minGapMs) return false;
  return Math.hypot(now.x - last.x, now.z - last.z) >= minMove;
}
