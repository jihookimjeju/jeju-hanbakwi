"""챗봇이 기대는 자료. 웹의 lib/spot-links.ts · coast-data.ts · cleanup.ts 와 트윈쉽스 참고자료(R1)에서 옮겼어요.

왜 따로 두나: 챗봇은 이 자료 안에서만 답해야 지어내지 않습니다. 장소 목록 자체는 DB(coast_spots)에서 읽고,
여기에는 장소마다 할 수 있는 것 · 공식 링크 · 줍깅과 버리는 법 · 해녀 · 계절 안내만 둡니다.
운항 시간 · 요금 · 결항 · 개방 여부 · 축제 날짜는 적지 않습니다.
"""

# 트윈쉽스 참고자료의 챗봇 안전 문구 — 시스템 지시 맨 위에 그대로 둡니다
SAFETY_RULES = [
    '운항 시간, 요금, 결항, 개방 여부는 추측해서 답하지 말고 "공식 링크에서 확인하세요"라고 안내한 뒤 링크를 준다.',
    '안전·건강(멀미약 포함)·법규 질문에는 일반 정보만 주고 "현장 안내와 전문가 확인이 우선"이라고 말한다.',
    "제공된 자료에 없는 장소나 사실은 지어내지 말고 \"자료에 없어요\"라고 답한다. "
    "해녀 작업장·마을어장·보호구역은 '보기만 하고 들어가거나 채취하지 않기'를 안내한다.",
]

# 장소 id → 그곳에서 할 수 있는 것 (참고자료 카드 · 우리 화면에 있는 것만)
ACTIVITIES: dict[str, list[str]] = {
    "hamdeok": ["얕은 옥빛 바다 물놀이(개장 기간)", "서우봉 보며 해변 산책", "줍깅", "제주레저힐링축제(예년 늦여름~가을 무렵) 카약 · 패들보드 체험"],
    "gimnyeong": ["요트투어", "도대불(옛 등대) 보기", "해안에서 돌고래 멀리서 바라보기(출현 보장 없음)", "줍깅"],
    "woljeong": ["투명카약 · SUP(구명조끼 필수, 지정 구역)", "카페 거리 산책", "줍깅"],
    "gwangchigi": ["물 빠지면 드러나는 초록 이끼 바위 보기", "성산일출봉 바라보기", "줍깅"],
    "pyoseon": ["넓은 백사장 산책", "줍깅", "하얀모래축제(예년 여름 무렵)"],
    "soesokkak": ["테우 · 조각배(비 · 만조 때 중단)", "민물과 바다가 만나는 계곡 물길 보기"],
    "jungmun": ["서핑(파도 좋은 날, 강습 업체 이용)", "주상절리대 관람(지정 전망대에서만)", "요트투어(너울로 멀미 주의)", "줍깅"],
    "sagye": ["형제섬 일출 · 산방산 바라보기", "용머리해안 관람(파도 · 물때로 통제될 수 있음)", "해안도로 드라이브(갓길 정차 주의)", "줍깅"],
    "sindo": ["해안에서 남방큰돌고래 바라보기(출현 보장 없음, 쫓아가기 · 먹이 주기 금지)", "노을해안로 걷기"],
    "hyeopjae": ["에메랄드빛 바다 물놀이(개장 기간)", "비양도 바라보기 · 한림항 도항선", "줍깅"],
    "geumneung": ["얕고 잔잔한 물놀이(개장 기간)", "비양도 바라보기", "줍깅"],
    "gwakji": ["노천 용천수 목욕탕 보기", "줍깅"],
    "iho": ["말 모양 등대 보기", "이호테우축제(예년 여름 무렵) · 이호 필터 페스티벌(예년 한여름 밤 무렵, 플로깅 포함)", "줍깅"],
    "dodu": ["도두봉 오르기 · 무지개 해안도로", "포구 구경(테트라포드 위 출입 주의)"],
    "samyang": ["검은 모래 해변 걷기", "삼양검은모래축제(예년 여름 무렵)", "줍깅"],
    "seopjikoji": ["바다로 뻗은 언덕 · 등대 산책", "성산일출봉 바라보기"],
}

# 장소 id → 공식 링크 (웹 lib/spot-links.ts 와 같은 주소)
SPOT_LINKS: dict[str, list[dict]] = {
    "gwangchigi": [{"label": "광치기해변 (비짓제주)", "url": "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000018413"}],
    "gimnyeong": [
        {"label": "김녕항 (비짓제주)", "url": "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000021390"},
        {"label": "김녕 요트투어 (운영처)", "url": "http://www.gimnyeongyacht.co.kr/"},
    ],
    "woljeong": [{"label": "월정리 투명카약 · SUP (비짓제주)", "url": "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000018444"}],
    "sagye": [
        {"label": "사계해안도로 (비짓제주)", "url": "https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500275"},
        {"label": "용머리해안 관람 (서귀포시)", "url": "https://eticket.seogwipo.go.kr/contents?bmcode=dragon"},
    ],
    "sindo": [{"label": "신도포구 · 남방큰돌고래 (비짓제주)", "url": "https://m.visitjeju.net/kr/detail/view?contentsid=CNTS_300000000013099"}],
    "soesokkak": [{"label": "쇠소깍 테우 · 조각배 (비짓제주)", "url": "https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500384"}],
    "jungmun": [
        {"label": "주상절리대 관람 (서귀포시)", "url": "https://eticket.seogwipo.go.kr/contents?bmcode=joosang"},
        {"label": "중문 요트투어 (운영처)", "url": "https://www.resom.co.kr/pacific/"},
    ],
    "hyeopjae": [{"label": "비양도 도항선 · 한림항 (비짓제주)", "url": "https://m.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500267"}],
    "geumneung": [{"label": "비양도 도항선 · 한림항 (비짓제주)", "url": "https://m.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500267"}],
    "dodu": [{"label": "도두항 (비짓제주)", "url": "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000022529"}],
    "iho": [{"label": "이호테우해변 말등대 (비짓제주)", "url": "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000019997"}],
}

# 주제 → 공식 링크. 질문이나 답에 낱말이 나오면 붙여 줍니다.
TOPIC_LINKS: list[dict] = [
    {"words": ["배", "운항", "결항", "도항선", "여객선", "요트"], "label": "제주 연안여객선 운항현황 (한국해양교통안전공단)", "url": "https://komsa.or.kr/prog/pssgCurState/kor/sub03_0202/list.do?jbcd=G"},
    {"words": ["날씨", "파도", "풍랑", "바람", "파고"], "label": "기상청 바다날씨", "url": "https://www.weather.go.kr/w/ocean/forecast/sea-forecast.do"},
    {"words": ["물때", "조석", "썰물", "밀물", "만조"], "label": "바다누리 물때 · 조석 예보", "url": "https://www.khoa.go.kr/oceangrid/khoa/intro.do"},
    {"words": ["일출", "일몰", "해돋이", "노을"], "label": "한국천문연구원 일출일몰시각", "url": "https://astro.kasi.re.kr/life/pageView/9"},
    {"words": ["해녀"], "label": "제주해녀박물관", "url": "https://www.jeju.go.kr/haenyeo/index.htm"},
    {"words": ["축제", "개장", "요금", "체험", "몇 월", "몇월", "언제"], "label": "비짓제주 축제 · 행사 목록", "url": "https://www.visitjeju.net/kr/festival/list"},
    {"words": ["돌고래"], "label": "해양생태계법 개정이유 (국가법령정보센터)", "url": "https://law.go.kr/LSW/lsRvsRsnListP.do?lsId=010298&chrClsCd=010102"},
]

CLEANUP = """줍깅(플로깅) · 쓰레기 버리는 법:
- 준비물: 두꺼운 장갑, 집게, 봉투 두 개 이상(재활용 · 일반을 처음부터 나눠 담기), 작은 체, 모자 · 물 · 선크림.
- 모래 해변: 집은 뒤 털어서 모래는 남기기. 모래 · 돌 · 조개껍데기는 가져가지 않기(제주 보존자원). 해초 더미는 그대로, 사구 · 풀은 밟지 않기.
- 위험한 것: 깨진 유리 · 낚싯바늘은 싸서, 주사기 · 가스통 · 기름통은 줍지 말고 관리사무소에 알리기.
- 나누기: 플라스틱 / 캔 · 고철 / 유리 / 스티로폼(모래 털고) / 어구(그물 · 밧줄 · 낚싯줄 따로 묶어서) / 일반(꽁초 · 젖은 비닐).
- 버리는 곳: 해수욕장 수거함이 있으면 거기에 나눠서. 없으면 가져가서 숙소나 동네 분리배출 장소에 버리기. 배출 요일 · 시간은 동네마다 달라 지자체 안내를 확인.
- 줍깅하기 좋은 곳: 모래사장이 넓은 해변(장소 목록에서 '줍깅 좋음')."""

HAENYEO = """해녀:
- 산소통 없이 바다에 들어가 해산물을 캐는 제주 해녀 문화는 2016년 유네스코 인류무형문화유산에 올랐어요.
- 물질 = 해녀가 바다에서 해산물을 따는 일, 숨비소리 = 물 위로 올라와 내쉬는 휘파람 같은 소리, 테왁 = 물 위에서 기대어 쉬는 둥근 뜸, 불턱 = 물질 앞뒤로 불 쬐며 쉬던 돌담 자리.
- 해녀 작업장 · 불턱 · 마을어장은 보기만 하고, 들어가거나 해산물을 따지 않기. 작업 촬영은 동의를 받기.
- 해녀 문화를 알아보려면 구좌의 제주해녀박물관, 가을 무렵 제주해녀축제(예년). 체험 프로그램 일정 · 요금은 공식 링크에서 확인."""

SEASONS = """바다 보기 좋은 때(일반적인 경향이에요. 해마다 달라서 공식 안내를 확인):
- 여름(해수욕장 개장 기간, 보통 한여름 무렵): 물놀이 · 카약 · SUP. 해파리가 보이면 맨손 금지, 물 밖으로 나와 안전요원에게.
- 봄 · 가을: 덥지 않아 줍깅 · 해안 산책 · 사진 찍기 좋아요. 가을 무렵 제주해녀축제(예년).
- 겨울: 바람과 파도가 센 날이 많아 갯바위 · 방파제는 멀리. 해돋이(성산일출축제, 예년 한 해 마지막 날~새해 첫날 무렵), 늦가을 무렵 최남단 방어축제(모슬포).
- 음력 2월 무렵은 바람의 신 영등할망 이야기가 있는 때예요(전승).
- 언제든: 파도 높은 날은 갯바위 · 방파제 멀리, 물때 · 바다 날씨 먼저 확인."""

# 장소 id → 질문 · 답에서 그 장소를 알아볼 낱말 (DB 이름 말고 흔히 부르는 이름)
# '사계'만 두면 '사계절'에도 걸려서 '사계 해안' · '형제섬'처럼 길게 둡니다.
ALIASES: dict[str, list[str]] = {
    "hamdeok": ["함덕", "서우봉"],
    "gimnyeong": ["김녕", "성세기"],
    "woljeong": ["월정"],
    "gwangchigi": ["광치기"],
    "pyoseon": ["표선"],
    "soesokkak": ["쇠소깍"],
    "jungmun": ["중문", "색달", "주상절리"],
    "sagye": ["사계 해안", "사계해안", "사계항", "형제섬", "산방산", "용머리"],
    "sindo": ["신도", "노을해안로"],
    "hyeopjae": ["협재"],
    "geumneung": ["금능"],
    "gwakji": ["곽지"],
    "iho": ["이호", "말등대"],
    "dodu": ["도두"],
    "samyang": ["삼양"],
    "seopjikoji": ["섭지코지", "섭지"],
}

DOLPHIN = "야생 돌고래는 볼 수도, 못 볼 수도 있어요. 배로 가까이 다가가거나 쫓아가는 등 돌고래를 방해하면 과태료(200만 원 이하)를 받을 수 있어요."
