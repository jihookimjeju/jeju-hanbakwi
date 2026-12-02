import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/models/coast_place.dart';

/// 테스트에서 쓰는 해안 장소 JSON (docs/api.md 의 CoastSpot 모양).
Map<String, dynamic> coastJson({
  String id = 'hamdeok',
  String name = '함덕해수욕장',
  String kind = '해변',
  String area = '북쪽',
  bool plogging = true,
  String? dolphin,
  String? imageUrl = '/coast/free/hamdeok.jpg',
}) =>
    {
      'id': id,
      'num': 1,
      'name': name,
      'kind': kind,
      'area': area,
      'sido_nm': '제주',
      'gugun_nm': '제주시',
      'beach_knd': '모래',
      'beach_wid': null,
      'beach_len': null,
      'lat': 33.543,
      'lng': 126.669,
      'one_liner': '옥빛 얕은 바다와 서우봉이 함께 보이는 해변',
      'plogging': plogging,
      'view_only': null,
      'story': null,
      'dolphin': dolphin,
      'link_addr': 'https://www.visitjeju.net',
      'link_nm': '비짓제주',
      'image_url': imageUrl,
      'image_credit': 'Hong Da Hyeon · CC0',
      'image_source_url': 'https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg',
      'image_is_example': false,
      'source': 'sample',
    };

/// 서버 없이 화면을 시험하기 위한 가짜 ApiClient.
class FakeApi extends ApiClient {
  FakeApi({List<CoastPlace>? places, this.fail = false})
      : places = places ??
            [
              CoastPlace.fromJson(coastJson()),
              CoastPlace.fromJson(coastJson(id: 'sindo', name: '신도포구', kind: '포구', area: '서쪽', plogging: false, dolphin: '돌고래가 자주 보여요')),
            ],
        super(baseUrl: 'http://fake');

  List<CoastPlace> places;
  bool fail; // true 면 서버가 꺼진 것처럼
  int calls = 0;

  @override
  Future<List<CoastPlace>> getCoastSpots({String? area, String? kind, bool? plogging, bool? dolphin}) async {
    calls++;
    if (fail) throw const ApiException('서버가 꺼져 있거나 닿지 않아요');
    return places;
  }
}

/// 앱 전체를 띄웁니다. 휴대폰 크기(좁은 화면 → 하단 탭)로 맞춥니다.
Future<void> pumpApp(WidgetTester tester, FakeApi api) async {
  tester.view.physicalSize = const Size(1080, 2400);
  tester.view.devicePixelRatio = 2.6;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(JejuApp(api: api, webUrl: 'http://web.test'));
  await tester.pumpAndSettle();
}
