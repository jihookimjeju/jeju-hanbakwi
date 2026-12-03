-- 005_chat_usage.sql — 풍덩이 챗봇 사용 기록 (무료 3번 · 1분 5번 · 하루 100번 세기)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)

-- POST /chat 이 답할 때마다 서버가 한 줄씩 적습니다.
-- 질문 글 · 답 · AI 키는 적지 않습니다. "누가 · 언제 · 어떤 키로"만 적습니다.
create table if not exists public.chat_usage (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  key_source  text not null check (key_source in ('server', 'user', 'none')),  -- 무료(서버 키) / 내 키 / AI 안 씀(간단 안내)
  created_at  timestamptz not null default now()
);

-- "이 사람의 최근 기록"을 빨리 셉니다.
create index if not exists chat_usage_user_idx on public.chat_usage (user_id, created_at desc);

-- 화면은 이 표를 직접 읽지 못합니다. 서버(service_role)만 읽고 씁니다.
alter table public.chat_usage enable row level security;
revoke all on public.chat_usage from anon, authenticated;
grant  all on public.chat_usage to service_role;

notify pgrst, 'reload schema';
