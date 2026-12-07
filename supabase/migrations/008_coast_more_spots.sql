-- 008_coast_more_spots.sql — 해안 장소 40곳: 지정 해수욕장 12곳 전부 · 알려진 해변 · 주요 포구
-- Supabase 대시보드 > SQL Editor 에서 003 · 004 다음에 실행합니다.
-- web/scripts/export-coast-seed.mjs 가 웹의 데이터(src/lib/coast-data.ts)에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 실행하세요.
-- 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.
-- 출처: 지정 해수욕장 — 해양수산부_해수욕장정보 서비스(공공데이터포털 15058519) · 제주특별자치도 개장 발표
--       위치(위도 · 경도) — © OpenStreetMap 기여자 (ODbL, https://www.openstreetmap.org/copyright)

alter table public.coast_spots add column if not exists designated boolean not null default false;

insert into public.coast_spots
  (id, num, name, kind, area, sido_nm, gugun_nm, beach_knd, beach_wid, beach_len, lat, lng, one_liner, plogging, view_only, story, dolphin, designated, link_addr, link_nm, image_url, image_credit, image_source_url, image_is_example, source)
values
  ('hamdeok', 1, '함덕해수욕장', '해변', '북쪽', '제주', '제주시', '모래', null, null, 33.543, 126.669, '옥빛 얕은 바다와 서우봉이 함께 보이는 해변', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/free/hamdeok.jpg', 'Hong Da Hyeon · CC0', 'https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg', false, 'sample'),
  ('gimnyeong', 2, '김녕 성세기해변', '해변', '북쪽', '제주', '제주시', '모래', null, null, 33.557, 126.759, '검은 현무암과 흰 모래가 맞닿은 해변', true, null, null, '김녕리 앞바다도 남방큰돌고래가 자주 보여, 신도리 앞바다와 함께 보호구역 지정이 추진된 곳이에요. 멀리서 바라봐요.', true, 'https://www.visitjeju.net', '비짓제주', '/coast/gimnyeong.jpg', 'ⓒ한국관광공사 · 공공누리 제1유형', 'https://conlab.visitkorea.or.kr/TAP/#/', false, 'sample'),
  ('woljeong', 3, '월정리해변', '해변', '동쪽', '제주', '제주시', '모래', null, null, 33.556, 126.795, '카페 거리 앞으로 펼쳐진 투명한 바다', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/woljeong.jpg', 'Sgroey · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jeju_woljeongri_beach_2.jpg', false, 'sample'),
  ('gwangchigi', 4, '광치기해변', '해변', '동쪽', '제주', '서귀포시', '모래 · 암반', null, null, 33.452, 126.931, '물이 빠지면 초록 이끼 바위가 드러나는 해변', true, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/gwangchigi.jpg', 'ⓒ한국관광공사 · 공공누리 제3유형', 'https://conlab.visitkorea.or.kr/TAP/#/', false, 'sample'),
  ('pyoseon', 5, '표선해수욕장', '해변', '남쪽', '제주', '서귀포시', '모래', null, null, 33.326, 126.836, '둥글고 넓은 백사장', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/pyoseon.jpg', 'ⓒ한국관광공사 · 공공누리 제3유형', 'https://conlab.visitkorea.or.kr/TAP/#/', false, 'sample'),
  ('soesokkak', 6, '쇠소깍', '명소', '남쪽', '제주', '서귀포시', '하천 · 바다', null, null, 33.252, 126.623, '민물과 바다가 만나는 깊은 계곡 물길', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/soesokkak.jpg', 'ⓒ한국관광공사 · 공공누리 제1유형', 'https://conlab.visitkorea.or.kr/TAP/#/', false, 'sample'),
  ('jungmun', 7, '중문색달해변', '해변', '남쪽', '제주', '서귀포시', '모래', null, null, 33.245, 126.411, '파도가 좋아 서핑하는 사람이 많은 해변', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/jungmun.jpg', 'Jisoo-U · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jungmun_Beach_2.jpg', false, 'sample'),
  ('sagye', 8, '사계 해안 (형제섬)', '명소', '남쪽', '제주', '서귀포시', '해안 명소', null, null, 33.222, 126.3, '형제섬 사이로 해가 뜨고 산방산이 보이는 해안', true, null, '제주어로 바다는 ''바당''. 사계 바당에서 형제섬 일출을 기다려 보세요.', null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/sagye.jpg', 'ⓒ한국관광공사 · 공공누리 제3유형', 'https://conlab.visitkorea.or.kr/TAP/#/', false, 'sample'),
  ('sindo', 9, '신도포구 · 노을해안로', '포구', '서쪽', '제주', '서귀포시', '포구', null, null, 33.272, 126.168, '대정읍 바닷가를 따라 이어진 길, 육지에서 돌고래를 볼 수 있는 곳으로 알려져 있어요', false, null, null, '남방큰돌고래가 자주 나타나는 곳으로 알려져 있어요. 배로 다가가지 말고 해안에서 조용히 바라봐요. 바다가 잔잔한 날 보일 때가 많지만, 야생이라 못 볼 수도 있어요.', false, 'https://www.visitjeju.net', '비짓제주', '/coast/sindo.jpg', 'ⓒ한국관광공사 · 공공누리 제1유형', 'https://conlab.visitkorea.or.kr/TAP/#/', false, 'sample'),
  ('hyeopjae', 10, '협재해수욕장', '해변', '서쪽', '제주', '제주시', '모래', null, null, 33.394, 126.24, '비양도가 마주 보이는 에메랄드빛 해변', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/hyeopjae.jpg', 'Lcarrion88 · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Hyeopjae_Beach_Scenery.jpg', false, 'sample'),
  ('gwakji', 11, '곽지해수욕장', '해변', '서쪽', '제주', '제주시', '모래', null, null, 33.451, 126.305, '노천 용천수 목욕탕이 있는 해변', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/free/gwakji.jpg', 'Jeong seolah · CC0', 'https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg', false, 'sample'),
  ('iho', 12, '이호테우해변', '해변', '북쪽', '제주', '제주시', '모래', null, null, 33.498, 126.452, '말 모양 등대 두 개가 서 있는 해변', true, null, '''테우''는 통나무를 엮어 만든 제주의 옛 뗏목이에요.', null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/iho.jpg', 'Grapesurgeon · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Iho_Tewoo_Beach_05.jpg', false, 'sample'),
  ('dodu', 13, '도두항', '포구', '북쪽', '제주', '제주시', '포구', null, null, 33.507, 126.474, '도두봉 아래 무지개 해안도로 옆 포구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/dodu.jpg', 'ⓒ한국관광공사 · 공공누리 제1유형', 'https://conlab.visitkorea.or.kr/TAP/#/', false, 'sample'),
  ('samyang', 14, '삼양해수욕장', '해변', '북쪽', '제주', '제주시', '검은 모래', null, null, 33.526, 126.585, '검은 모래로 알려진 제주시 동쪽 해변', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/samyang.jpg', 'ⓒ한국관광공사 · 공공누리 제3유형', 'https://conlab.visitkorea.or.kr/TAP/#/', false, 'sample'),
  ('seopjikoji', 15, '섭지코지', '명소', '동쪽', '제주', '서귀포시', '암반(곶)', null, null, 33.424, 126.931, '바다로 길게 뻗은 언덕과 등대가 있는 곶', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/seopjikoji.jpg', 'Engin Cukuroglu · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jeju_Island_Seopjikoji.jpg', false, 'sample'),
  ('geumneung', 16, '금능해수욕장', '해변', '서쪽', '제주', '제주시', '모래', null, null, 33.39, 126.235, '협재 옆, 얕고 잔잔한 물빛의 해변', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/geumneung.jpg', 'Jeju Olle Foundation · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jeju_Olle_Route_14_(2).jpg', false, 'sample'),
  ('sinyang', 17, '신양섭지해수욕장', '해변', '동쪽', '제주', '서귀포시', '모래', null, null, 33.4348, 126.9233, '섭지코지 옆, 바람이 좋아 윈드서핑으로 알려진 해변', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('hwasun', 18, '화순금모래해수욕장', '해변', '남쪽', '제주', '서귀포시', '모래', null, null, 33.2404, 126.3325, '산방산 옆 금빛 모래 해변, 용천수 물놀이장이 있어요', true, null, null, null, true, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('sehwa', 19, '세화해변', '해변', '동쪽', '제주', '제주시', '모래', null, null, 33.525, 126.8604, '해녀박물관이 가까운 구좌읍의 작은 모래 해변', true, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('hado', 20, '하도해변', '해변', '동쪽', '제주', '제주시', '모래', null, null, 33.5131, 126.8995, '철새도래지 옆, 얕고 잔잔한 해변', true, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('udo-seobin', 21, '우도 서빈백사 (홍조단괴 해빈)', '해변', '동쪽', '제주', '제주시', '홍조단괴', null, null, 33.5051, 126.9415, '흰 모래처럼 보이는 것이 홍조단괴인 우도의 해변', false, '천연기념물로 지정된 해빈이에요. 하얀 알갱이(홍조단괴)를 가져가면 안 돼요.', null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('naedo', 22, '내도 알작지', '해변', '북쪽', '제주', '제주시', '몽돌', null, null, 33.4959, 126.4396, '둥근 몽돌이 깔린 해안, 파도에 돌 구르는 소리가 나요', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('nonjimul', 23, '논짓물', '해변', '남쪽', '제주', '서귀포시', '용천수', null, null, 33.2373, 126.3895, '바닷가에서 솟는 용천수를 막아 만든 물놀이 터', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('hwangwoochi', 24, '황우치해변', '해변', '남쪽', '제주', '서귀포시', '모래', null, null, 33.2375, 126.3181, '산방산 · 용머리해안 옆 모래 해변', true, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('hamo', 25, '하모해수욕장', '해변', '서쪽', '제주', '서귀포시', '모래', null, null, 33.2111, 126.2606, '모슬포 옆으로 모래밭이 이어진 대정읍 해변', true, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('seongsanpo', 26, '성산포항', '포구', '동쪽', '제주', '서귀포시', '포구', null, null, 33.4754, 126.9305, '성산일출봉 아래, 우도로 가는 배가 뜨는 항구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('jongdal', 27, '종달항', '포구', '동쪽', '제주', '제주시', '포구', null, null, 33.497, 126.9116, '지미봉이 가까운 구좌읍 종달리의 작은 항구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('gimnyeong-port', 28, '김녕항', '포구', '북쪽', '제주', '제주시', '포구', null, null, 33.5593, 126.7381, '김녕 마을 앞 어항, 성세기해변과 가까워요', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('jocheon', 29, '조천포구', '포구', '북쪽', '제주', '제주시', '포구', null, null, 33.5398, 126.6346, '정자 연북정이 서 있는 옛 포구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('hwabuk', 30, '화북포구', '포구', '북쪽', '제주', '제주시', '포구', null, null, 33.5264, 126.565, '옛날 육지와 오가던 제주의 관문 포구, 해신사가 있어요', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('aewol-port', 31, '애월항', '포구', '서쪽', '제주', '제주시', '포구', null, null, 33.4681, 126.3258, '애월 해안도로와 이어진 애월읍의 항구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('hallim-port', 32, '한림항', '포구', '서쪽', '제주', '제주시', '포구', null, null, 33.4125, 126.2564, '비양도로 가는 배가 뜨는 한림읍 항구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('chagwido-port', 33, '차귀도포구 (자구내포구)', '포구', '서쪽', '제주', '제주시', '포구', null, null, 33.3098, 126.1654, '차귀도와 수월봉이 가까운 고산리 포구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('moseulpo', 34, '모슬포항', '포구', '서쪽', '제주', '서귀포시', '포구', null, null, 33.2164, 126.2503, '방어로 알려진 대정읍 항구. 가파도 · 마라도 배는 옆 운진항에서 떠요', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('hwasun-port', 35, '화순항', '포구', '남쪽', '제주', '서귀포시', '포구', null, null, 33.2354, 126.3347, '산방산이 가까운 안덕면의 항구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('daepyeong', 36, '대평포구', '포구', '남쪽', '제주', '서귀포시', '포구', null, null, 33.2371, 126.3617, '박수기정 절벽 아래 작은 포구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('beophwan', 37, '법환포구', '포구', '남쪽', '제주', '서귀포시', '포구', null, null, 33.2372, 126.5161, '범섬이 마주 보이는 해녀 마을 포구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('seogwipo-port', 38, '서귀포항', '포구', '남쪽', '제주', '서귀포시', '포구', null, null, 33.2398, 126.5639, '새섬 · 새연교와 이어진 서귀포 시내 항구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('bomok', 39, '보목포구', '포구', '남쪽', '제주', '서귀포시', '포구', null, null, 33.2391, 126.6077, '섶섬이 마주 보이는, 자리돔으로 알려진 포구', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('wimi', 40, '위미항', '포구', '남쪽', '제주', '서귀포시', '포구', null, null, 33.2726, 126.6603, '남원읍 위미리의 어항', false, null, null, null, false, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample')
on conflict (id) do update set
  num = excluded.num,
  name = excluded.name,
  kind = excluded.kind,
  area = excluded.area,
  sido_nm = excluded.sido_nm,
  gugun_nm = excluded.gugun_nm,
  beach_knd = excluded.beach_knd,
  beach_wid = excluded.beach_wid,
  beach_len = excluded.beach_len,
  lat = excluded.lat,
  lng = excluded.lng,
  one_liner = excluded.one_liner,
  plogging = excluded.plogging,
  view_only = excluded.view_only,
  story = excluded.story,
  dolphin = excluded.dolphin,
  designated = excluded.designated,
  link_addr = excluded.link_addr,
  link_nm = excluded.link_nm,
  image_url = excluded.image_url,
  image_credit = excluded.image_credit,
  image_source_url = excluded.image_source_url,
  image_is_example = excluded.image_is_example,
  source = excluded.source,
  updated_at = now();
