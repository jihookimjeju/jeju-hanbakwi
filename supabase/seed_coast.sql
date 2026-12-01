-- seed_coast.sql — 제주바당풍덩 해안 장소 16곳 (샘플)
-- web/scripts/export-coast-seed.mjs 가 웹의 샘플 데이터에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 실행하세요.
-- 003_coast.sql · 004_coast_dolphin.sql 다음에 실행합니다. 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.

insert into public.coast_spots
  (id, num, name, kind, area, sido_nm, gugun_nm, beach_knd, beach_wid, beach_len, lat, lng, one_liner, plogging, view_only, story, dolphin, link_addr, link_nm, image_url, image_credit, image_source_url, image_is_example, source)
values
  ('hamdeok', 1, '함덕해수욕장', '해변', '북쪽', '제주', '제주시', '모래', null, null, 33.543, 126.669, '옥빛 얕은 바다와 서우봉이 함께 보이는 해변', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/free/hamdeok.jpg', 'Hong Da Hyeon · CC0', 'https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg', false, 'sample'),
  ('gimnyeong', 2, '김녕 성세기해변', '해변', '북쪽', '제주', '제주시', '모래', null, null, 33.557, 126.759, '검은 현무암과 흰 모래가 맞닿은 해변', true, null, null, '김녕리 앞바다도 남방큰돌고래가 자주 보여, 신도리 앞바다와 함께 보호구역 지정이 추진된 곳이에요. 멀리서 바라봐요.', 'https://www.visitjeju.net', '비짓제주', '/coast/gimnyeong.jpg', 'Jeju Olle Foundation · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jejuolle_Route_20.jpg', false, 'sample'),
  ('woljeong', 3, '월정리해변', '해변', '동쪽', '제주', '제주시', '모래', null, null, 33.556, 126.795, '카페 거리 앞으로 펼쳐진 투명한 바다', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/woljeong.jpg', 'Sgroey · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jeju_woljeongri_beach_2.jpg', false, 'sample'),
  ('gwangchigi', 4, '광치기해변', '해변', '동쪽', '제주', '서귀포시', '모래 · 암반', null, null, 33.452, 126.931, '물이 빠지면 초록 이끼 바위가 드러나는 해변', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('pyoseon', 5, '표선해수욕장', '해변', '남쪽', '제주', '서귀포시', '모래', null, null, 33.326, 126.836, '둥글고 넓은 백사장', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/pyoseon.jpg', 'Jocelyndurrey · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:%ED%91%9C%EC%84%A0%ED%95%B4%EB%B9%84%EC%B9%98%ED%95%B4%EB%B3%80_(1).jpg', false, 'sample'),
  ('soesokkak', 6, '쇠소깍', '명소', '남쪽', '제주', '서귀포시', '하천 · 바다', null, null, 33.252, 126.623, '민물과 바다가 만나는 깊은 계곡 물길', false, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/soesokkak.jpg', 'Jocelyndurrey · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:%EC%87%A0%EC%86%8C%EA%B9%8D_(5).jpg', false, 'sample'),
  ('jungmun', 7, '중문색달해변', '해변', '남쪽', '제주', '서귀포시', '모래', null, null, 33.245, 126.411, '파도가 좋아 서핑하는 사람이 많은 해변', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/jungmun.jpg', 'Jisoo-U · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jungmun_Beach_2.jpg', false, 'sample'),
  ('sagye', 8, '사계 해안 (형제섬)', '명소', '남쪽', '제주', '서귀포시', '해안 명소', null, null, 33.222, 126.3, '형제섬 사이로 해가 뜨고 산방산이 보이는 해안', true, null, '제주어로 바다는 ''바당''. 사계 바당에서 형제섬 일출을 기다려 보세요.', null, 'https://www.visitjeju.net', '비짓제주', '/coast/sagye.jpg', 'Korea.net / Korean Culture and Information Service · CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Sanbangsan_(5983281424).jpg', false, 'sample'),
  ('sindo', 9, '신도포구 · 노을해안로', '포구', '서쪽', '제주', '서귀포시', '포구', null, null, 33.272, 126.168, '대정읍 바닷가를 따라 이어진 길, 육지에서 돌고래를 볼 수 있는 곳으로 알려져 있어요', false, null, null, '남방큰돌고래가 자주 나타나는 곳으로 알려져 있어요. 배로 다가가지 말고 해안에서 조용히 바라봐요. 바다가 잔잔한 날 보일 때가 많지만, 야생이라 못 볼 수도 있어요.', 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-rock.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Jeju,_assorted_-_Jeju2570.jpg', true, 'sample'),
  ('hyeopjae', 10, '협재해수욕장', '해변', '서쪽', '제주', '제주시', '모래', null, null, 33.394, 126.24, '비양도가 마주 보이는 에메랄드빛 해변', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/hyeopjae.jpg', 'Lcarrion88 · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Hyeopjae_Beach_Scenery.jpg', false, 'sample'),
  ('gwakji', 11, '곽지해수욕장', '해변', '서쪽', '제주', '제주시', '모래', null, null, 33.451, 126.305, '노천 용천수 목욕탕이 있는 해변', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/free/gwakji.jpg', 'Jeong seolah · CC0', 'https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg', false, 'sample'),
  ('iho', 12, '이호테우해변', '해변', '북쪽', '제주', '제주시', '모래', null, null, 33.498, 126.452, '말 모양 등대 두 개가 서 있는 해변', true, null, '''테우''는 통나무를 엮어 만든 제주의 옛 뗏목이에요.', null, 'https://www.visitjeju.net', '비짓제주', '/coast/iho.jpg', 'Grapesurgeon · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Iho_Tewoo_Beach_05.jpg', false, 'sample'),
  ('dodu', 13, '도두항', '포구', '북쪽', '제주', '제주시', '포구', null, null, 33.507, 126.474, '도두봉 아래 무지개 해안도로 옆 포구', false, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/dodu.jpg', 'Grapesurgeon · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Dodubong_05.jpg', false, 'sample'),
  ('samyang', 14, '삼양해수욕장', '해변', '북쪽', '제주', '제주시', '검은 모래', null, null, 33.526, 126.585, '검은 모래로 알려진 제주시 동쪽 해변', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/free/example-sand.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Beaches_of_Jeju_-_JejuBeaches2458.jpg', true, 'sample'),
  ('seopjikoji', 15, '섭지코지', '명소', '동쪽', '제주', '서귀포시', '암반(곶)', null, null, 33.424, 126.931, '바다로 길게 뻗은 언덕과 등대가 있는 곶', false, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/seopjikoji.jpg', 'Engin Cukuroglu · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jeju_Island_Seopjikoji.jpg', false, 'sample'),
  ('geumneung', 16, '금능해수욕장', '해변', '서쪽', '제주', '제주시', '모래', null, null, 33.39, 126.235, '협재 옆, 얕고 잔잔한 물빛의 해변', true, null, null, null, 'https://www.visitjeju.net', '비짓제주', '/coast/geumneung.jpg', 'Jeju Olle Foundation · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Jeju_Olle_Route_14_(2).jpg', false, 'sample')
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
  link_addr = excluded.link_addr,
  link_nm = excluded.link_nm,
  image_url = excluded.image_url,
  image_credit = excluded.image_credit,
  image_source_url = excluded.image_source_url,
  image_is_example = excluded.image_is_example,
  source = excluded.source,
  updated_at = now();
