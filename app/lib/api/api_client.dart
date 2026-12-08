// 서버와 통하는 유일한 문: 화면과 컨트롤러는 http 를 직접 부르지 않고 여기 메서드만 씁니다.
// 새 서버 주소를 쓰려면 docs/api.md 를 먼저 고치고 이 파일에 메서드를 하나 더하세요.

import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../chat.dart';
import '../config.dart';
import '../consent.dart';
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

  /// 풍덩이는 Gemini 가 답을 만들어 오래 걸릴 수 있어 더 길게 기다립니다.
  static const chatTimeout = Duration(seconds: 40);

  /// POST /chat → 풍덩이의 답. 로그인했으면 [token], 안 했으면 기기의 익명 id [anonId](X-Anon-Id)로 묻습니다(처음 3번 무료).
  /// [aiKey] 가 있으면 X-Gemini-Key 머리말로만 보냅니다(주소에는 절대 넣지 않음).
  /// 막히면 까닭을 담은 [ChatError] (401 로그인 · 402 무료 소진 · 400 키 오류 · 429 너무 잦음).
  Future<ChatReply> askChat(String message, List<Map<String, String>> history, String? token, {String? aiKey, String? anonId}) async {
    final body = await _chatCall(
      'POST',
      '/chat',
      token: token,
      anonId: anonId,
      aiKey: aiKey,
      json: {'message': message, 'history': history},
      wait: chatTimeout,
    );
    return ChatReply.fromJson(body as Map<String, dynamic>);
  }

  /// GET /chat/usage → 남은 무료 횟수 (로그인했으면 계정, 안 했으면 익명 id · IP 의 것)
  Future<int> getChatUsage(String? token, {String? anonId}) async {
    final body = await _chatCall('GET', '/chat/usage', token: token, anonId: anonId) as Map<String, dynamic>;
    return (body['free_left'] as num).toInt();
  }

  /// POST /chat/key-check → 내 Gemini 키가 쓸 수 있는 키인지 (저장하기 전에 확인)
  Future<bool> checkAiKey(String token, String aiKey) async {
    final body = await _chatCall('POST', '/chat/key-check', token: token, aiKey: aiKey) as Map<String, dynamic>;
    return body['valid'] == true;
  }

  /// GET /consent → 지금 방침 버전에 동의했는지
  Future<ConsentStatus> getConsent(String token) async =>
      ConsentStatus.fromJson(await _chatCall('GET', '/consent', token: token) as Map<String, dynamic>);

  /// POST /consent → 동의를 기록 (필수 항목 둘 모두 체크한 뒤에만 부릅니다)
  Future<ConsentStatus> postConsent(String token, String version) async => ConsentStatus.fromJson(
        await _chatCall('POST', '/consent', token: token, json: {'version': version, 'privacy': true, 'age14': true}) as Map<String, dynamic>,
      );

  /// DELETE /consent → 동의 철회: 동의 기록과 내 풍덩이 사용 기록을 지움
  Future<void> deleteConsent(String token) async {
    await _chatCall('DELETE', '/consent', token: token);
  }

  // ---- 내부 ----

  /// 풍덩이 주소를 부릅니다. 토큰이 있으면 Authorization, 없으면 익명 id 를 보냅니다.
  /// 실패는 모두 [ChatError] 로 바꿉니다(화면이 까닭별로 다르게 보여 주려고).
  Future<Object?> _chatCall(
    String method,
    String path, {
    required String? token,
    String? anonId,
    String? aiKey,
    Map<String, Object?>? json,
    Duration wait = timeout,
  }) async {
    final uri = Uri.parse('$baseUrl$path');
    final headers = {
      if (token != null) 'Authorization': 'Bearer $token' else if (anonId != null) 'X-Anon-Id': anonId,
      if (json != null) 'Content-Type': 'application/json',
      if (aiKey != null && aiKey.isNotEmpty) 'X-Gemini-Key': aiKey,
    };
    final http.Response res;
    try {
      final request = switch (method) {
        'GET' => _client.get(uri, headers: headers),
        'DELETE' => _client.delete(uri, headers: headers),
        _ => _client.post(uri, headers: headers, body: json == null ? null : utf8.encode(jsonEncode(json))),
      };
      res = await request.timeout(wait);
    } on TimeoutException {
      throw const ChatError(ChatErrorCode.server, '서버 응답이 너무 늦어요');
    } catch (_) {
      throw const ChatError(ChatErrorCode.server, '서버가 꺼져 있거나 닿지 않아요');
    }
    Object? decoded;
    try {
      decoded = jsonDecode(utf8.decode(res.bodyBytes));
    } catch (_) {
      decoded = null;
    }
    if (res.statusCode >= 400) throw chatErrorFrom(res.statusCode, decoded);
    if (decoded == null) throw const ChatError(ChatErrorCode.server, '서버 응답을 읽지 못했어요');
    return decoded;
  }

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
