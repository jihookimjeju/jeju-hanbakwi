import 'dart:math' as math;

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/coast.dart';
import 'package:jeju_hanbakwi/data/cleanup_data.dart';
import 'package:jeju_hanbakwi/data/sample_places.dart';
import 'package:jeju_hanbakwi/data/story_data.dart';
import 'package:jeju_hanbakwi/data/toilets_data.dart';
import 'package:jeju_hanbakwi/models/coast_place.dart';

/// 해안 화면의 계산 (웹 web/src/lib/coast.test.ts 와 같은 규칙인지)
void main() {
  group('목록 거르기', () {
    test('전체는 모두, 줍깅은 줍깅 가능한 곳만', () {
      expect(filterPlaces(kSamplePlaces, SpotTab.all, null).length, kSamplePlaces.length);
      final plog = filterPlaces(kSamplePlaces, SpotTab.plogging, null);
      expect(plog, isNotEmpty);
      expect(plog.every((p) => p.plogging), isTrue);
    });
    test('포구 · 돌고래 칩', () {
      expect(filterPlaces(kSamplePlaces, SpotTab.port, null).every((p) => p.kind == '포구'), isTrue);
      final dolphins = filterPlaces(kSamplePlaces, SpotTab.dolphin, null).map((p) => p.id);
      expect(dolphins, containsAll(['sindo', 'gimnyeong']));
    });
    test('지역과 칩을 함께', () {
      final list = filterPlaces(kSamplePlaces, SpotTab.dolphin, '서쪽');
      expect(list.map((p) => p.id), ['sindo']);
    });
    test('섬 한 바퀴 순서(북 → 동 → 남 → 서)로 묶고, 빈 지역은 뺀다', () {
      final groups = groupByArea(kSamplePlaces);
      expect(groups.map((g) => g.area), kAreaOrder);
      expect(groupByArea(filterPlaces(kSamplePlaces, SpotTab.all, '남쪽')).map((g) => g.area), ['남쪽']);
    });
    test('placeById: 없으면 null', () {
      expect(placeById(kSamplePlaces, 'hamdeok')?.name, '함덕해수욕장');
      expect(placeById(kSamplePlaces, 'nope'), isNull);
      expect(placeById(kSamplePlaces, null), isNull);
    });
  });

  group('지도 모식도', () {
    test('북서쪽 모서리는 (0, 0), 남동쪽 모서리는 (가로, 세로)', () {
      expect(project(kMapWest, kMapNorth, 800, 400), const Offset(0, 0));
      final se = project(kMapEast, kMapSouth, 800, 400);
      expect(se.dx, closeTo(800, 0.001));
      expect(se.dy, closeTo(400, 0.001));
    });
    test('가운데 장소는 근처 지도 한가운데, 북쪽에 있는 점은 위로', () {
      expect(projectAround(33.5, 126.5, 33.5, 126.5, 1000, 200), const Offset(100, 100));
      expect(projectAround(33.5, 126.5, 33.504, 126.5, 1000, 200).dy, lessThan(100));
    });
  });

  group('화장실', () {
    test('장소 근처 것만 가까운 순서로', () {
      final near = toiletsNear('dodu');
      expect(near, isNotEmpty);
      expect(near.every((t) => t.spot == 'dodu'), isTrue);
      for (var i = 1; i < near.length; i++) {
        expect(near[i].meters, greaterThanOrEqualTo(near[i - 1].meters));
      }
    });
    test('거리 글자', () {
      expect(distanceText(120), '120m');
      expect(distanceText(1500), '1.5km');
      expect(meters(null), '공공데이터 연결 후');
      expect(meters(35.4), '35m');
    });
  });

  group('사진 · 주소', () {
    test('사진 경로 앞에 웹 주소를 붙이고, 전체 주소는 그대로', () {
      expect(photoUrl('http://localhost:3000', '/coast/iho.jpg'), 'http://localhost:3000/coast/iho.jpg');
      expect(photoUrl('http://x', 'https://a.b/c.jpg'), 'https://a.b/c.jpg');
    });
    test('사진이 없으면 해변은 모래 예시, 포구는 바위 예시', () {
      const beach = CoastPlace(id: 'a', number: 1, name: 'a', kind: '해변', area: '북쪽', lat: 0, lon: 0, oneLine: '', plogging: true);
      const port = CoastPlace(id: 'b', number: 2, name: 'b', kind: '포구', area: '북쪽', lat: 0, lon: 0, oneLine: '', plogging: false);
      expect(photoOrExample(beach), kExampleSand);
      expect(photoOrExample(port), kExampleRock);
      expect(photoOrExample(port).example, isTrue);
    });
    test('바당마당 3D 주소는 웹과 같은 쿼리', () {
      expect(seaUrl('http://w'), 'http://w/coast/3d');
      final url = Uri.parse(seaUrl('http://w', spot: 'sagye', mode: '줍깅', sky: 'night'));
      expect(url.path, '/coast/3d');
      expect(url.queryParameters, {'spot': 'sagye', 'mode': '줍깅', 'sky': 'night'});
    });
  });

  group('줍깅 · 물멍', () {
    test('한 판의 쓰레기: 짝수 번째는 바다에서 떠밀려 온 것', () {
      final round = pickTrashRound(6, math.Random(1));
      expect(round.length, 6);
      for (var i = 0; i < round.length; i++) {
        expect(trashInfo(round[i]).drift, i.isEven);
      }
    });
    test('점수: 주운 것 10점, 맞게 나누면 10점 더', () {
      expect(ploggingScore(3, 2), 50);
    });
    test('숨쉬기 단계: 4초 들이쉬기 → 4초 멈추기 → 6초 내쉬기를 되풀이', () {
      expect(breathAt(0), (label: '들이쉬기', left: 4));
      expect(breathAt(5).label, '멈추기');
      expect(breathAt(9), (label: '호오이~ 내쉬기', left: 5));
      expect(breathAt(14).label, '들이쉬기');
    });
    test('시계 글자', () {
      expect(clock(185), '3:05');
      expect(clock(-3), '0:00');
    });
  });

  group('웹에서 옮긴 데이터', () {
    test('장소 id 는 겹치지 않고 모두 사진이 있다', () {
      final ids = kSamplePlaces.map((p) => p.id).toSet();
      expect(ids.length, kSamplePlaces.length);
      expect(kSamplePlaces.every((p) => p.photo != null && p.photo!.credit.isNotEmpty), isTrue);
    });
    test('화장실은 모두 있는 장소에 딸려 있다', () {
      final ids = kSamplePlaces.map((p) => p.id).toSet();
      expect(kToilets.every((t) => ids.contains(t.spot)), isTrue);
    });
    test('쓰레기의 수거함은 모두 수거함 목록에 있다', () {
      expect(kTrashInfo.every((t) => kBins.contains(t.bin)), isTrue);
    });
    test('생물 도감 무리 거르기', () {
      expect(lifeByGroup(kSeaLife, null).length, kSeaLife.length);
      expect(lifeByGroup(kSeaLife, '물고기').every((l) => l.group == '물고기'), isTrue);
      expect(kSeaLife.every((l) => kLifeGroups.contains(l.group)), isTrue);
    });
  });
}
