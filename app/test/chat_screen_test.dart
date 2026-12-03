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

  testWidgets('로그아웃: 인사 · 로그인 단추가 보이고 입력은 막힌다', (tester) async {
    final auth = FakeAuth();
    await pumpApp(tester, FakeApi(), auth: auth);
    await openChatWindow(tester);

    expect(find.text(Chat.greeting), findsOneWidget);
    expect(find.text(Chat.loginNeeded), findsOneWidget);
    expect(find.text('구글로 로그인'), findsOneWidget);
    expect(find.text(chatSuggestions.first), findsNothing); // 추천 질문은 로그인 뒤에
    expect(tester.widget<TextField>(find.byType(TextField)).enabled, isFalse);
    expect(tester.widget<FilledButton>(find.widgetWithText(FilledButton, '보내기')).onPressed, isNull);

    await tester.tap(find.text('구글로 로그인'));
    expect(auth.signIns, 1);
  });

  testWidgets('로그인 설정이 없으면 안내만 보이고 단추는 없다', (tester) async {
    await pumpApp(tester, FakeApi()); // 기본 AuthService.disabled()
    await openChatWindow(tester);
    expect(find.text(Chat.loginNotReady), findsOneWidget);
    expect(find.text('구글로 로그인'), findsNothing);
    expect(tester.widget<TextField>(find.byType(TextField)).enabled, isFalse);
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
