"use client";

// 풍덩이 챗봇의 상태: 말풍선 목록 · 답 기다리는 중 · 오류 · 남은 무료 횟수.
// 로그인했으면 토큰으로, 안 했으면 브라우저의 익명 id 로 묻고(처음 3번 무료), 내 키가 있으면 함께 보냅니다.
// 서버가 꺼져 있어도 화면은 멈추지 않고, 오류 말풍선과 '다시 보내기'를 보여 줍니다.
import { useCallback, useEffect, useState } from "react";
import { askChat, fetchChatUsage, friendlyError, type ChatWho } from "@/lib/api";
import { ChatError, cleanMessage, toHistory, type ChatErrorCode, type ChatMessage } from "@/lib/chat";

// active: 창을 열었을 때만 남은 횟수를 묻습니다 (모든 화면에 있는 창이라 열지 않았는데 서버를 부르지 않게)
export function useChat(token: string | null, anonId: string | null, aiKey: string | null, active = true) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<ChatErrorCode | null>(null);
  const [failed, setFailed] = useState<string | null>(null); // 다시 보낼 질문
  // 남은 무료 횟수는 '누구의 것인지'(로그인 토큰 또는 익명 id)와 함께 둡니다. 로그인 · 로그아웃하면 새로 물어요.
  const owner = token ?? anonId;
  const [usage, setUsage] = useState<{ owner: string; left: number } | null>(null);
  const freeLeft = owner && usage?.owner === owner ? usage.left : null;
  const setFreeLeft = useCallback((left: number) => owner && setUsage({ owner, left }), [owner]);

  // 창을 열면 남은 무료 횟수를 한 번 묻습니다 (실패해도 대화는 할 수 있어요)
  useEffect(() => {
    if (!owner || !active) return;
    const who: ChatWho = { token, anonId };
    fetchChatUsage(who)
      .then((u) => setUsage({ owner, left: u.free_left }))
      .catch(() => undefined);
  }, [owner, token, anonId, active]);

  const send = useCallback(
    async (text: string) => {
      const message = cleanMessage(text);
      if (!message || loading || !owner) return;
      const history = toHistory(messages);
      setMessages((m) => [...m, { role: "user", text: message }]);
      setLoading(true);
      setError(null);
      setErrorCode(null);
      setFailed(null);
      try {
        const reply = await askChat(message, history, { token, anonId }, aiKey);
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
    [loading, messages, owner, token, anonId, aiKey, setFreeLeft],
  );

  const retry = useCallback(() => {
    if (failed) void send(failed);
  }, [failed, send]);

  return { messages, loading, error, errorCode, send, retry, canRetry: failed !== null, freeLeft };
}
