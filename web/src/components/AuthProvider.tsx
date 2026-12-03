"use client";

// 로그인 상태(토큰 · 이메일)를 화면 전체에 나눠 주고, 구글 로그인 · 로그아웃을 실행합니다. (main 브랜치에서 옮겨 줄임)
// Supabase 는 로그인에만 쓰고, 받은 토큰은 서버(api)에 보내 서버가 누구인지 확인합니다.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

type AuthState = {
  loading: boolean; // 저장된 로그인을 확인하는 중
  configured: boolean; // Supabase 설정이 있는지 (없으면 로그인 버튼 대신 안내)
  email: string | null;
  token: string | null; // 서버에 보낼 Authorization: Bearer 토큰. 로그인 전이면 null
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);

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

  const signInWithGoogle = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    // 로그인한 뒤 지금 보던 화면으로 돌아옵니다. (Supabase 의 Redirect URLs 에 이 사이트 주소/** 가 있어야 해요)
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    // Supabase 에 닿지 못해도 이 기기의 로그인 정보는 지워, 로그아웃을 눌렀는데 계속 로그인돼 있는 일이 없게 합니다
    if (error) await supabase.auth.signOut({ scope: "local" });
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      configured: supabaseConfigured,
      email: session?.user.email ?? null,
      token: session?.access_token ?? null,
      signInWithGoogle,
      signOut,
    }),
    [loading, session, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth 는 AuthProvider 안에서만 쓸 수 있어요.");
  return value;
}
