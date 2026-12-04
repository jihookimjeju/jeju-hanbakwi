// 웹(web/src/lib/coast-data.ts · haenyeo.ts)의 내용을 그대로 옮긴 데이터입니다. 웹과 앱이 같은 글을 보여 주도록, 웹을 고치면 여기도 함께 고칩니다.
// 왜 서버가 아니라 앱에? 웹도 이 글들을 화면 쪽(web/src/lib)에 두고 있어서 같은 자리에 맞췄습니다.

import '../models/content.dart';

/// 바다에서 지킬 것 (해외 여행자를 위해 영어 한 줄)
const List<Notice> kNotices = [
  Notice(icon: 'eye', title: '해녀 작업장 · 마을어장 · 보호구역은 보기만', titleEn: 'Haenyeo work areas and village fishing grounds: look only', body: '불턱 · 탈의장은 해녀의 일터입니다. 들어가거나 해산물을 따지 말고, 사진은 허락을 받고 찍습니다.'),
  Notice(icon: 'jellyfish', title: '해파리를 만나면', titleEn: 'If you see a jellyfish', body: '맨손으로 만지지 말고 물 밖으로 나와 안전요원에게 알립니다. 쏘였다면 바닷물로 씻고 의료진의 도움을 받으세요. 출현 소식은 공식 안내로 확인합니다.'),
  Notice(icon: 'recycle', title: '쓰레기는 나눠서 버리기', titleEn: 'Sort your trash: plastic · cans · glass · general', body: '플라스틱 · 캔 · 유리 · 일반 쓰레기로 나눕니다. 수거함이 없으면 가져가서 숙소에서 버립니다.'),
  Notice(icon: 'fireworks', title: '폭죽 · 불꽃놀이는 금지된 곳이 많아요', titleEn: 'Fireworks are banned on many beaches', body: '현장 안내판과 안전요원의 안내를 따릅니다. 불씨는 마른 풀숲과 사람에게 위험합니다.'),
  Notice(icon: 'wave', title: '파도 높은 날은 갯바위 · 방파제 멀리', titleEn: 'Stay off rocks and breakwaters in high waves', body: '물때와 바다 날씨를 미리 확인합니다. 물놀이는 정해진 구역과 시간 안에서만 합니다.'),
  Notice(icon: 'toilet', title: '화장실 · 샤워장', titleEn: 'Restrooms and showers', body: '해변 가까이 공중화장실이 있는 곳이 많지만, 샤워장 등은 개장 기간에만 여는 곳도 있습니다. 해안 지도에서 장소를 고르면 근처 화장실(OpenStreetMap 자료)을 볼 수 있어요. 개방 여부는 현장과 공식 자료에서 확인하세요.'),
];

/// 다이빙 · 물놀이 사고가 잦은 곳의 유형 (특정 장소는 적지 않음)
const List<TitledText> kRiskyPlaces = [
  TitledText(title: '갯바위 · 현무암 해안', body: '미끄럽고 날카로워 넘어지거나 파도에 휩쓸리기 쉬워요. 물이 들어오는 때(밀물)를 꼭 확인합니다.'),
  TitledText(title: '방파제 · 테트라포드(삼발이)', body: '틈에 빠지면 혼자 나오기 어렵습니다. 올라가지 않아요.'),
  TitledText(title: '이안류가 생기는 파도 높은 해변', body: '바다 쪽으로 빠르게 끌고 가는 물살. 휩쓸리면 해변과 나란히 헤엄쳐 벗어납니다.'),
  TitledText(title: '수심이 갑자기 깊어지는 포구 · 항구', body: '배가 드나들고 바닥이 보이지 않아요. 포구에서는 다이빙 · 수영을 하지 않습니다.'),
  TitledText(title: '물살이 빠른 섬 사이 · 곶 끝', body: '조류가 세서 숙련자도 위험해요. 스노쿨링은 정해진 구역에서만 합니다.'),
];

/// 들어가기 전 다섯 가지 약속
const List<String> kDiveRules = [
  '혼자 들어가지 않고, 구명조끼를 입습니다.',
  '물놀이 구역 · 안전요원이 있는 시간에만 들어갑니다.',
  '술을 마셨거나 너무 피곤하면 들어가지 않습니다.',
  '바다 날씨 · 풍랑 특보 · 물때를 확인합니다.',
  '사고를 보면 직접 뛰어들지 말고 119 · 122(해양경찰)에 알립니다.',
];

/// 안전 공식 안내
const List<LinkInfo> kSafetyLinks = [
  LinkInfo(label: '해양경찰청', what: '연안 안전 · 사고 신고(122) 안내', url: 'https://www.kcg.go.kr'),
  LinkInfo(label: '생활안전지도 (행정안전부)', what: '지역의 안전 정보 지도', url: 'https://www.safemap.go.kr'),
  LinkInfo(label: '바다누리 해양정보 서비스', what: '물때 · 파도 · 바다 상황', url: 'https://www.khoa.go.kr/oceangrid/khoa/intro.do'),
  LinkInfo(label: '기상청 날씨누리', what: '풍랑 특보 · 바다 날씨', url: 'https://www.weather.go.kr'),
];

/// 해녀의 바다 낱말
const List<Word> kHaenyeoWords = [
  Word(word: '바당', meaning: '바다'),
  Word(word: '물질', meaning: '해녀가 바다에 들어가 해산물을 따는 일'),
  Word(word: '숨비소리', meaning: '물 위로 올라와 참았던 숨을 내쉴 때 나는 휘파람 같은 소리'),
  Word(word: '테왁', meaning: '물 위에서 몸을 기대어 쉬는 둥근 뜸'),
  Word(word: '불턱', meaning: '물질 앞뒤로 불을 쬐며 쉬던, 돌담을 두른 자리'),
];

/// 자주 바뀌는 정보는 지어내지 않고 보내는 공식 안내
const List<LinkInfo> kOfficialLinks = [
  LinkInfo(label: '비짓제주 (제주관광공사)', what: '관광지 · 축제 · 섬 여객선 안내', url: 'https://www.visitjeju.net'),
  LinkInfo(label: '바다누리 해양정보 서비스', what: '물때 · 조석 예보', url: 'https://www.khoa.go.kr/oceangrid/khoa/intro.do'),
  LinkInfo(label: '기상청 날씨누리', what: '바다 날씨 · 풍랑 특보', url: 'https://www.weather.go.kr'),
  LinkInfo(label: '한국천문연구원 천문우주지식정보', what: '해 뜨는 · 지는 시각', url: 'https://astro.kasi.re.kr/life/pageView/9'),
  LinkInfo(label: '공공데이터포털', what: '\'공중화장실\' 검색으로 화장실 위치 확인', url: 'https://www.data.go.kr'),
];
