import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/chat.dart';

import 'support.dart';

Future<void> openChatWindow(WidgetTester tester) async {
  await tester.tap(find.text('🐬 ${Chat.name}'));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('모든 탭에 풍덩이 단추가 있다', (tester) async {
    await pumpApp(tester, FakeApi());
    expect(find.text('🐬 ${Chat.name}'), findsOneWidget);
    await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text('바다 지키기')));
    await tester.pumpAndSettle();
    expect(find.text('🐬 ${Chat.name}'), findsOneWidget);
  });

  testWidgets('로그아웃: 처음 3번은 무료 안내 · 남은 횟수 · 추천 질문, 바로 물어볼 수 있다', (tester) async {
    final auth = FakeAuth();
    final api = FakeApi();
    await pumpApp(tester, api, auth: auth);
    await openChatWindow(tester);

    expect(find.text(Chat.greeting), findsOneWidget);
    expect(find.text('🎁 ${Chat.anonFree}'), findsOneWidget);
    expect(find.text('무료 3번 남음'), findsOneWidget);
    expect(find.text(chatSuggestions.first), findsOneWidget);
    expect(tester.widget<TextField>(find.byType(TextField)).enabled, isNot(isFalse));

    await tester.tap(find.text(chatSuggestions.first));
    await tester.pumpAndSettle();
    expect(api.asks, 1);
    expect(api.lastToken, isNull);
    expect(api.lastAnonId, isNotNull);

    // 로그인은 곧 가입이라 동의 창이 먼저 뜨고, 동의해야 구글로 보냅니다
    await tester.tap(find.text('구글로 로그인'));
    await tester.pumpAndSettle();
    expect(auth.signIns, 0);
    expect(find.text('개인정보 수집 · 이용 동의'), findsOneWidget);
  });

  testWidgets('로그아웃 · 무료 소진: 로그인 · 내 키 안내 (설정이 없으면 단추 대신 안내)', (tester) async {
    final api = FakeApi()..chatError = const ChatError(ChatErrorCode.freeUsedUp, '무료를 다 썼어요');
    await pumpApp(tester, api); // 기본 AuthService.disabled()
    await openChatWindow(tester);
    expect(find.text('구글로 로그인'), findsNothing);
    await tester.enterText(find.byType(TextField), '안녕');
    await tester.pump();
    await tester.tap(find.text('보내기'));
    await tester.pumpAndSettle();

    expect(find.text(Chat.usedUpAnon), findsOneWidget);
    expect(find.text(Chat.loginNotReady), findsOneWidget);
    expect(find.text('답을 받지 못했어요: 무료를 다 썼어요'), findsNothing); // 같은 말을 두 번 보여 주지 않음
    expect(find.text('확인 · 저장'), findsOneWidget);
  });

  testWidgets('로그아웃 · 무료 소진 · 로그인 설정 있음: 로그인하고 3번 더', (tester) async {
    final auth = FakeAuth();
    final api = FakeApi()..chatError = const ChatError(ChatErrorCode.freeUsedUp, '무료를 다 썼어요');
    await pumpApp(tester, api, auth: auth);
    await openChatWindow(tester);
    await tester.enterText(find.byType(TextField), '안녕');
    await tester.pump();
    await tester.tap(find.text('보내기'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('구글로 로그인하고 3번 더'));
    await tester.pumpAndSettle();
    expect(auth.signIns, 0);
    expect(find.text('개인정보 수집 · 이용 동의'), findsOneWidget);
  });

  testWidgets('로그인: 추천 질문을 누르면 답이 말풍선으로, 장소 칩은 해안 지도로 이어진다', (tester) async {
    final api = FakeApi()
      ..chatReply = const ChatReply(
        mode: 'guide',
        answer: '함덕을 추천해요',
        spots: [ChatSpot(id: 'hamdeok', name: '함덕해수욕장')],
        links: [ChatLink(label: '비짓제주', url: 'https://www.visitjeju.net')],
        freeLeft: 2,
      );
    await pumpApp(tester, api, auth: FakeAuth(token: 'tok'));
    await openChatWindow(tester);

    expect(find.text('무료 3번 남음'), findsOneWidget);
    await tester.tap(find.text(chatSuggestions.first));
    await tester.pumpAndSettle();

    expect(find.text('함덕을 추천해요'), findsOneWidget);
    expect(find.textContaining('간단 안내'), findsOneWidget); // mode == guide
    expect(find.text('비짓제주 ↗'), findsOneWidget);
    expect(find.text('무료 2번 남음'), findsOneWidget);

    await tester.tap(find.text('📍 함덕해수욕장'));
    await tester.pumpAndSettle();
    expect(find.text('🐬 ${Chat.name}'), findsOneWidget); // 창이 닫히고 탭 화면으로 돌아옴
    expect(find.text(Chat.greeting), findsNothing);
    expect(find.text('지도에서 핀을 누르거나 목록에서 장소를 고르세요.'), findsNothing); // 고른 장소가 열려 있음
  });

  testWidgets('무료를 다 쓰면 오류 상자와 키 칸이 열린다', (tester) async {
    final api = FakeApi()..chatError = const ChatError(ChatErrorCode.freeUsedUp, '무료를 다 썼어요');
    await pumpApp(tester, api, auth: FakeAuth(token: 'tok'));
    await openChatWindow(tester);
    await tester.enterText(find.byType(TextField), '안녕');
    await tester.pump();
    await tester.tap(find.text('보내기'));
    await tester.pumpAndSettle();

    expect(find.text('답을 받지 못했어요: 무료를 다 썼어요'), findsOneWidget);
    expect(find.text('다시 보내기'), findsOneWidget);
    expect(find.text('🔑 내 Gemini 키'), findsOneWidget);
    expect(find.text('확인 · 저장'), findsOneWidget);
  });
}
