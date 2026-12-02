/// 해안 장소의 사진과 출처. 사진 아래에 늘 찍은 사람 · 라이선스 · 원본을 함께 보여 줍니다.
class PlacePhoto {
  const PlacePhoto({required this.url, required this.credit, required this.sourceUrl, required this.example});

  /// 웹(`web/public`)에 있는 사진 경로. 예: `/coast/free/hamdeok.jpg` — 앱은 웹 주소를 앞에 붙여 받아 옵니다.
  final String url;

  /// "찍은 사람 · 라이선스"
  final String credit;
  final String sourceUrl;

  /// true 면 그 장소가 아닌 예시 사진 (화면에 "예시 사진 · ○○ 아님" 이라고 밝힙니다)
  final bool example;
}

/// 해안 장소 하나. 서버 `GET /coast/spots` 의 한 줄(docs/api.md 의 CoastSpot)을 화면에서 쓰기 좋게 바꾼 모양입니다.
/// 웹의 `CoastPlace`(web/src/lib/coast-place.ts)와 같은 이름을 씁니다.
class CoastPlace {
  const CoastPlace({
    required this.id,
    required this.number,
    required this.name,
    required this.kind,
    required this.area,
    required this.lat,
    required this.lon,
    required this.oneLine,
    required this.plogging,
    this.viewOnly,
    this.story,
    this.dolphin,
    this.gugun = '',
    this.beachKind = '',
    this.beachWidth,
    this.beachLength,
    this.photo,
  });

  final String id; // 'hamdeok' 같은 글자
  final int number; // 공공데이터의 번호(num)
  final String name;
  final String kind; // 해변 · 명소 · 포구
  final String area; // 북쪽 · 동쪽 · 남쪽 · 서쪽
  final double lat;
  final double lon;
  final String oneLine;
  final bool plogging; // 모래사장이 넓어 줍깅하며 걷기 좋은 곳
  final String? viewOnly; // 보기만 해야 하는 까닭
  final String? story; // 이 장소와 엮은 제주 이야기
  final String? dolphin; // 남방큰돌고래가 자주 보이는 곳이면 그 안내
  final String gugun; // 제주시 · 서귀포시
  final String beachKind; // 모래 · 암반 등
  final double? beachWidth; // m. 샘플이라 아직 null
  final double? beachLength;
  final PlacePhoto? photo;

  /// 서버 응답(snake_case) → 화면 모양(camelCase). 바꾸는 곳을 여기 한 군데로 모아 테스트합니다.
  factory CoastPlace.fromJson(Map<String, dynamic> j) {
    final imageUrl = j['image_url'] as String?;
    return CoastPlace(
      id: j['id'] as String,
      number: (j['num'] as num?)?.toInt() ?? 0,
      name: j['name'] as String,
      kind: j['kind'] as String,
      area: j['area'] as String,
      lat: (j['lat'] as num).toDouble(),
      lon: (j['lng'] as num).toDouble(), // 서버는 lng, 화면은 웹과 같이 lon
      oneLine: j['one_liner'] as String? ?? '',
      plogging: j['plogging'] as bool? ?? false,
      viewOnly: j['view_only'] as String?,
      story: j['story'] as String?,
      dolphin: j['dolphin'] as String?,
      gugun: j['gugun_nm'] as String? ?? '',
      beachKind: j['beach_knd'] as String? ?? '',
      beachWidth: (j['beach_wid'] as num?)?.toDouble(),
      beachLength: (j['beach_len'] as num?)?.toDouble(),
      photo: imageUrl == null || imageUrl.isEmpty
          ? null
          : PlacePhoto(
              url: imageUrl,
              credit: j['image_credit'] as String? ?? '',
              sourceUrl: j['image_source_url'] as String? ?? '',
              example: j['image_is_example'] as bool? ?? false,
            ),
    );
  }
}
