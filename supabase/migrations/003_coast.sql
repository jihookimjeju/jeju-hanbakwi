-- 003_coast.sql — 제주바당풍덩: 해안 장소 표
-- Supabase 대시보드 > SQL Editor 에서 001 · 002 다음에 실행합니다. (여러 번 실행해도 안전)
-- 로컬 도커 DB 는 처음 만들 때 자동으로 실행됩니다(dev/docker-compose.yml).
--
-- 항목 일부는 공공데이터 '해양수산부_해수욕장정보 서비스'(data.go.kr 15058519)와 같은 이름을 씁니다.
-- (sidoNm → sido_nm, gugunNm → gugun_nm, beachKnd → beach_knd, beachWid → beach_wid, beachLen → beach_len)
-- 나중에 그 API 로 받은 값을 이 표에 그대로 넣을 수 있게 하려는 것입니다.

create table if not exists public.coast_spots (
  id                text primary key,                     -- 우리 장소 id (예: hamdeok)
  num               integer not null,                     -- 섬 한 바퀴 순서 번호
  name              text not null,
  kind              text not null check (kind in ('해변', '명소', '포구')),
  area              text not null check (area in ('북쪽', '동쪽', '남쪽', '서쪽')),
  sido_nm           text not null default '제주',
  gugun_nm          text not null,                        -- 제주시 · 서귀포시
  beach_knd         text not null default '',             -- 특징(모래 · 암반 등)
  beach_wid         integer,                              -- 해변폭(m) — 샘플은 비움
  beach_len         integer,                              -- 해변총연장(m) — 샘플은 비움
  lat               double precision not null,
  lng               double precision not null,
  one_liner         text not null default '',
  plogging          boolean not null default false,       -- 줍깅하기 좋은 곳
  view_only         text,                                 -- 보기만 해야 하는 까닭 (없으면 null)
  story             text,                                 -- 엮은 제주 이야기 (없으면 null)
  link_addr         text not null default '',
  link_nm           text not null default '',
  image_url         text,                                 -- 웹(public)에 있는 사진 경로
  image_credit      text,                                 -- "찍은 사람 · 라이선스"
  image_source_url  text,                                 -- 사진 원본 설명 쪽 주소
  image_is_example  boolean not null default false,       -- 그 장소가 아닌 예시 사진인가
  source            text not null default 'sample',       -- sample / beachinfo(공공데이터)
  updated_at        timestamptz not null default now()
);

create index if not exists coast_spots_area_idx on public.coast_spots (area, num);

-- 보안: spots 와 같이 RLS 를 켜고, 비밀 키를 가진 우리 서버만 읽고 씁니다.
alter table public.coast_spots enable row level security;
revoke all on public.coast_spots from anon, authenticated;
grant  all on public.coast_spots to service_role;
