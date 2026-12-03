import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/chat.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';

import '../support.dart';

const _userKey = 'AIzaUserKey_1234567890-abcdefghij';

ChatController make(FakeApi api, FakeAuth auth, [AiKeyStore? keys]) =>
    ChatController(api: api, auth: auth, keys: keys ?? AiKeyStore(MemoryKeyVault()));

void main() {
  test('로그인하면 남은 무료 횟수를 묻고, 로그아웃하면 지운다', () async {
    final api = FakeApi()..usageLeft = 2;
    final auth = FakeAuth();
    final chat = make(api, auth);
    expect(chat.freeLeft, isNull);
    expect(chat.usageText, '');

    auth.setToken('tok');
    await Future<void>.delayed(Duration.zero);
    expect(chat.freeLeft, 2);
    expect(chat.usageText, '무료 2번 남음');

    auth.setToken(null);
    expect(chat.freeLeft, isNull);
    expect(chat.usageText, '');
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

  test('로그인하지 않았거나 빈 글이면 보내지 않는다', () async {
    final api = FakeApi();
    final out = make(api, FakeAuth());
    await out.send('안녕');
    final inn = make(api, FakeAuth(token: 'tok'));
    await inn.send('   ');
    expect(api.asks, 0);
    expect(out.messages, isEmpty);
    out.dispose();
    inn.dispose();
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
