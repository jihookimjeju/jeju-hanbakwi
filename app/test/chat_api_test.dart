import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/chat.dart';

http.Response jsonRes(Object body, {int status = 200}) =>
    http.Response.bytes(utf8.encode(jsonEncode(body)), status, headers: {'content-type': 'application/json'});

const _userKey = 'AIzaUserKey_1234567890-abcdefghij';

/// 풍덩이 주소 3개: 머리말 · 오류 번역 (가짜 http 클라이언트로)
void main() {
  final okReply = {
    'mode': 'ai',
    'answer': '월정리에서는 카약을 타 보세요',
    'spots': [
      {'id': 'woljeong', 'name': '월정리해변'}
    ],
    'links': [
      {'label': '월정리 카약', 'url': 'https://www.visitjeju.net/x'}
    ],
    'key_source': 'server',
    'free_left': 2,
  };

  test('POST /chat: 로그인 토큰을 보내고, 내 키가 없으면 X-Gemini-Key 는 보내지 않는다', () async {
    late http.Request sent;
    final api = ApiClient(
      baseUrl: 'http://api',
      client: MockClient((req) async {
        sent = req;
        return jsonRes(okReply);
      }),
    );
    final reply = await api.askChat('월정리 뭐 해요?', [
      {'role': 'user', 'text': '안녕'}
    ], 'tok123');
    expect(sent.method, 'POST');
    expect(sent.url.toString(), 'http://api/chat');
    expect(sent.headers['Authorization'], 'Bearer tok123');
    expect(sent.headers.containsKey('X-Gemini-Key'), isFalse);
    expect(jsonDecode(sent.body), {
      'message': '월정리 뭐 해요?',
      'history': [
        {'role': 'user', 'text': '안녕'}
      ],
    });
    expect(reply.answer, contains('카약'));
    expect(reply.spots.single.id, 'woljeong');
    expect(reply.links.single.label, '월정리 카약');
    expect(reply.freeLeft, 2);
    expect(reply.isGuide, isFalse);
  });

  test('로그인 안 했으면 익명 id 를 X-Anon-Id 로 (Authorization 없음)', () async {
    final sent = <http.Request>[];
    final api = ApiClient(
      baseUrl: 'http://api',
      client: MockClient((req) async {
        sent.add(req);
        return req.url.path == '/chat/usage' ? jsonRes({'free_limit': 3, 'free_used': 0, 'free_left': 3}) : jsonRes(okReply);
      }),
    );
    await api.askChat('안녕', const [], null, anonId: 'anon-1234567890abcdef');
    expect(await api.getChatUsage(null, anonId: 'anon-1234567890abcdef'), 3);
    for (final req in sent) {
      expect(req.headers['X-Anon-Id'], 'anon-1234567890abcdef');
      expect(req.headers.containsKey('Authorization'), isFalse);
    }
  });

  test('내 키가 있으면 머리말로만 보낸다 (주소 · 본문에는 없다)', () async {
    late http.Request sent;
    final api = ApiClient(
      baseUrl: 'http://api',
      client: MockClient((req) async {
        sent = req;
        return jsonRes({...okReply, 'key_source': 'user'});
      }),
    );
    await api.askChat('안녕', const [], 'tok', aiKey: _userKey);
    expect(sent.headers['X-Gemini-Key'], _userKey);
    expect(sent.url.toString(), isNot(contains('AIza')));
    expect(sent.body, isNot(contains('AIza')));
  });

  test('402 free_used_up · 400 bad_key · 401 · 429 · 503 을 까닭별로 나눈다', () async {
    Future<ChatError> errorFor(int status, Object body) async {
      final api = ApiClient(baseUrl: 'http://api', client: MockClient((_) async => jsonRes(body, status: status)));
      try {
        await api.askChat('안녕', const [], 'tok');
      } on ChatError catch (e) {
        return e;
      }
      fail('오류가 나야 해요');
    }

    final e402 = await errorFor(402, {
      'detail': {'code': 'free_used_up', 'message': '무료를 다 썼어요'}
    });
    expect(e402.code, ChatErrorCode.freeUsedUp);
    expect(e402.message, '무료를 다 썼어요');
    expect(
        (await errorFor(400, {
          'detail': {'code': 'bad_key', 'message': '키 확인'}
        }))
            .code,
        ChatErrorCode.badKey);
    expect((await errorFor(401, {'detail': 'x'})).code, ChatErrorCode.loginRequired);
    final e429 = await errorFor(429, {'detail': '1분에 5번까지예요'});
    expect(e429.code, ChatErrorCode.tooMany);
    expect(e429.message, '1분에 5번까지예요');
    expect((await errorFor(503, {'detail': 'AI 쉬는 중'})).code, ChatErrorCode.server);
  });

  test('서버가 꺼져 있으면 쉬운 말의 ChatError (앱이 죽지 않게)', () async {
    final api = ApiClient(baseUrl: 'http://api', client: MockClient((_) async => throw http.ClientException('refused')));
    await expectLater(
      api.askChat('안녕', const [], 'tok'),
      throwsA(isA<ChatError>().having((e) => e.code, 'code', ChatErrorCode.server)),
    );
  });

  test('GET /chat/usage: 남은 횟수', () async {
    late http.Request sent;
    final api = ApiClient(
      baseUrl: 'http://api',
      client: MockClient((req) async {
        sent = req;
        return jsonRes({'free_limit': 3, 'free_used': 1, 'free_left': 2});
      }),
    );
    expect(await api.getChatUsage('tok'), 2);
    expect(sent.method, 'GET');
    expect(sent.headers['Authorization'], 'Bearer tok');
  });

  test('POST /chat/key-check: 키는 머리말로, 결과는 valid', () async {
    late http.Request sent;
    final api = ApiClient(
      baseUrl: 'http://api',
      client: MockClient((req) async {
        sent = req;
        return jsonRes({'valid': false});
      }),
    );
    expect(await api.checkAiKey('tok', _userKey), isFalse);
    expect(sent.headers['X-Gemini-Key'], _userKey);
    expect(sent.url.query, isEmpty);
  });
}
