import { describe, expect, it } from "vitest";
import { CHAT_SUGGESTIONS, cleanMessage, HISTORY_MAX, MESSAGE_MAX, spotHref, toHistory, type ChatMessage } from "./chat";

describe("풍덩이 챗봇 — 순수 함수", () => {
  it("앞선 대화는 최근 10개만, 글만 보낸다", () => {
    const msgs: ChatMessage[] = Array.from({ length: 13 }, (_, i) => ({
      role: i % 2 ? "bot" : "user",
      text: `말 ${i}`,
      links: [{ label: "x", url: "https://x" }],
    }));
    const h = toHistory(msgs);
    expect(h).toHaveLength(HISTORY_MAX);
    expect(h[0]).toEqual({ role: "bot", text: "말 3" });
    expect(Object.keys(h[0])).toEqual(["role", "text"]);
  });

  it("빈 말풍선은 빼고, 긴 글은 2000자로 자른다", () => {
    const h = toHistory([{ role: "bot", text: "  " }, { role: "bot", text: "가".repeat(2500) }]);
    expect(h).toHaveLength(1);
    expect(h[0].text).toHaveLength(2000);
  });

  it("보낼 말은 앞뒤 빈칸을 빼고, 비었거나 500자를 넘으면 보내지 않는다", () => {
    expect(cleanMessage("  함덕  ")).toBe("함덕");
    expect(cleanMessage("   ")).toBeNull();
    expect(cleanMessage("가".repeat(MESSAGE_MAX + 1))).toBeNull();
  });

  it("장소는 해안 지도의 그 장소로 잇는다", () => {
    expect(spotHref("woljeong")).toBe("/coast?spot=woljeong");
  });

  it("추천 질문이 요청한 주제(레저 · 줍깅 · 버리기 · 해녀 · 몇 월)를 다 담는다", () => {
    const all = CHAT_SUGGESTIONS.join(" ");
    for (const w of ["레저", "줍깅", "버리", "해녀", "몇 월"]) expect(all).toContain(w);
  });
});
