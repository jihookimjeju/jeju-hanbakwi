"use client";

// 풍덩이 챗봇의 상태: 말풍선 목록 · 답 기다리는 중 · 오류.
// 서버가 꺼져 있어도 화면은 멈추지 않고, 오류 말풍선과 '다시 보내기'를 보여 줍니다.
import { useCallback, useState } from "react";
import { askChat, friendlyError } from "@/lib/api";
import { cleanMessage, toHistory, type ChatMessage } from "@/lib/chat";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null); // 다시 보낼 질문

  const send = useCallback(
    async (text: string) => {
      const message = cleanMessage(text);
      if (!message || loading) return;
      const history = toHistory(messages);
      setMessages((m) => [...m, { role: "user", text: message }]);
      setLoading(true);
      setError(null);
      setFailed(null);
      try {
        const reply = await askChat(message, history);
        setMessages((m) => [...m, { role: "bot", text: reply.answer, mode: reply.mode, spots: reply.spots, links: reply.links }]);
      } catch (err) {
        setError(friendlyError(err));
        setFailed(message);
        setMessages((m) => m.slice(0, -1)); // 답 없는 질문은 빼고, 다시 보내기로 되살립니다
      } finally {
        setLoading(false);
      }
    },
    [loading, messages],
  );

  const retry = useCallback(() => {
    if (failed) void send(failed);
  }, [failed, send]);

  return { messages, loading, error, send, retry, canRetry: failed !== null };
}
