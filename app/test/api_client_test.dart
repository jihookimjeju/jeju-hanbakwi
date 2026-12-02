import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/models/coast_place.dart';

import 'support.dart';

http.Response jsonResponse(Object body, {int status = 200}) =>
    http.Response.bytes(utf8.encode(jsonEncode(body)), status, headers: {'content-type': 'application/json'});

void main() {
  group('CoastPlace.fromJson', () {
    test('서버 이름(snake_case)을 화면 이름으로 바꾼다', () {
      final p = CoastPlace.fromJson(coastJson(dolphin: '돌고래'));
      expect(p.id, 'hamdeok');
      expect(p.lon, 126.669); // 서버는 lng
      expect(p.oneLine, startsWith('옥빛'));
      expect(p.gugun, '제주시');
      expect(p.beachKind, '모래');
      expect(p.beachWidth, isNull);
      expect(p.dolphin, '돌고래');
      expect(p.photo!.url, '/coast/free/hamdeok.jpg');
      expect(p.photo!.example, isFalse);
    });
    test('사진 주소가 비었으면 photo 는 null', () {
      expect(CoastPlace.fromJson(coastJson(imageUrl: null)).photo, isNull);
      expect(CoastPlace.fromJson(coastJson(imageUrl: '')).photo, isNull);
    });
  });

  group('ApiClient', () {
    test('GET /coast/spots: 고른 조건만 쿼리로 보낸다', () async {
      late Uri called;
      final api = ApiClient(
        baseUrl: 'http://api',
        client: MockClient((req) async {
          called = req.url;
          return jsonResponse({'items': [coastJson()], 'total': 1});
        }),
      );
      final list = await api.getCoastSpots(area: '북쪽', plogging: true);
      expect(called.path, '/coast/spots');
      expect(called.queryParameters, {'area': '북쪽', 'plogging': 'true'});
      expect(list.single.name, '함덕해수욕장');
    });

    test('조건이 없으면 쿼리 없이 부른다', () async {
      late Uri called;
      final api = ApiClient(
        baseUrl: 'http://api',
        client: MockClient((req) async {
          called = req.url;
          return jsonResponse({'items': [], 'total': 0});
        }),
      );
      expect(await api.getCoastSpots(), isEmpty);
      expect(called.toString(), 'http://api/coast/spots');
    });

    test('404 면 서버가 보낸 한국어 문장을 담은 ApiException', () async {
      final api = ApiClient(
        baseUrl: 'http://api',
        client: MockClient((_) async => jsonResponse({'detail': '해안 장소를 찾을 수 없습니다.'}, status: 404)),
      );
      await expectLater(
        api.getCoastSpot('nope'),
        throwsA(isA<ApiException>()
            .having((e) => e.statusCode, 'statusCode', 404)
            .having((e) => e.message, 'message', '해안 장소를 찾을 수 없습니다.')),
      );
    });

    test('서버에 닿지 못하면 쉬운 말의 ApiException (앱이 죽지 않게)', () async {
      final api = ApiClient(baseUrl: 'http://api', client: MockClient((_) async => throw http.ClientException('connection refused')));
      await expectLater(
        api.getCoastSpots(),
        throwsA(isA<ApiException>().having((e) => e.message, 'message', '서버가 꺼져 있거나 닿지 않아요')),
      );
    });
  });
}
