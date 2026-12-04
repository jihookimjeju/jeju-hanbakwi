"use client";

// 내 Gemini 키: 이 브라우저에 두고(localStorage), 저장 전에 서버에 '쓸 수 있는 키인지' 확인합니다.
// 키 전체를 다시 화면에 그리지 않고 앞뒤 4자만 보여 줍니다(maskKey).
import { useCallback, useState } from "react";
import { checkAiKey, friendlyError } from "@/lib/api";
import { clearKey, isKeyShape, loadKey, maskKey, saveKey } from "@/lib/aiKey";

export function useAiKey(token: string | null) {
  // localStorage 는 브라우저에만 있어요. 서버에서 그릴 때는 null (키 칸은 창을 연 뒤에만 보여서 어긋나지 않아요)
  const [key, setKey] = useState<string | null>(() => (typeof window === "undefined" ? null : loadKey(window.localStorage)));
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const save = useCallback(
    async (raw: string) => {
      const value = raw.trim();
      if (!isKeyShape(value)) {
        setMessage("키 모양이 맞지 않아요. 공백 없이 통째로 붙여 넣었는지 확인해 주세요.");
        return false;
      }
      setChecking(true);
      setMessage(null);
      try {
        // 키 확인(/chat/key-check)은 로그인한 사람만 할 수 있어요. 로그인 안 했으면 모양만 보고 저장하고,
        // 틀린 키면 첫 질문에서 서버가 bad_key 로 알려 줍니다.
        if (token && !(await checkAiKey(token, value))) {
          setMessage("이 키로는 Gemini 를 부를 수 없어요. 키를 다시 확인해 주세요.");
          return false;
        }
        const result = saveKey(window.localStorage, value);
        if (!result.ok) {
          setMessage(result.message);
          return false;
        }
        setKey(value);
        return true;
      } catch (err) {
        setMessage(friendlyError(err));
        return false;
      } finally {
        setChecking(false);
      }
    },
    [token],
  );

  const remove = useCallback(() => {
    clearKey(window.localStorage);
    setKey(null);
    setMessage(null);
  }, []);

  return { key, masked: key ? maskKey(key) : null, checking, message, save, remove };
}
