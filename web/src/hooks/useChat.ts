"use client";

// 풍덩이 챗봇의 상태: 말풍선 목록 · 답 기다리는 중 · 오류 · 남은 무료 횟수.
// 로그인 토큰이 있어야 물을 수 있고, 내 키가 있으면 함께 보냅니다.
// 서버가 꺼져 있어도 화면은 멈추지 않고, 오류 말풍선과 '다시 보내기'를 보여 줍니다.
import { useCallback, useEffect, useState } from "react";
import { askChat, fetchChatUsage, friendlyError } from "@/lib/api";
import { ChatError, cleanMessage, toHistory, type ChatErrorCode, type ChatMessage } from "@/lib/chat";

export function useChat(token: string | null, aiKey: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<ChatErrorCode | null>(null);
  const [failed, setFailed] = useState<string | null>(null); // 다시 보낼 질문
  // 남은 무료 횟수는 '어느 로그인의 것인지'와 함께 둡니다. 로그아웃하거나 다른 계정이면 보여 주지 않아요.
  const [usage, setUsage] = useState<{ token: string; left: number } | null>(null);
  const freeLeft = token && usage?.token === token ? usage.left : null;
  const setFreeLeft = useCallback((left: number) => token && setUsage({ token, left }), [token]);

  // 로그인하면 남은 무료 횟수를 한 번 묻습니다 (실패해도 대화는 할 수 있어요)
  useEffect(() => {
    if (!token) return;
    fetchChatUsage(token)
      .then((u) => setUsage({ token, left: u.free_left }))
      .catch(() => undefined);
  }, [token]);

  const send = useCallback(
    async (text: string) => {
      const message = cleanMessage(text);
      if (!message || loading || !token) return;
      const history = toHistory(messages);
      setMessages((m) => [...m, { role: "user", text: message }]);
      setLoading(true);
      setError(null);
      setErrorCode(null);
      setFailed(null);
      try {
        const reply = await askChat(message, history, token, aiKey);
        setMessages((m) => [...m, { role: "bot", text: reply.answer, mode: reply.mode, spots: reply.spots, links: reply.links }]);
        setFreeLeft(reply.free_left);
      } catch (err) {
        setError(friendlyError(err));
        setErrorCode(err instanceof ChatError ? err.code : null);
        if (err instanceof ChatError && err.code === "free_used_up") setFreeLeft(0);
        setFailed(message);
        setMessages((m) => m.slice(0, -1)); // 답 없는 질문은 빼고, 다시 보내기로 되살립니다
      } finally {
        setLoading(false);
      }
    },
    [loading, messages, token, aiKey, setFreeLeft],
  );

  const retry = useCallback(() => {
    if (failed) void send(failed);
  }, [failed, send]);

  return { messages, loading, error, errorCode, send, retry, canRetry: failed !== null, freeLeft };
}
