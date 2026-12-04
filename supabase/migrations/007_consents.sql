-- 007_consents.sql — 개인정보 수집 · 이용 동의 기록
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)

-- 로그인한 사람이 동의할 때마다 서버가 한 줄씩 적습니다. 방침 버전이 올라가면 새로 한 줄이 더해집니다.
create table if not exists public.consents (
  id              bigint generated always as identity primary key,
  user_id         uuid not null references auth.users (id) on delete cascade,
  policy_version  text not null,                         -- 동의한 방침 버전 (예: 2026-12-04)
  agreed_at       timestamptz not null default now(),    -- 동의한 시각
  unique (user_id, policy_version)
);

-- 화면은 이 표를 직접 읽지 못합니다. 서버(service_role)만 읽고 씁니다.
alter table public.consents enable row level security;
revoke all on public.consents from anon, authenticated;
grant  all on public.consents to service_role;

notify pgrst, 'reload schema';
