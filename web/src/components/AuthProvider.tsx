"use client";

// 로그인 상태(토큰 · 이메일)를 화면 전체에 나눠 주고, 구글 로그인 · 로그아웃을 실행합니다. (main 브랜치에서 옮겨 줄임)
// Supabase 는 로그인에만 쓰고, 받은 토큰은 서버(api)에 보내 서버가 누구인지 확인합니다.
// 구글 로그인이 곧 회원 가입이라, 로그인 전에 개인정보 수집 · 이용 동의 창을 띄우고(ConsentDialog),
// 로그인하고 돌아오면 서버에 동의를 기록합니다. 방침 버전이 바뀌면 로그인한 사람에게 다시 묻습니다.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { deleteConsent, fetchConsent, friendlyError, postConsent } from "@/lib/api";
import { afterLogin, clearPending, hasPending, savePending } from "@/lib/consent";
import { PRIVACY_VERSION } from "@/lib/privacy";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { ConsentDialog } from "./ConsentDialog";

type AuthState = {
  loading: boolean; // 저장된 로그인을 확인하는 중
  configured: boolean; // Supabase 설정이 있는지 (없으면 로그인 버튼 대신 안내)
  email: string | null;
  token: string | null; // 서버에 보낼 Authorization: Bearer 토큰. 로그인 전이면 null
  consent: "unknown" | "agreed" | "needed"; // 지금 방침에 동의했는지 (서버에 못 닿으면 unknown — 막지는 않고 풍덩이가 오류를 보여 줌)
  requireConsent: () => void; // 동의 창을 다시 엽니다 (풍덩이가 consent_required 를 받았을 때)
  withdrawConsent: () => Promise<string | null>; // 동의 철회: 성공하면 null, 실패하면 까닭
  signInWithGoogle: () => Promise<void>; // 동의 창을 먼저 띄우고, 동의하면 구글로 보냅니다
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);
  // 동의 상태는 '어느 로그인의 것인지'(토큰)와 함께 둡니다. 로그아웃하거나 다른 계정이면 새로 확인해요.
  const [consentRec, setConsentRec] = useState<{ token: string; state: "agreed" | "needed" } | null>(null);
  const [askBefore, setAskBefore] = useState(false); // 로그인 전 동의 창
  const [busy, setBusy] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const token = session?.access_token ?? null;
  const consent = token && consentRec?.token === token ? consentRec.state : "unknown";

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    // 처음 열 때의 로그인(구글에서 돌아온 직후 주소의 토큰도 여기서 처리됩니다)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    // 로그인 · 로그아웃 · 토큰 갱신 때마다 알려 줍니다
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  // 로그인한 사람이 지금 방침에 동의했는지 서버에 묻고, 로그인 전에 동의해 뒀으면 그 자리에서 기록합니다.
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const status = await fetchConsent(token);
        const step = afterLogin(status, hasPending(window.localStorage));
        if (step === "record") {
          const done = await postConsent(token, PRIVACY_VERSION);
          if (!cancelled) setConsentRec({ token, state: done.agreed ? "agreed" : "needed" });
        } else if (!cancelled) {
          setConsentRec({ token, state: step === "ready" ? "agreed" : "needed" });
        }
        if (step !== "ask") clearPending(window.localStorage);
      } catch {
        // 서버에 닿지 못하면 막지 않습니다. 풍덩이를 쓰려 할 때 서버가 알려 줘요.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const startGoogle = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    // 로그인한 뒤 지금 보던 화면으로 돌아옵니다. (Supabase 의 Redirect URLs 에 이 사이트 주소/** 가 있어야 해요)
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (hasPending(window.localStorage)) return startGoogle(); // 방금 동의했는데 구글에서 돌아오지 못한 경우
    setConsentError(null);
    setAskBefore(true);
  }, [startGoogle]);

  const agreeBefore = useCallback(() => {
    savePending(window.localStorage);
    setAskBefore(false);
    void startGoogle();
  }, [startGoogle]);

  const agreeAfter = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    setConsentError(null);
    try {
      const done = await postConsent(token, PRIVACY_VERSION);
      setConsentRec({ token, state: done.agreed ? "agreed" : "needed" });
    } catch (err) {
      setConsentError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }, [token]);

  const requireConsent = useCallback(() => {
    if (token) setConsentRec({ token, state: "needed" });
  }, [token]);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    // Supabase 에 닿지 못해도 이 기기의 로그인 정보는 지워, 로그아웃을 눌렀는데 계속 로그인돼 있는 일이 없게 합니다
    if (error) await supabase.auth.signOut({ scope: "local" });
  }, []);

  const withdrawConsent = useCallback(async () => {
    if (!token) return null;
    try {
      await deleteConsent(token);
    } catch (err) {
      return friendlyError(err);
    }
    clearPending(window.localStorage);
    await signOut();
    return null;
  }, [token, signOut]);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      configured: supabaseConfigured,
      email: session?.user.email ?? null,
      token,
      consent,
      requireConsent,
      withdrawConsent,
      signInWithGoogle,
      signOut,
    }),
    [loading, session, token, consent, requireConsent, withdrawConsent, signInWithGoogle, signOut],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {askBefore && <ConsentDialog mode="before" busy={false} error={null} onAgree={agreeBefore} onCancel={() => setAskBefore(false)} />}
      {!askBefore && consent === "needed" && (
        <ConsentDialog mode="after" busy={busy} error={consentError} onAgree={() => void agreeAfter()} onCancel={() => void signOut()} />
      )}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth 는 AuthProvider 안에서만 쓸 수 있어요.");
  return value;
}
