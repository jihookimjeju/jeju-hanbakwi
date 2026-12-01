-- 004_coast_dolphin.sql — 해안 장소에 '돌고래 안내' 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 003 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 남방큰돌고래가 자주 보인다고 알려진 곳(대정읍 신도리 · 김녕 앞바다 등)에 안내 글을 담습니다. 없으면 null.

alter table public.coast_spots add column if not exists dolphin text;
