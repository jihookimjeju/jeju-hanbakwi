import { describe, expect, it } from "vitest";
import { CHAT_SUGGESTIONS, chatErrorFrom, cleanMessage, HISTORY_MAX, MESSAGE_MAX, spotHref, toHistory, usageLabel, type ChatMessage } from "./chat";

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

describe("풍덩이 — 로그인 · 무료 횟수 · 내 키 응답 읽기", () => {
  it("서버의 401 · 402 · 400(bad_key) · 429 를 화면이 쓸 까닭으로 바꾼다", () => {
    expect(chatErrorFrom(401, { detail: "로그인이 필요합니다." }).code).toBe("login_required");
    const used = chatErrorFrom(402, { detail: { code: "free_used_up", message: "무료 3번을 다 썼어요." } });
    expect(used.code).toBe("free_used_up");
    expect(used.message).toBe("무료 3번을 다 썼어요.");
    expect(chatErrorFrom(400, { detail: { code: "bad_key", message: "키 확인" } }).code).toBe("bad_key");
    expect(chatErrorFrom(429, { detail: "1분에 5번까지" }).message).toBe("1분에 5번까지");
    expect(chatErrorFrom(503, null)).toMatchObject({ code: "server", message: "서버 응답 503" });
  });

  it("남은 횟수 한 줄", () => {
    expect(usageLabel(2, false)).toBe("무료 2번 남음");
    expect(usageLabel(0, false)).toContain("내 키 필요");
    expect(usageLabel(0, true)).toBe("내 키로 묻는 중");
    expect(usageLabel(null, false)).toBe("");
    expect(chatErrorFrom(403, { detail: { code: "consent_required", message: "동의가 필요해요" } })).toMatchObject({ code: "consent_required", message: "동의가 필요해요" });
    expect(usageLabel(0, false, false)).toContain("로그인");
  });
});
