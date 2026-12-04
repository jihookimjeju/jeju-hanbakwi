import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/chat.dart';

void main() {
  group('cleanMessage', () {
    test('앞뒤 공백을 떼고, 비었거나 500자를 넘으면 null', () {
      expect(cleanMessage('  안녕  '), '안녕');
      expect(cleanMessage('   '), isNull);
      expect(cleanMessage('가' * 500), isNotNull);
      expect(cleanMessage('가' * 501), isNull);
    });
  });

  group('toHistory', () {
    test('최근 10개만, 글만, 빈 말풍선은 뺀다', () {
      final list = [for (var i = 0; i < 15; i++) i.isEven ? ChatMessage.user('질문$i') : ChatMessage.bot('답$i')];
      list.add(const ChatMessage.bot('  '));
      final h = toHistory(list);
      expect(h.length, 10);
      expect(h.first, {'role': 'bot', 'text': '답5'});
      expect(h.last, {'role': 'user', 'text': '질문14'});
    });
    test('글이 2000자를 넘으면 자른다', () {
      expect(toHistory([ChatMessage.bot('가' * 2500)]).single['text']!.length, 2000);
    });
  });

  group('usageLabel', () {
    test('내 키 · 남은 횟수 · 다 씀', () {
      expect(usageLabel(2, true), '내 키로 묻는 중');
      expect(usageLabel(null, false), '');
      expect(usageLabel(2, false), '무료 2번 남음');
      expect(usageLabel(0, false), '무료를 다 썼어요 · 내 키 필요');
      expect(usageLabel(0, false, loggedIn: false), '무료를 다 썼어요 · 로그인 또는 내 키');
    });
  });

  group('chatErrorFrom', () {
    test('상태 번호와 코드에 따라 까닭을 나눈다', () {
      expect(chatErrorFrom(401, null).code, ChatErrorCode.loginRequired);
      expect(
          chatErrorFrom(402, {
            'detail': {'code': 'free_used_up', 'message': 'm'}
          }).message,
          'm');
      expect(
          chatErrorFrom(400, {
            'detail': {'code': 'bad_key'}
          }).code,
          ChatErrorCode.badKey);
      expect(chatErrorFrom(429, {'detail': '천천히'}).message, '천천히');
      expect(chatErrorFrom(500, 'not a map').message, '서버 응답 500');
    });
  });

  test('ChatReply.fromJson: 빠진 칸은 기본값, guide 는 isGuide', () {
    final r = ChatReply.fromJson({'mode': 'guide', 'answer': '안내'});
    expect(r.isGuide, isTrue);
    expect(r.spots, isEmpty);
    expect(r.links, isEmpty);
    expect(r.freeLeft, 0);
  });

  test('추천 질문은 5개', () => expect(chatSuggestions.length, 5));
}
