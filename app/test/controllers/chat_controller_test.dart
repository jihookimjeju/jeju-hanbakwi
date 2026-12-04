import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/anon_id_store.dart';
import 'package:jeju_hanbakwi/chat.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';

import '../support.dart';

const _userKey = 'AIzaUserKey_1234567890-abcdefghij';

const _anonId = 'anon-1234567890abcdef';

ChatController make(FakeApi api, FakeAuth auth, [AiKeyStore? keys]) => ChatController(
    api: api, auth: auth, keys: keys ?? AiKeyStore(MemoryKeyVault()), anon: AnonIdStore(MemoryKeyVault(), makeId: () => _anonId));

void main() {
  test('로그인 · 로그아웃하면 남은 무료 횟수의 주인이 바뀌어 다시 묻는다', () async {
    final api = FakeApi()..usageLeft = 2;
    final auth = FakeAuth();
    final chat = make(api, auth);
    expect(chat.freeLeft, isNull); // 로그인 안 했으면 창을 열 때 묻습니다
    expect(chat.usageText, '');

    chat.opened();
    await Future<void>.delayed(Duration.zero);
    expect(chat.usageText, '무료 2번 남음');

    api.usageLeft = 3;
    auth.setToken('tok');
    expect(chat.freeLeft, isNull); // 익명의 횟수를 계정의 것으로 보여 주지 않게 먼저 지움
    await Future<void>.delayed(Duration.zero);
    expect(chat.freeLeft, 3);

    api.usageLeft = 0;
    auth.setToken(null);
    expect(chat.freeLeft, isNull);
    await Future<void>.delayed(Duration.zero);
    expect(chat.usageText, '무료를 다 썼어요 · 로그인 또는 내 키');
    chat.dispose();
  });

  test('보내기: 토큰과 앞선 대화를 보내고, 답과 남은 횟수를 받는다', () async {
    final api = FakeApi()
      ..chatReply = const ChatReply(mode: 'ai', answer: '첫 답', spots: [ChatSpot(id: 'woljeong', name: '월정리해변')], freeLeft: 1);
    final chat = make(api, FakeAuth(token: 'tok'));
    await chat.send('  안녕  ');
    expect(api.lastToken, 'tok');
    expect(api.lastKey, isNull);
    expect(api.lastHistory, isEmpty);
    expect(chat.messages.map((m) => m.text), ['안녕', '첫 답']);
    expect(chat.messages.last.reply!.spots.single.name, '월정리해변');
    expect(chat.freeLeft, 1);
    expect(chat.loading, isFalse);

    await chat.send('또');
    expect(api.lastHistory, [
      {'role': 'user', 'text': '안녕'},
      {'role': 'bot', 'text': '첫 답'},
    ]);
    chat.dispose();
  });

  test('빈 글이면 보내지 않는다', () async {
    final api = FakeApi();
    final inn = make(api, FakeAuth(token: 'tok'));
    await inn.send('   ');
    expect(api.asks, 0);
    inn.dispose();
  });

  test('로그인 안 해도 보낸다: 토큰 대신 익명 id', () async {
    final api = FakeApi();
    final chat = make(api, FakeAuth());
    await chat.send('안녕');
    expect(api.lastToken, isNull);
    expect(api.lastAnonId, _anonId);
    expect(chat.messages.length, 2);
    chat.dispose();
  });

  test('로그인했으면 익명 id 는 보내지 않는다', () async {
    final api = FakeApi();
    final chat = make(api, FakeAuth(token: 'tok'));
    await chat.send('안녕');
    expect(api.lastAnonId, isNull);
    chat.dispose();
  });

  test('로그인 안 하고 무료를 다 쓰면 usedUpAnon · 키 칸', () async {
    final api = FakeApi()..chatError = const ChatError(ChatErrorCode.freeUsedUp, '다 씀');
    final chat = make(api, FakeAuth());
    await chat.send('안녕');
    expect(chat.usedUpAnon, isTrue);
    expect(chat.keyPanelVisible && chat.keyByError, isTrue);
    expect(chat.usageText, contains('로그인'));
    chat.dispose();
  });

  test('로그인 안 했으면 키는 서버 확인 없이 모양만 보고 저장', () async {
    final api = FakeApi()..keyValid = false; // 불렸다면 저장되지 않았을 것
    final keys = AiKeyStore(MemoryKeyVault());
    final chat = make(api, FakeAuth(), keys);
    expect(await chat.saveKey(_userKey), isTrue);
    expect(keys.key, _userKey);
    chat.dispose();
  });

  test('내 키가 있으면 함께 보낸다', () async {
    final api = FakeApi();
    final keys = AiKeyStore(MemoryKeyVault());
    await keys.save(_userKey);
    final chat = make(api, FakeAuth(token: 'tok'), keys);
    await chat.send('안녕');
    expect(api.lastKey, _userKey);
    expect(chat.usageText, '내 키로 묻는 중');
    chat.dispose();
  });

  test('402 무료 소진: 질문을 되살릴 수 있게 빼 두고, 키 칸을 연다', () async {
    final api = FakeApi()..chatError = const ChatError(ChatErrorCode.freeUsedUp, '무료를 다 썼어요');
    final chat = make(api, FakeAuth(token: 'tok'));
    await chat.send('안녕');
    expect(chat.error, '무료를 다 썼어요');
    expect(chat.errorCode, ChatErrorCode.freeUsedUp);
    expect(chat.freeLeft, 0);
    expect(chat.keyOpen, isTrue);
    expect(chat.keyPanelVisible, isTrue);
    expect(chat.messages, isEmpty);
    expect(chat.canRetry, isTrue);

    // 다시 보내기: 이번에는 성공
    api.chatError = null;
    chat.retry();
    await Future<void>.delayed(Duration.zero);
    expect(chat.error, isNull);
    expect(chat.messages.map((m) => m.text), ['안녕', '월정리에서는 카약을 타 보세요']);
    expect(chat.canRetry, isFalse);
    chat.dispose();
  });

  test('bad_key 도 키 칸을 열고, 서버 오류는 열지 않는다', () async {
    final api = FakeApi()..chatError = const ChatError(ChatErrorCode.badKey, '키 확인');
    final chat = make(api, FakeAuth(token: 'tok'));
    await chat.send('안녕');
    expect(chat.keyOpen, isTrue);

    final api2 = FakeApi()..chatError = const ChatError(ChatErrorCode.server, '서버 꺼짐');
    final chat2 = make(api2, FakeAuth(token: 'tok'));
    await chat2.send('안녕');
    expect(chat2.keyOpen, isFalse);
    expect(chat2.errorCode, ChatErrorCode.server);
    chat.dispose();
    chat2.dispose();
  });

  test('saveKey: 서버 확인이 통과하면 저장하고, 틀린 키는 저장하지 않는다', () async {
    final api = FakeApi();
    final keys = AiKeyStore(MemoryKeyVault());
    final chat = make(api, FakeAuth(token: 'tok'), keys);

    expect(await chat.saveKey('짧음'), isFalse); // 모양부터 틀림
    expect(chat.keyMessage, isNotNull);
    expect(keys.hasKey, isFalse);

    api.keyValid = false;
    expect(await chat.saveKey(_userKey), isFalse);
    expect(keys.hasKey, isFalse);
    expect(chat.keyMessage, contains('Gemini'));
    expect(chat.checking, isFalse);

    api.keyValid = true;
    expect(await chat.saveKey(' $_userKey '), isTrue);
    expect(keys.key, _userKey);
    expect(chat.keyMessage, isNull);

    await chat.removeKey();
    expect(keys.hasKey, isFalse);
    chat.dispose();
  });
}
