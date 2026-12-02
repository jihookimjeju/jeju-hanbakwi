// 해안 화면의 계산을 모은 순수 함수입니다. 화면 없이 test/coast_test.dart 에서 시험합니다.
// 웹의 web/src/lib/coast.ts · toilets.ts · sea-life.ts 와 같은 규칙을 씁니다.
import 'dart:math' as math;
import 'dart:ui' show Offset;

import 'data/cleanup_data.dart';
import 'data/sample_places.dart';
import 'data/toilets_data.dart';
import 'models/coast_place.dart';
import 'models/content.dart';

// ── 목록 거르기 ───────────────────────────────────────────

/// 해안 지도 위쪽 칩: 전체 · 줍깅(플로깅) · 포구 · 돌고래
enum SpotTab {
  all('전체'),
  plogging('줍깅(플로깅)'),
  port('포구'),
  dolphin('🐬 돌고래 보이는 곳');

  const SpotTab(this.label);
  final String label;
}

/// 섬 한 바퀴 순서(북 → 동 → 남 → 서)
const List<String> kAreaOrder = ['북쪽', '동쪽', '남쪽', '서쪽'];

/// 칩과 지역으로 거릅니다. [area] 가 null 이면 모든 지역.
List<CoastPlace> filterPlaces(List<CoastPlace> places, SpotTab tab, String? area) {
  return places.where((p) {
    if (area != null && p.area != area) return false;
    switch (tab) {
      case SpotTab.plogging:
        return p.plogging;
      case SpotTab.port:
        return p.kind == '포구';
      case SpotTab.dolphin:
        return p.dolphin != null;
      case SpotTab.all:
        return true;
    }
  }).toList();
}

/// 섬 한 바퀴 순서로 묶습니다. 장소가 없는 지역은 뺍니다.
List<({String area, List<CoastPlace> places})> groupByArea(List<CoastPlace> places) {
  return [
    for (final area in kAreaOrder)
      if (places.any((p) => p.area == area)) (area: area, places: places.where((p) => p.area == area).toList()),
  ];
}

CoastPlace? placeById(List<CoastPlace> places, String? id) {
  for (final p in places) {
    if (p.id == id) return p;
  }
  return null;
}

// ── 사진 ─────────────────────────────────────────────────

/// 사진이 없는 장소는 예시 사진으로. 해변은 모래 해변 예시, 명소 · 포구는 바위 해안 예시.
PlacePhoto photoOrExample(CoastPlace place) => place.photo ?? (place.kind == '해변' ? kExampleSand : kExampleRock);

/// 사진 경로(`/coast/x.jpg`)는 웹(`web/public`)에 있으므로 웹 주소를 앞에 붙입니다. 이미 전체 주소면 그대로.
String photoUrl(String webUrl, String path) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return '$webUrl${path.startsWith('/') ? '' : '/'}$path';
}

// ── 지도 모식도 ───────────────────────────────────────────
// 지도 라이브러리 없이 그리려고 경위도를 화면 좌표로 바꿉니다. 제주도가 들어가는 네모 범위입니다.
const double kMapWest = 126.12, kMapEast = 127.0, kMapSouth = 33.17, kMapNorth = 33.6;

/// 경위도 → 가로 [width] · 세로 [height] 그림 위의 자리. 북쪽이 위로 가도록 y 를 뒤집습니다.
Offset project(double lon, double lat, double width, double height) {
  final x = (lon - kMapWest) / (kMapEast - kMapWest) * width;
  final y = (kMapNorth - lat) / (kMapNorth - kMapSouth) * height;
  return Offset(x, y);
}

/// 제주 해안선을 대충 따라 찍은 점들 (정밀 지도가 아닌 모식도) — [경도, 위도]
const List<(double, double)> kJejuOutline = [
  (126.16, 33.3), (126.18, 33.36), (126.24, 33.41), (126.3, 33.45), (126.38, 33.48),
  (126.47, 33.51), (126.56, 33.53), (126.66, 33.545), (126.76, 33.56), (126.86, 33.53),
  (126.93, 33.48), (126.96, 33.45), (126.9, 33.4), (126.85, 33.33), (126.75, 33.3),
  (126.62, 33.25), (126.5, 33.235), (126.4, 33.24), (126.3, 33.215), (126.22, 33.22), (126.17, 33.26),
];

/// 가운데 장소에서 [radius] 미터까지를 [size]×[size] 정사각형에 담을 때 [lat]/[lon] 이 놓일 자리.
/// 좁은 범위라 지구를 평면으로 봅니다(위도 1도 ≈ 111km, 경도 1도 ≈ 111km × cos(위도)).
Offset projectAround(double centerLat, double centerLon, double lat, double lon, double radius, double size) {
  const mPerLat = 111320.0;
  final mPerLon = 111320.0 * math.cos(centerLat * math.pi / 180);
  final dx = (lon - centerLon) * mPerLon;
  final dy = (lat - centerLat) * mPerLat;
  final half = size / 2;
  return Offset(half + dx / radius * half, half - dy / radius * half);
}

// ── 화장실 ───────────────────────────────────────────────

/// 이 장소 근처 화장실을 가까운 순서로
List<Toilet> toiletsNear(String spotId, [List<Toilet> all = kToilets]) {
  return all.where((t) => t.spot == spotId).toList()..sort((a, b) => a.meters.compareTo(b.meters));
}

/// 120 → "120m", 1500 → "1.5km"
String distanceText(int meters) => meters < 1000 ? '${meters}m' : '${(meters / 1000).toStringAsFixed(1)}km';

/// 해변폭 · 길이: 샘플이라 값이 없으면 "공공데이터 연결 후"
String meters(double? v) => v == null ? '공공데이터 연결 후' : '${v.round()}m';

// ── 바다 생물 도감 ────────────────────────────────────────

/// 무리로 거르기. [group] 이 null 이면 전체.
List<SeaLife> lifeByGroup(List<SeaLife> list, String? group) =>
    group == null ? list : list.where((l) => l.group == group).toList();

// ── 줍깅 나누기 연습 ─────────────────────────────────────

TrashInfo trashInfo(String kind) => kTrashInfo.firstWhere((t) => t.kind == kind);

/// 한 판에 낼 쓰레기 [n] 개. 떠밀려 온 해양쓰레기가 절반은 섞이도록 번갈아 뽑습니다. (웹 pickTrashRound 와 같은 규칙)
/// 웹은 3D 새활용 공방 재료로 밧줄 · 페트병을 꼭 넣지만, 앱의 나누기 연습에는 공방이 없어 그 규칙은 뺐습니다.
List<String> pickTrashRound(int n, math.Random rand) {
  final drift = kTrashInfo.where((t) => t.drift).map((t) => t.kind).toList();
  final left = kTrashInfo.where((t) => !t.drift).map((t) => t.kind).toList();
  return [
    for (var i = 0; i < n; i++)
      (i.isEven ? drift : left)[rand.nextInt((i.isEven ? drift : left).length)],
  ];
}

/// 주운 개수와 맞게 나눈 개수로 '착한 걸음' 점수. 맞게 나누면 두 배.
int ploggingScore(int picked, int sortedRight) => picked * 10 + sortedRight * 10;

// ── 물멍 숨쉬기 (숨비소리 호흡) ──────────────────────────
// 4초 들이쉬기 → 4초 멈추기 → 6초 내쉬기(숨비소리처럼 길게) 를 되풀이합니다.
const List<({String label, int seconds})> kBreathSteps = [
  (label: '들이쉬기', seconds: 4),
  (label: '멈추기', seconds: 4),
  (label: '호오이~ 내쉬기', seconds: 6),
];

/// 지난 시간(초)으로 지금 숨쉬기 단계와 남은 초를 구합니다.
({String label, int left}) breathAt(int elapsed) {
  final cycle = kBreathSteps.fold<int>(0, (sum, s) => sum + s.seconds);
  var t = ((elapsed % cycle) + cycle) % cycle;
  for (final step in kBreathSteps) {
    if (t < step.seconds) return (label: step.label, left: step.seconds - t);
    t -= step.seconds;
  }
  return (label: kBreathSteps.first.label, left: kBreathSteps.first.seconds);
}

/// 초 → "3:05"
String clock(int totalSeconds) {
  final s = math.max(0, totalSeconds);
  return '${s ~/ 60}:${(s % 60).toString().padLeft(2, '0')}';
}

// ── 바당마당(웹 3D) 주소 ──────────────────────────────────

/// 3D 는 웹(`/coast/3d`)에서 한 번만 만들고 앱은 웹뷰로 띄웁니다. 웹과 같은 쿼리(`?spot=&mode=&sky=`)를 씁니다.
String seaUrl(String webUrl, {String? spot, String? mode, String? sky}) {
  final query = <String, String>{
    if (spot != null && spot.isNotEmpty) 'spot': spot,
    if (mode != null && mode.isNotEmpty) 'mode': mode,
    if (sky != null && sky.isNotEmpty) 'sky': sky,
  };
  final base = Uri.parse('$webUrl/coast/3d');
  return (query.isEmpty ? base : base.replace(queryParameters: query)).toString();
}
