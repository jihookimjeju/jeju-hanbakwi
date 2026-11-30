// Supabase 연결. 이 화면에서는 '실시간 함께 보기(Presence)'에만 씁니다. 표(DB)는 읽거나 쓰지 않아요.
// 설정 값(NEXT_PUBLIC_SUPABASE_URL · NEXT_PUBLIC_SUPABASE_ANON_KEY)이 비어 있으면 null → 화면은 '혼자 보기'로 동작합니다.
// anon 키는 브라우저에 공개되는 키라 NEXT_PUBLIC_ 에 둬도 됩니다. 비밀 키(service role)는 절대 넣지 않습니다.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}
