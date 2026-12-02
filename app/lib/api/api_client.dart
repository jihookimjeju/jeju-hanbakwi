// 서버와 통하는 유일한 문: 화면과 컨트롤러는 http 를 직접 부르지 않고 여기 메서드만 씁니다.
// 새 서버 주소를 쓰려면 docs/api.md 를 먼저 고치고 이 파일에 메서드를 하나 더하세요.

import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config.dart';
import '../models/coast_place.dart';

/// 서버가 돌려준 오류(또는 서버에 닿지 못한 상황)를 한국어 메시지로 담습니다.
class ApiException implements Exception {
  final String message;
  final int? statusCode; // 서버에 닿지 못했으면 null

  const ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

/// 서버(FastAPI)와 통하는 **유일한 문**. my-jeju 서버의 주소(docs/api.md)를 메서드로 만들었습니다.
/// [client] 를 밖에서 넣을 수 있게 해 두면 테스트에서 가짜 서버를 꽂을 수 있습니다.
class ApiClient {
  final http.Client _client;
  final String baseUrl;

  /// 서버가 응답하지 않을 때 오래 기다리지 않도록 몇 초 뒤 그만둡니다. (웹 lib/api.ts 와 같은 5초)
  static const timeout = Duration(seconds: 5);

  ApiClient({http.Client? client, String? baseUrl})
      : _client = client ?? http.Client(),
        baseUrl = baseUrl ?? Config.apiUrl;

  /// GET /coast/spots → 해안 장소 목록 (섬 한 바퀴 순서). 조건은 모두 선택이고, 비어 있으면 보내지 않습니다.
  Future<List<CoastPlace>> getCoastSpots({String? area, String? kind, bool? plogging, bool? dolphin}) async {
    final query = <String, String>{
      if (area != null && area.isNotEmpty) 'area': area,
      if (kind != null && kind.isNotEmpty) 'kind': kind,
      if (plogging != null) 'plogging': '$plogging',
      if (dolphin != null) 'dolphin': '$dolphin',
    };
    final body = await _get('/coast/spots', query: query) as Map<String, dynamic>;
    return [for (final j in body['items'] as List) CoastPlace.fromJson(j as Map<String, dynamic>)];
  }

  /// GET /coast/spots/{id} → 해안 장소 한 곳. 없으면 404 를 담은 [ApiException].
  Future<CoastPlace> getCoastSpot(String id) async =>
      CoastPlace.fromJson(await _get('/coast/spots/${Uri.encodeComponent(id)}') as Map<String, dynamic>);

  // ---- 내부 ----

  Future<Object?> _get(String path, {Map<String, String>? query}) async {
    final uri = Uri.parse('$baseUrl$path').replace(queryParameters: query == null || query.isEmpty ? null : query);
    final http.Response res;
    try {
      res = await _client.get(uri).timeout(timeout);
    } on TimeoutException {
      throw const ApiException('서버 응답이 너무 늦어요');
    } catch (_) {
      // 서버가 꺼져 있거나 주소가 틀린 경우 (앱이 죽지 않게 오류 화면으로 넘깁니다)
      throw const ApiException('서버가 꺼져 있거나 닿지 않아요');
    }
    final text = utf8.decode(res.bodyBytes); // 한글이 깨지지 않게 바이트에서 직접 읽습니다
    if (res.statusCode >= 400) throw ApiException(_detail(text) ?? '서버 응답 ${res.statusCode}', statusCode: res.statusCode);
    return jsonDecode(text);
  }

  /// FastAPI 오류 본문 `{"detail": "..."}` 에서 한국어 문장을 꺼냅니다.
  String? _detail(String text) {
    try {
      final detail = (jsonDecode(text) as Map<String, dynamic>)['detail'];
      return detail is String ? detail : null;
    } catch (_) {
      return null;
    }
  }
}
