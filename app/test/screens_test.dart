import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/controllers/plogging_controller.dart';
import 'package:jeju_hanbakwi/widgets/place_details.dart';
import 'package:jeju_hanbakwi/widgets/plogging_game.dart';

import 'support.dart';

/// 하단 탭 하나를 누릅니다 (탭 이름은 화면 제목과 겹칠 수 있어 하단 탭 안에서만 찾습니다)
Future<void> tapTab(WidgetTester tester, String label) async {
  await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text(label)));
  await tester.pumpAndSettle();
}

/// 스크롤해서 [finder] 가 보이게 한 뒤 누릅니다
Future<void> scrollAndTap(WidgetTester tester, Finder finder) async {
  await tester.scrollUntilVisible(finder, 300, scrollable: find.byType(Scrollable).first);
  await tester.tap(finder);
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('홈: 인사 · 학습용 표시 · 입구 카드를 누르면 그 탭으로', (tester) async {
    await pumpApp(tester, FakeApi());
    expect(find.text(Brand.greeting), findsOneWidget);
    expect(find.text('기업 과제 · 학습용'), findsOneWidget);
    await tester.tap(find.text('바다 이야기').first);
    await tester.pumpAndSettle();
    expect(find.text('제주 바다 생물 도감'), findsOneWidget);
  });

  testWidgets('해안 지도: 서버 데이터 표시, 목록에서 고르면 자세한 내용', (tester) async {
    await pumpApp(tester, FakeApi());
    await tapTab(tester, '해안 지도');
    expect(find.text('서버(DB)에서 불러온 데이터예요.'), findsOneWidget);
    expect(find.text('지도에서 핀을 누르거나 목록에서 장소를 고르세요.'), findsOneWidget);

    await scrollAndTap(tester, find.text('신도포구'));
    await tester.scrollUntilVisible(find.byType(PlaceDetails), -300, scrollable: find.byType(Scrollable).first);
    expect(find.byType(PlaceDetails), findsOneWidget);
    expect(find.text('3D 로 미리 보기'), findsOneWidget);
    expect(find.textContaining('돌고래가 자주 보여요'), findsOneWidget);
  });

  testWidgets('해안 지도: 칩으로 거르기 — 조건에 맞는 곳이 없으면 안내', (tester) async {
    await pumpApp(tester, FakeApi());
    await tapTab(tester, '해안 지도');
    await tester.tap(find.text('🐬 돌고래 보이는 곳'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('남쪽'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.textContaining('이 조건에 맞는 장소가 없어요'), 300, scrollable: find.byType(Scrollable).first);
    expect(find.textContaining('이 조건에 맞는 장소가 없어요'), findsOneWidget);
  });

  testWidgets('서버가 꺼져 있어도 샘플로 화면이 뜨고 다시 시도할 수 있다', (tester) async {
    final api = FakeApi(fail: true);
    await pumpApp(tester, api);
    await tapTab(tester, '해안 지도');
    expect(find.textContaining('샘플을 보여 줘요'), findsOneWidget);
    expect(find.textContaining('서버가 꺼져 있거나 닿지 않아요'), findsOneWidget);

    api.fail = false;
    await tester.tap(find.text('다시 시도'));
    await tester.pumpAndSettle();
    expect(find.text('서버(DB)에서 불러온 데이터예요.'), findsOneWidget);
  });

  testWidgets('바당마당: 장소 · 동작 고르기와 캐릭터 이야기', (tester) async {
    await pumpApp(tester, FakeApi());
    await tapTab(tester, '바당마당');
    expect(find.text('함덕해수욕장에서 3D 로 풍덩'), findsOneWidget);
    await tester.tap(find.text('🏄 서핑'));
    await tester.pumpAndSettle();
    expect(find.textContaining("'일어서기'"), findsOneWidget);

    await scrollAndTap(tester, find.text('숨비소리가 뭐예요?'));
    expect(find.textContaining('호오이~'), findsWidgets);
  });

  testWidgets('줍깅 나누기 연습: 맞게 고르면 ⭕, 다음을 누르면 다음 쓰레기', (tester) async {
    final c = PloggingController(random: math.Random(3), roundSize: 2);
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: SingleChildScrollView(child: PloggingGame(controller: c)))));
    final first = c.current!;
    await tester.tap(find.widgetWithText(ChoiceChip, first.bin));
    await tester.pump();
    expect(find.textContaining('⭕ 맞아요!'), findsOneWidget);
    await tester.tap(find.text('다음'));
    await tester.pump();
    expect(find.text('2 / 2'), findsOneWidget);
    c.dispose();
  });

  testWidgets('바다 이야기: 바로가기 칩을 누르면 그 구역으로 내려간다', (tester) async {
    await pumpApp(tester, FakeApi());
    await tapTab(tester, '바다 이야기');
    expect(find.text('제주레저힐링축제').hitTestable(), findsNothing);
    // 칩 줄이 가로로 밀리므로 '바다 축제' 칩이 보일 때까지 옆으로 민 뒤 누릅니다
    await tester.drag(find.text('바다 생물'), const Offset(-300, 0));
    await tester.pumpAndSettle();
    await tester.tap(find.text('바다 축제'));
    await tester.pumpAndSettle();
    expect(find.text('제주레저힐링축제').hitTestable(), findsOneWidget);
  });

  testWidgets('바다 지키기: 안전 · 매너 ↔ 줍깅 방법', (tester) async {
    await pumpApp(tester, FakeApi());
    await tapTab(tester, '바다 지키기');
    expect(find.text('바다에서 지킬 것'), findsOneWidget);
    await tester.tap(find.text('줍깅 방법'));
    await tester.pumpAndSettle();
    expect(find.text('해안쓰레기, 이렇게 주워요'), findsOneWidget);
  });
}
