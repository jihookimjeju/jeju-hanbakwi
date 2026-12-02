// 바다 이야기 · 바다 지키기 화면에 쓰는 글의 모양. 실제 글은 lib/data/ 에 있습니다.

/// 바깥 공식 안내 링크
class LinkInfo {
  const LinkInfo({required this.label, required this.what, required this.url});
  final String label;
  final String what; // 무엇을 확인하는 곳인지
  final String url;
}

/// 제목 + 설명 한 덩이 (모래 해변 줍는 법, 사고가 잦은 곳 등)
class TitledText {
  const TitledText({required this.title, required this.body});
  final String title;
  final String body;
}

/// 해녀의 바다 낱말
class Word {
  const Word({required this.word, required this.meaning});
  final String word;
  final String meaning;
}

/// 바다에서 지킬 것
class Notice {
  const Notice({required this.icon, required this.title, required this.titleEn, required this.body});
  final String icon; // eye · jellyfish · recycle · fireworks · wave · toilet
  final String title;
  final String titleEn; // 해외 여행자를 위한 영어 한 줄
  final String body;
}

/// 바다 생물 도감 한 칸
class SeaLife {
  const SeaLife({
    required this.id,
    required this.name,
    this.jeju,
    required this.emoji,
    required this.group,
    required this.what,
    required this.tip,
  });
  final String id;
  final String name;
  final String? jeju; // 제주어 이름 (확실한 것만)
  final String emoji;
  final String group;
  final String what;
  final String tip; // 만나면 이렇게
}

/// 해녀가 캐는 바다 것
class Seafood {
  const Seafood({required this.name, required this.jeju, required this.emoji, required this.what});
  final String name;
  final String jeju;
  final String emoji;
  final String what;
}

/// 한치배 밤바다 이야기
class NightStory {
  const NightStory({required this.title, required this.body, required this.note});
  final String title;
  final List<String> body;
  final String note;
}

/// 바다 축제. 날짜는 지어내지 않고 '예년 무렵'만 적습니다.
class Festival {
  const Festival({required this.name, required this.place, required this.usually, required this.what, this.inSea = false});
  final String name;
  final String place;
  final String usually;
  final String what;
  final bool inSea; // 바다 · 해변에서 직접 즐기는 축제
}

/// 줍깅 준비물
class Gear {
  const Gear({required this.icon, required this.name, required this.why});
  final String icon;
  final String name;
  final String why;
}

/// 나눠 담기 표 한 줄
class SortRow {
  const SortRow({required this.bin, required this.items});
  final String bin;
  final String items;
}

/// 함께 줍는 단체 · 캠페인
class CleanupGroup {
  const CleanupGroup({
    required this.name,
    required this.nameEn,
    required this.kind,
    required this.intro,
    required this.activities,
    required this.join,
    required this.link,
  });
  final String name;
  final String nameEn;
  final String kind; // 단체 · 캠페인 · 제도
  final String intro;
  final List<String> activities;
  final String join;
  final LinkInfo link;
}

/// 해변 쓰레기 한 종류와 넣을 수거함
class TrashInfo {
  const TrashInfo({required this.kind, required this.bin, required this.drift, required this.from, required this.tip});
  final String kind;
  final String bin;
  final bool drift; // 바다에서 떠밀려 온 해양쓰레기인가
  final String from; // 어디서 오나
  final String tip; // 주울 때 요령
}

/// 캐릭터(해녀 숨비 · 바다 지킴이 바당이)와 묻고 듣기 한 쌍
class Speech {
  const Speech({required this.q, required this.main, this.sub});
  final String q; // 여행자가 누르는 질문
  final String main; // 캐릭터가 하는 말
  final String? sub; // 덧붙이는 풀이 (해녀의 표준어 풀이)
}

/// 공중화장실 (OpenStreetMap)
class Toilet {
  const Toilet({
    required this.id,
    required this.lat,
    required this.lon,
    required this.name,
    required this.spot,
    required this.meters,
    required this.wheelchair,
  });
  final String id;
  final double lat;
  final double lon;
  final String name;
  final String spot; // 가장 가까운 해안 장소 id
  final int meters; // 그 장소에서 떨어진 거리
  final bool wheelchair;
}
