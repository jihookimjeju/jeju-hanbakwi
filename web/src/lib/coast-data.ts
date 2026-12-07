// 해안 화면에서 쓰는 임시 데이터입니다. (학습용 샘플)
// 왜 여기 있나: 이 브랜치에는 아직 서버(api)가 없어서 화면을 먼저 만들기 위해 둡니다.
// 서버를 만들면 이 내용을 api 로 옮기고, 화면은 lib/api.ts 로 불러오도록 바꿉니다. (AGENTS.md 규칙)
// 지키는 것: 운항 시간 · 요금 · 개방 여부 · 축제 날짜는 지어내지 않고 공식 링크로 안내합니다.

export type SpotKind = "해변" | "명소" | "포구";
export type Area = "북쪽" | "동쪽" | "남쪽" | "서쪽";

export interface CoastSpot {
  id: string;
  name: string;
  kind: SpotKind;
  area: Area;
  lon: number; // 지도 모식도에 핀을 찍기 위한 대략적인 위치
  lat: number;
  oneLine: string;
  plogging: boolean; // 모래사장이 넓어 줍깅(플로깅)하며 걷기 좋은 곳
  viewOnly?: string; // 보기만 해야 하는 까닭 (해녀 작업장 · 마을어장 · 보호구역)
  story?: string; // 이 장소와 엮은 제주 이야기(해녀 · 제주어)
  dolphin?: string; // 남방큰돌고래가 자주 보인다고 알려진 곳이면 그 안내
  designated?: boolean; // 제주특별자치도 지정 해수욕장(12곳) — 개장 기간에 안전요원 · 편의시설을 운영
}

// 장소 목록 · 위치의 출처 (지도 아래에 늘 보여 줍니다)
// - 지정 해수욕장 12곳: 해양수산부_해수욕장정보 서비스(공공데이터포털 15058519)와 제주특별자치도 개장 발표(2025년 보도)로 확인
// - 위치(위도 · 경도): OpenStreetMap 기여자 자료(ODbL)에서 확인한 값 (2026-12-07). 몇십 m 차이는 날 수 있어요
export const COAST_SOURCES = [
  { label: "해양수산부 해수욕장정보 (공공데이터포털 15058519)", url: "https://www.data.go.kr/data/15058519/openapi.do" },
  { label: "위치 © OpenStreetMap 기여자 (ODbL)", url: "https://www.openstreetmap.org/copyright" },
];

export const COAST_SPOTS: CoastSpot[] = [
  { id: "hamdeok", name: "함덕해수욕장", kind: "해변", area: "북쪽", lon: 126.669, lat: 33.543, oneLine: "옥빛 얕은 바다와 서우봉이 함께 보이는 해변", plogging: true, designated: true },
  { id: "gimnyeong", name: "김녕 성세기해변", kind: "해변", area: "북쪽", lon: 126.759, lat: 33.557, oneLine: "검은 현무암과 흰 모래가 맞닿은 해변", plogging: true, dolphin: "김녕리 앞바다도 남방큰돌고래가 자주 보여, 신도리 앞바다와 함께 보호구역 지정이 추진된 곳이에요. 멀리서 바라봐요.", designated: true },
  { id: "woljeong", name: "월정리해변", kind: "해변", area: "동쪽", lon: 126.795, lat: 33.556, oneLine: "카페 거리 앞으로 펼쳐진 투명한 바다", plogging: true, designated: true },
  { id: "gwangchigi", name: "광치기해변", kind: "해변", area: "동쪽", lon: 126.931, lat: 33.452, oneLine: "물이 빠지면 초록 이끼 바위가 드러나는 해변", plogging: true },
  { id: "pyoseon", name: "표선해수욕장", kind: "해변", area: "남쪽", lon: 126.836, lat: 33.326, oneLine: "둥글고 넓은 백사장", plogging: true, designated: true },
  { id: "soesokkak", name: "쇠소깍", kind: "명소", area: "남쪽", lon: 126.623, lat: 33.252, oneLine: "민물과 바다가 만나는 깊은 계곡 물길", plogging: false },
  { id: "jungmun", name: "중문색달해변", kind: "해변", area: "남쪽", lon: 126.411, lat: 33.245, oneLine: "파도가 좋아 서핑하는 사람이 많은 해변", plogging: true, designated: true },
  { id: "sagye", name: "사계 해안 (형제섬)", kind: "명소", area: "남쪽", lon: 126.3, lat: 33.222, oneLine: "형제섬 사이로 해가 뜨고 산방산이 보이는 해안", plogging: true, story: "제주어로 바다는 '바당'. 사계 바당에서 형제섬 일출을 기다려 보세요." },
  { id: "sindo", name: "신도포구 · 노을해안로", kind: "포구", area: "서쪽", lon: 126.168, lat: 33.272, oneLine: "대정읍 바닷가를 따라 이어진 길, 육지에서 돌고래를 볼 수 있는 곳으로 알려져 있어요", plogging: false, dolphin: "남방큰돌고래가 자주 나타나는 곳으로 알려져 있어요. 배로 다가가지 말고 해안에서 조용히 바라봐요. 바다가 잔잔한 날 보일 때가 많지만, 야생이라 못 볼 수도 있어요." },
  { id: "hyeopjae", name: "협재해수욕장", kind: "해변", area: "서쪽", lon: 126.24, lat: 33.394, oneLine: "비양도가 마주 보이는 에메랄드빛 해변", plogging: true, designated: true },
  { id: "gwakji", name: "곽지해수욕장", kind: "해변", area: "서쪽", lon: 126.305, lat: 33.451, oneLine: "노천 용천수 목욕탕이 있는 해변", plogging: true, designated: true },
  { id: "iho", name: "이호테우해변", kind: "해변", area: "북쪽", lon: 126.452, lat: 33.498, oneLine: "말 모양 등대 두 개가 서 있는 해변", plogging: true, story: "'테우'는 통나무를 엮어 만든 제주의 옛 뗏목이에요.", designated: true },
  { id: "dodu", name: "도두항", kind: "포구", area: "북쪽", lon: 126.474, lat: 33.507, oneLine: "도두봉 아래 무지개 해안도로 옆 포구", plogging: false },
  { id: "samyang", name: "삼양해수욕장", kind: "해변", area: "북쪽", lon: 126.585, lat: 33.526, oneLine: "검은 모래로 알려진 제주시 동쪽 해변", plogging: true, designated: true },
  { id: "seopjikoji", name: "섭지코지", kind: "명소", area: "동쪽", lon: 126.931, lat: 33.424, oneLine: "바다로 길게 뻗은 언덕과 등대가 있는 곶", plogging: false },
  { id: "geumneung", name: "금능해수욕장", kind: "해변", area: "서쪽", lon: 126.235, lat: 33.39, oneLine: "협재 옆, 얕고 잔잔한 물빛의 해변", plogging: true, designated: true },
  // ↓ 2026-12-07 더함: 남은 지정 해수욕장 2곳 · 알려진 해변 · 주요 포구 (사진이 없어 예시 사진을 씁니다)
  { id: "sinyang", name: "신양섭지해수욕장", kind: "해변", area: "동쪽", lon: 126.9233, lat: 33.4348, oneLine: "섭지코지 옆, 바람이 좋아 윈드서핑으로 알려진 해변", plogging: true, designated: true },
  { id: "hwasun", name: "화순금모래해수욕장", kind: "해변", area: "남쪽", lon: 126.3325, lat: 33.2404, oneLine: "산방산 옆 금빛 모래 해변, 용천수 물놀이장이 있어요", plogging: true, designated: true },
  { id: "sehwa", name: "세화해변", kind: "해변", area: "동쪽", lon: 126.8604, lat: 33.525, oneLine: "해녀박물관이 가까운 구좌읍의 작은 모래 해변", plogging: true },
  { id: "hado", name: "하도해변", kind: "해변", area: "동쪽", lon: 126.8995, lat: 33.5131, oneLine: "철새도래지 옆, 얕고 잔잔한 해변", plogging: true },
  { id: "udo-seobin", name: "우도 서빈백사 (홍조단괴 해빈)", kind: "해변", area: "동쪽", lon: 126.9415, lat: 33.5051, oneLine: "흰 모래처럼 보이는 것이 홍조단괴인 우도의 해변", plogging: false, viewOnly: "천연기념물로 지정된 해빈이에요. 하얀 알갱이(홍조단괴)를 가져가면 안 돼요." },
  { id: "naedo", name: "내도 알작지", kind: "해변", area: "북쪽", lon: 126.4396, lat: 33.4959, oneLine: "둥근 몽돌이 깔린 해안, 파도에 돌 구르는 소리가 나요", plogging: false },
  { id: "nonjimul", name: "논짓물", kind: "해변", area: "남쪽", lon: 126.3895, lat: 33.2373, oneLine: "바닷가에서 솟는 용천수를 막아 만든 물놀이 터", plogging: false },
  { id: "hwangwoochi", name: "황우치해변", kind: "해변", area: "남쪽", lon: 126.3181, lat: 33.2375, oneLine: "산방산 · 용머리해안 옆 모래 해변", plogging: true },
  { id: "hamo", name: "하모해수욕장", kind: "해변", area: "서쪽", lon: 126.2606, lat: 33.2111, oneLine: "모슬포 옆으로 모래밭이 이어진 대정읍 해변", plogging: true },
  { id: "seongsanpo", name: "성산포항", kind: "포구", area: "동쪽", lon: 126.9305, lat: 33.4754, oneLine: "성산일출봉 아래, 우도로 가는 배가 뜨는 항구", plogging: false },
  { id: "jongdal", name: "종달항", kind: "포구", area: "동쪽", lon: 126.9116, lat: 33.497, oneLine: "지미봉이 가까운 구좌읍 종달리의 작은 항구", plogging: false },
  { id: "gimnyeong-port", name: "김녕항", kind: "포구", area: "북쪽", lon: 126.7381, lat: 33.5593, oneLine: "김녕 마을 앞 어항, 성세기해변과 가까워요", plogging: false },
  { id: "jocheon", name: "조천포구", kind: "포구", area: "북쪽", lon: 126.6346, lat: 33.5398, oneLine: "정자 연북정이 서 있는 옛 포구", plogging: false },
  { id: "hwabuk", name: "화북포구", kind: "포구", area: "북쪽", lon: 126.565, lat: 33.5264, oneLine: "옛날 육지와 오가던 제주의 관문 포구, 해신사가 있어요", plogging: false },
  { id: "aewol-port", name: "애월항", kind: "포구", area: "서쪽", lon: 126.3258, lat: 33.4681, oneLine: "애월 해안도로와 이어진 애월읍의 항구", plogging: false },
  { id: "hallim-port", name: "한림항", kind: "포구", area: "서쪽", lon: 126.2564, lat: 33.4125, oneLine: "비양도로 가는 배가 뜨는 한림읍 항구", plogging: false },
  { id: "chagwido-port", name: "차귀도포구 (자구내포구)", kind: "포구", area: "서쪽", lon: 126.1654, lat: 33.3098, oneLine: "차귀도와 수월봉이 가까운 고산리 포구", plogging: false },
  { id: "moseulpo", name: "모슬포항", kind: "포구", area: "서쪽", lon: 126.2503, lat: 33.2164, oneLine: "방어로 알려진 대정읍 항구. 가파도 · 마라도 배는 옆 운진항에서 떠요", plogging: false },
  { id: "hwasun-port", name: "화순항", kind: "포구", area: "남쪽", lon: 126.3347, lat: 33.2354, oneLine: "산방산이 가까운 안덕면의 항구", plogging: false },
  { id: "daepyeong", name: "대평포구", kind: "포구", area: "남쪽", lon: 126.3617, lat: 33.2371, oneLine: "박수기정 절벽 아래 작은 포구", plogging: false },
  { id: "beophwan", name: "법환포구", kind: "포구", area: "남쪽", lon: 126.5161, lat: 33.2372, oneLine: "범섬이 마주 보이는 해녀 마을 포구", plogging: false },
  { id: "seogwipo-port", name: "서귀포항", kind: "포구", area: "남쪽", lon: 126.5639, lat: 33.2398, oneLine: "새섬 · 새연교와 이어진 서귀포 시내 항구", plogging: false },
  { id: "bomok", name: "보목포구", kind: "포구", area: "남쪽", lon: 126.6077, lat: 33.2391, oneLine: "섶섬이 마주 보이는, 자리돔으로 알려진 포구", plogging: false },
  { id: "wimi", name: "위미항", kind: "포구", area: "남쪽", lon: 126.6603, lat: 33.2726, oneLine: "남원읍 위미리의 어항", plogging: false },
];

export interface Festival {
  name: string;
  place: string;
  usually: string; // 예년에 열린 무렵(정확한 날짜 아님)
  what: string;
  inSea?: boolean; // 바다 · 해변에서 직접 즐기는 축제(물놀이 · 레저)
}

// 날짜는 매해 바뀌므로 적지 않습니다. "예년 무렵"만 적고 공식 안내로 확인하게 합니다.
// 바다에서 하는 축제는 2026-12-01 에 언론 보도로 열린 적이 있는 것을 확인한 것만 실었어요.
export const FESTIVALS: Festival[] = [
  { name: "제주레저힐링축제", place: "함덕해수욕장 일대", usually: "늦여름 ~ 가을 무렵", what: "투명 카약 · 패들보드 같은 바다 레저 체험과 쉼(웰니스) 프로그램, 밤 공연", inSea: true },
  { name: "이호 필터 페스티벌", place: "이호테우해수욕장", usually: "한여름 밤 무렵", what: "해변에서 요가 · 훌라 · 플로깅을 함께하는 친환경 야간 해변 축제", inSea: true },
  { name: "삼양검은모래축제", place: "삼양해수욕장", usually: "여름 무렵", what: "검은 모래 해변에서 여는 마을 바다 축제", inSea: true },
  { name: "표선해변 하얀모래축제", place: "표선해수욕장", usually: "여름 무렵", what: "넓은 백사장에서 즐기는 해변 놀이 축제", inSea: true },
  { name: "성산일출축제", place: "성산일출봉 일대", usually: "한 해의 마지막 날 ~ 새해 첫날 무렵", what: "새해 첫 해돋이를 함께 맞는 축제" },
  { name: "보목자리돔축제", place: "서귀포 보목포구", usually: "늦봄 ~ 초여름 무렵", what: "제철 자리돔과 포구 마을 이야기" },
  { name: "이호테우축제", place: "이호테우해변", usually: "여름 무렵", what: "옛 뗏목 '테우'와 바다 놀이" },
  { name: "제주해녀축제", place: "해녀박물관 일대(구좌)", usually: "가을 무렵", what: "해녀 문화와 물질 이야기를 나누는 축제" },
  { name: "최남단 방어축제", place: "모슬포항", usually: "늦가을 무렵", what: "겨울 제철 방어와 항구 체험" },
];

export interface Notice {
  icon: "jellyfish" | "recycle" | "fireworks" | "eye" | "wave" | "toilet";
  title: string;
  titleEn: string; // 해외 여행자를 위한 한 줄 영어
  body: string;
}

export const NOTICES: Notice[] = [
  { icon: "eye", title: "해녀 작업장 · 마을어장 · 보호구역은 보기만", titleEn: "Haenyeo work areas and village fishing grounds: look only", body: "불턱 · 탈의장은 해녀의 일터입니다. 들어가거나 해산물을 따지 말고, 사진은 허락을 받고 찍습니다." },
  { icon: "jellyfish", title: "해파리를 만나면", titleEn: "If you see a jellyfish", body: "맨손으로 만지지 말고 물 밖으로 나와 안전요원에게 알립니다. 쏘였다면 바닷물로 씻고 의료진의 도움을 받으세요. 출현 소식은 공식 안내로 확인합니다." },
  { icon: "recycle", title: "쓰레기는 나눠서 버리기", titleEn: "Sort your trash: plastic · cans · glass · general", body: "플라스틱 · 캔 · 유리 · 일반 쓰레기로 나눕니다. 수거함이 없으면 가져가서 숙소에서 버립니다." },
  { icon: "fireworks", title: "폭죽 · 불꽃놀이는 금지된 곳이 많아요", titleEn: "Fireworks are banned on many beaches", body: "현장 안내판과 안전요원의 안내를 따릅니다. 불씨는 마른 풀숲과 사람에게 위험합니다." },
  { icon: "wave", title: "파도 높은 날은 갯바위 · 방파제 멀리", titleEn: "Stay off rocks and breakwaters in high waves", body: "물때와 바다 날씨를 미리 확인합니다. 물놀이는 정해진 구역과 시간 안에서만 합니다." },
  { icon: "toilet", title: "화장실 · 샤워장", titleEn: "Restrooms and showers", body: "해변 가까이 공중화장실이 있는 곳이 많지만, 샤워장 등은 개장 기간에만 여는 곳도 있습니다. 해안 지도에서 장소를 고르면 근처 화장실(OpenStreetMap 자료)을 볼 수 있어요. 개방 여부는 현장과 공식 자료에서 확인하세요." },
];

export interface OfficialLink {
  label: string;
  what: string;
  url: string;
}

// 트윈쉽스 참고자료(R1) 1절 「공식 링크 — 바뀌는 정보는 여기서만 확인」을 따랐어요
export const OFFICIAL_LINKS: OfficialLink[] = [
  { label: "한국해양교통안전공단 제주 운항현황", what: "오늘 배가 뜨나요? (연안여객선 운항 · 통제)", url: "https://komsa.or.kr/prog/pssgCurState/kor/sub03_0202/list.do?jbcd=G" },
  { label: "기상청 바다날씨", what: "풍랑 · 강풍 특보, 파고", url: "https://www.weather.go.kr/w/ocean/forecast/sea-forecast.do" },
  { label: "비짓제주 (제주관광공사)", what: "축제 · 행사 목록", url: "https://www.visitjeju.net/kr/festival/list" },
  { label: "바다누리 해양정보 서비스", what: "물때 · 조석 예보", url: "https://www.khoa.go.kr/oceangrid/khoa/intro.do" },
  { label: "한국천문연구원 일출일몰시각계산", what: "해 뜨는 · 지는 시각 (날짜 · 주소로 조회)", url: "https://astro.kasi.re.kr/life/pageView/9" },
  { label: "제주어왓 (제주어대사전, 시험 운영 중)", what: "제주어 단어 뜻 찾기", url: "https://www.jeju.go.kr/jejueo/index.htm" },
  { label: "공공데이터포털", what: "전국공중화장실 표준데이터 (위치 · 개방시간)", url: "https://www.data.go.kr/data/15012892/standard.do" },
];

// 이 화면이 담은 제주 이야기: 해녀와 제주어
export const HAENYEO_WORDS = [
  { word: "바당", meaning: "바다" },
  { word: "물질", meaning: "해녀가 바다에 들어가 해산물을 따는 일" },
  { word: "숨비소리", meaning: "물 위로 올라와 참았던 숨을 내쉴 때 나는 휘파람 같은 소리" },
  { word: "테왁", meaning: "물 위에서 몸을 기대어 쉬는 둥근 뜸" },
  { word: "불턱", meaning: "물질 앞뒤로 불을 쬐며 쉬던, 돌담을 두른 자리" },
];
