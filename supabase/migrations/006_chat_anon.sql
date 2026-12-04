-- 006_chat_anon.sql — 풍덩이를 로그인 없이도 무료 3번 (익명 id · IP 로 세기)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 005_chat_usage.sql 을 먼저 실행해 두어야 합니다.

-- 로그인 안 한 사람의 기록은 user_id 가 비어 있습니다.
alter table public.chat_usage alter column user_id drop not null;

-- 원래 IP · 익명 id 는 적지 않고, 서버만 아는 비밀 값을 섞은 해시(HMAC-SHA256, 64자)만 적습니다.
-- (IP 는 개인정보라서. 비밀 값 없이 그냥 해시하면 IP 40억 개를 다 해시해 보는 것으로 되돌릴 수 있어요)
alter table public.chat_usage add column if not exists anon_hash text;
alter table public.chat_usage add column if not exists ip_hash   text;

-- 누구의 기록인지 하나는 꼭 있어야 셀 수 있습니다.
alter table public.chat_usage drop constraint if exists chat_usage_who;
alter table public.chat_usage add constraint chat_usage_who
  check (user_id is not null or anon_hash is not null or ip_hash is not null);

create index if not exists chat_usage_anon_idx on public.chat_usage (anon_hash, created_at desc) where anon_hash is not null;
create index if not exists chat_usage_ip_idx   on public.chat_usage (ip_hash,   created_at desc) where ip_hash   is not null;

notify pgrst, 'reload schema';
