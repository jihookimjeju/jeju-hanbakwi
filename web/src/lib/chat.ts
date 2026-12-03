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
