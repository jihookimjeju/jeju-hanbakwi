// 풍덩이 챗봇의 순수 함수와 모양. 화면 없이 테스트합니다. (서버 약속: docs/api.md 의 POST /chat)

export interface ChatSpot {
  id: string;
  name: string;
}

export interface ChatLink {
  label: string;
  url: string;
}

/** 서버 응답. mode "guide" 는 AI 를 쓸 수 없어 정해진 안내로 답한 것 */
export interface ChatReply {
  mode: "ai" | "guide";
  answer: string;
  spots: ChatSpot[];
  links: ChatLink[];
  key_source: "server" | "user" | "none"; // 무료(서버 키) / 내 키 / AI 안 씀
  free_left: number;
}

export interface ChatUsage {
  free_limit: number;
  free_used: number;
  free_left: number;
}

/** 서버가 막은 까닭. 화면은 code 를 보고 로그인 버튼 · 키 입력 칸을 엽니다. */
export type ChatErrorCode = "login_required" | "consent_required" | "free_used_up" | "bad_key" | "too_many" | "server";

export class ChatError extends Error {
  constructor(
    public code: ChatErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** 서버 응답(상태 번호 · 본문)을 ChatError 로. docs/api.md 의 401 · 402 · 400 · 429 약속 */
export function chatErrorFrom(status: number, body: unknown): ChatError {
  const detail = (body as { detail?: unknown } | null)?.detail;
  const message = typeof detail === "string" ? detail : (detail as { message?: string } | undefined)?.message;
  const code = (detail as { code?: string } | undefined)?.code;
  if (code === "consent_required") return new ChatError("consent_required", message ?? "개인정보 수집 · 이용에 동의하면 쓸 수 있어요.");
  if (status === 401) return new ChatError("login_required", "로그인이 필요해요. 다시 로그인해 주세요.");
  if (status === 402 || code === "free_used_up") return new ChatError("free_used_up", message ?? "무료 횟수를 다 썼어요. 내 Gemini 키를 넣어 주세요.");
  if (code === "bad_key") return new ChatError("bad_key", message ?? "내 키를 다시 확인해 주세요.");
  if (status === 429) return new ChatError("too_many", message ?? "조금 천천히 물어봐 주세요.");
  return new ChatError("server", message ?? `서버 응답 ${status}`);
}

/** 창 위에 보여 줄 한 줄: 무료 몇 번 남았는지, 내 키를 쓰는지. 로그인 안 했으면 다 쓴 뒤 '로그인'도 안내 */
export function usageLabel(freeLeft: number | null, hasKey: boolean, loggedIn = true): string {
  if (hasKey) return "내 키로 묻는 중";
  if (freeLeft === null) return "";
  if (freeLeft > 0) return `무료 ${freeLeft}번 남음`;
  return loggedIn ? "무료를 다 썼어요 · 내 키 필요" : "무료를 다 썼어요 · 로그인 또는 내 키";
}

/** 화면에 쌓이는 말풍선 하나 */
export interface ChatMessage {
  role: "user" | "bot";
  text: string;
  mode?: ChatReply["mode"];
  spots?: ChatSpot[];
  links?: ChatLink[];
}

/** 서버에 보낼 앞선 대화 — 서버는 10개까지 받으니 최근 것만, 글만 */
export const HISTORY_MAX = 10;
export function toHistory(messages: ChatMessage[]): { role: "user" | "bot"; text: string }[] {
  return messages
    .filter((m) => m.text.trim() !== "")
    .slice(-HISTORY_MAX)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 2000) }));
}

/** 보내기 전에 다듬기. 비었거나 너무 길면 null (서버는 1~500자) */
export const MESSAGE_MAX = 500;
export function cleanMessage(text: string): string | null {
  const t = text.trim();
  if (!t || t.length > MESSAGE_MAX) return null;
  return t;
}

/** 답에 나온 장소 → 해안 지도에서 그 장소 열기 */
export function spotHref(id: string): string {
  return `/coast?spot=${encodeURIComponent(id)}`;
}

/** 처음 열었을 때 누를 수 있는 질문 (해양레저 · 줍깅 · 버리는 곳 · 해녀 · 좋은 달) */
export const CHAT_SUGGESTIONS = [
  "바다 레저 좋아해요. 동쪽 하루 코스 짜 줘",
  "줍깅하기 좋은 곳이랑 쓰레기 버리는 법 알려 줘",
  "해녀 문화를 보고 싶어요",
  "몇 월에 제주 바다 보러 가면 좋아요?",
  "월정리해변에서 뭐 할 수 있어요?",
];
