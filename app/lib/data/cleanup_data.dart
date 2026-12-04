// 웹(web/src/lib/cleanup.ts · coast.ts)의 내용을 그대로 옮긴 데이터입니다. 웹과 앱이 같은 글을 보여 주도록, 웹을 고치면 여기도 함께 고칩니다.
// 왜 서버가 아니라 앱에? 웹도 이 글들을 화면 쪽(web/src/lib)에 두고 있어서 같은 자리에 맞췄습니다.

import '../models/content.dart';

/// 모래 해변이라서 다르게 하는 것
const List<TitledText> kSandSteps = [
  TitledText(title: '털고 담기', body: '집게로 집은 뒤 톡톡 털어 모래는 해변에 남기고 쓰레기만 담아요. 모래 · 돌 · 조개껍데기는 해변의 일부라 가져가지 않아요.'),
  TitledText(title: '작은 조각은 체로', body: '스티로폼 알갱이 · 플라스틱 조각은 손으로 줍기 어려워요. 모래를 한 줌 떠서 체로 흔들어 걸러 냅니다.'),
  TitledText(title: '깊이 파지 않기', body: '겉에 보이는 쓰레기만 주워요. 모래 속에는 작은 생물이 살고, 깊이 파면 해변이 무너지기 쉬워요.'),
  TitledText(title: '해초 더미는 그대로', body: '밀려온 해초는 쓰레기가 아니라 해변 생물의 먹이예요. 해초 사이에 낀 쓰레기만 골라냅니다.'),
  TitledText(title: '묻힌 줄 · 그물은 살살', body: '억지로 당기면 끊어져 더 작은 쓰레기가 돼요. 둘레 모래를 손으로 헤쳐 빼고, 너무 크면 알립니다.'),
  TitledText(title: '물 빼고 담기', body: '젖은 쓰레기는 물을 빼고 담아야 봉투가 무겁지 않고 찢어지지 않아요.'),
  TitledText(title: '모래 언덕 · 풀은 밟지 않기', body: '해변 뒤 모래 언덕(사구)과 풀은 모래를 붙잡아 주는 곳이라 들어가지 않아요.'),
];

/// 준비물
const List<Gear> kCleanupGear = [
  Gear(icon: '🧤', name: '두꺼운 장갑', why: '깨진 유리 · 낚싯바늘에 다치지 않게'),
  Gear(icon: '🥢', name: '집게', why: '모래 위 작은 쓰레기를 손 대지 않고 집기'),
  Gear(icon: '🛍️', name: '봉투 두 개 이상', why: '재활용할 것과 일반 쓰레기를 처음부터 나눠 담기'),
  Gear(icon: '🪣', name: '작은 체(거름망)', why: '모래 속 스티로폼 알갱이 · 플라스틱 조각 거르기'),
  Gear(icon: '🧢', name: '모자 · 물 · 선크림', why: '그늘 없는 백사장에서 오래 걸으니까'),
];

/// 조심할 쓰레기
const List<String> kDangerItems = [
  '깨진 유리 · 날카로운 금속 → 맨손 금지, 두꺼운 통이나 신문지에 싸서',
  '낚싯바늘 · 낚싯줄 → 바늘 끝이 밖으로 나오지 않게 감싸서',
  '주사기 · 약병 같은 의료 쓰레기, 가스통 · 기름통 → 직접 줍지 말고 관리사무소에 알리기',
  '폭죽 잔해 → 불씨가 남았을 수 있으니 식은 것만',
];

/// 나눠 담기 표
const List<SortRow> kSortGuide = [
  SortRow(bin: '플라스틱', items: '페트병 · 뚜껑 · 플라스틱 용기'),
  SortRow(bin: '캔 · 고철', items: '음료 캔 · 병뚜껑'),
  SortRow(bin: '유리', items: '유리병 (깨진 것은 따로 싸서)'),
  SortRow(bin: '스티로폼', items: '부표 조각 · 상자 (모래를 털고)'),
  SortRow(bin: '어구', items: '그물 · 밧줄 · 낚싯줄 (따로 묶어서)'),
  SortRow(bin: '일반', items: '담배꽁초 · 젖은 비닐 · 작은 조각'),
];

/// 주운 뒤에는
const List<String> kDropOff = [
  '해수욕장 쓰레기 수거함이 있으면 거기에 나눠서 버립니다.',
  '제주는 동네마다 쓰레기를 모으는 \'클린하우스\'가 있어요. 버리는 요일과 시간이 정해져 있으니 공식 안내로 확인하세요.',
  '많이 모았거나 큰 쓰레기(그물 · 부표)는 해수욕장 관리사무소나 읍 · 면 · 동 사무소에 알립니다.',
  '수거함이 없으면 숙소로 가져가 숙소의 규칙에 따라 버려요.',
];

/// 버리기 공식 안내
const List<LinkInfo> kCleanupLinks = [
  LinkInfo(label: '제주특별자치도', what: '쓰레기 배출 요일 · 클린하우스 안내', url: 'https://www.jeju.go.kr'),
  LinkInfo(label: '비짓제주 (제주관광공사)', what: '해수욕장 · 관광지 안내', url: 'https://www.visitjeju.net'),
];

/// 함께 줍는 제주 단체 · 캠페인 (학습용 소개 — 단체와 협의한 내용이 아닙니다)
const List<CleanupGroup> kCleanupGroups = [
  CleanupGroup(name: '디프다 제주', nameEn: 'DIPHDA Jeju', kind: '단체', intro: '2018년 프리다이버들이 바닷속 쓰레기를 보고 시작한 단체예요. 활동 이름 \'봉그깅\'은 \'줍다\'라는 제주어 \'봉그다\'와 플로깅을 합친 말이에요.', activities: ['바닷속 침적 쓰레기 수거', '해안 봉그깅'], join: '바닷속 팀과 해변 팀으로 나뉘어, 해변 팀은 다이빙 자격 없이도 함께할 수 있다고 소개돼 왔어요. 최신 모집은 인스타그램 공지를 확인하세요.', link: LinkInfo(label: '공식 인스타그램', what: '', url: 'https://www.instagram.com/diphda_jeju/')),
  CleanupGroup(name: '세이브제주바다', nameEn: 'Save Jeju Bada', kind: '단체', intro: '제주 곳곳의 해변을 청소하고 바다 이야기를 알리는 환경단체예요.', activities: ['비치클린(해변 정화)', '환경교육', '업사이클링'], join: '비치클린 날짜와 참여 방법은 인스타그램 공지로 확인하세요.', link: LinkInfo(label: '공식 인스타그램', what: '', url: 'https://www.instagram.com/savejejubada/')),
  CleanupGroup(name: '재주도좋아', nameEn: 'Jaejudojoa', kind: '단체', intro: '바닷가에 밀려온 쓰레기를 줍는 비치코밍과, 주운 바다유리 등으로 물건을 만드는 업사이클링을 하는 단체예요. 한림읍에서 \'반짝반짝 지구상회\'라는 공간을 운영해요.', activities: ['비치코밍', '바다유리 업사이클링', '환경예술 교육'], join: '비치코밍 페스티벌 \'바라던 바다\', 워크숍 소식과 공간 여는 날은 인스타그램 공지로 확인하세요.', link: LinkInfo(label: '공식 인스타그램', what: '', url: 'https://www.instagram.com/jaejudojoa/')),
  CleanupGroup(name: '클린올레', nameEn: 'Clean Olle (제주올레)', kind: '캠페인', intro: '사단법인 제주올레의 캠페인으로, 올레길을 걸으며 쓰레기를 줍는 활동이에요. 코스 시작점에서 클린올레 봉투를 받아 주운 쓰레기를 클린하우스에 버리는 방식으로 알려져 있어요.', activities: ['올레길 걷기 + 줍깅', '해안 올레길 정화'], join: '봉투를 받는 곳 · 기념품 등 지금 운영 방식은 제주올레 공식 안내로 확인하세요.', link: LinkInfo(label: '제주올레 누리집', what: '', url: 'https://www.jejuolle.org')),
  CleanupGroup(name: '반려해변', nameEn: 'Adopt-a-Beach', kind: '제도', intro: '기업 · 단체 · 학교가 해변 하나를 맡아 반려동물처럼 꾸준히 돌보는 제도예요. 2020년 제주에서 처음 시범 운영을 시작했어요(해양수산부 · 해양환경공단).', activities: ['해변 입양', '정기 정화 활동'], join: '학교나 동아리, 회사가 해변을 맡고 싶다면 해양환경공단 안내를 확인하세요.', link: LinkInfo(label: '해양환경공단', what: '', url: 'https://www.koem.or.kr')),
];

/// 혼자 찾아보는 방법
const LinkInfo kFindMore = LinkInfo(label: '1365 자원봉사포털', what: '1365 자원봉사포털에서 \'제주 해변 정화\'를 찾아보면 지역의 정화 봉사 모임을 더 찾을 수 있어요.', url: 'https://www.1365.go.kr');

/// 줍깅 연습의 수거함 (나눠 담기 표와 같은 이름)
const List<String> kBins = [
  '플라스틱',
  '캔',
  '유리',
  '스티로폼',
  '어구',
  '일반',
];

/// 해변 쓰레기: 앞 다섯은 두고 간 것, 뒤 다섯은 바다에서 떠밀려 온 것
const List<TrashInfo> kTrashInfo = [
  TrashInfo(kind: '페트병', bin: '플라스틱', drift: false, from: '해변에서 마시고 두고 간 것', tip: '물을 비우고 모래를 털어요.'),
  TrashInfo(kind: '음료 캔', bin: '캔', drift: false, from: '해변에서 마시고 두고 간 것', tip: '찌그러진 캔 테두리에 손을 베지 않게 장갑을 껴요.'),
  TrashInfo(kind: '유리병', bin: '유리', drift: false, from: '해변에서 마시고 두고 간 것', tip: '깨진 병은 맨손으로 잡지 말고 싸서 담아요.'),
  TrashInfo(kind: '담배꽁초', bin: '일반', drift: false, from: '모래에 비벼 끄고 묻은 것', tip: '작아서 놓치기 쉬워요. 집게로 하나씩.'),
  TrashInfo(kind: '비닐봉지', bin: '일반', drift: false, from: '바람에 날려 오거나 두고 간 것', tip: '젖고 모래 묻은 비닐은 재활용이 어려워 일반 쓰레기로.'),
  TrashInfo(kind: '스티로폼 부표', bin: '스티로폼', drift: true, from: '바다 양식장 · 고깃배에서 쓰던 하얀 부표', tip: '부서지면 알갱이가 돼 줍기 어려워요. 통째로 담고, 조각은 체로 걸러요.'),
  TrashInfo(kind: '그물 조각', bin: '어구', drift: true, from: '고깃배가 잃어버렸거나 버린 그물(폐어구)', tip: '모래에 묻혔으면 둘레를 헤쳐 빼요. 너무 크면 관리사무소에 알려요.'),
  TrashInfo(kind: '밧줄', bin: '어구', drift: true, from: '배를 묶거나 양식장에서 쓰던 줄(폐어구)', tip: '끊어 당기면 더 작은 쓰레기가 돼요. 감아서 묶어 담아요.'),
  TrashInfo(kind: '낚싯줄', bin: '어구', drift: true, from: '갯바위 · 방파제 낚시에서 끊어진 줄', tip: '바늘이 달려 있을 수 있어요. 바늘 끝을 감싸서 담아요.'),
  TrashInfo(kind: '외국 글자 페트병', bin: '플라스틱', drift: true, from: '해류를 타고 이웃 나라에서 밀려온 병', tip: '제주 바다가 세계 바다와 이어져 있다는 증거예요. 플라스틱으로 나눠요.'),
];
