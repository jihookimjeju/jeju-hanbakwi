// Supabase 연결. 화면에서는 두 가지에만 씁니다 (AGENTS.md):
//  1) 구글 로그인 — 받은 토큰을 서버(api)에 보내 '누구인지'를 서버가 확인합니다. 표(DB)는 읽거나 쓰지 않아요.
//  2) 바당마당 '실시간 함께 보기(Presence)'
// 설정 값(NEXT_PUBLIC_SUPABASE_URL · NEXT_PUBLIC_SUPABASE_ANON_KEY)이 비어 있으면 null → 로그인 · 함께 보기만 꺼지고 화면은 그대로 동작합니다.
// anon 키는 브라우저에 공개되는 키라 NEXT_PUBLIC_ 에 둬도 됩니다. 비밀 키(service role)는 절대 넣지 않습니다.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

/** 설정 값이 둘 다 있으면 true */
export const supabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null | undefined;

/** 브라우저에서만 부르세요. 로그인 상태는 이 브라우저에 남아 다음에 열어도 로그인돼 있어요. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  client = url && anonKey ? createClient(url, anonKey) : null;
  return client;
}
