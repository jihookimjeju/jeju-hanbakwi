import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/chat.dart';
import 'package:jeju_hanbakwi/consent.dart';
import 'package:jeju_hanbakwi/privacy.dart';

import 'support.dart';

class _BrokenVault implements KeyVault {
  @override
  Future<String?> read() async => throw Exception('막힘');
  @override
  Future<void> write(String key) async => throw Exception('막힘');
  @override
  Future<void> delete() async => throw Exception('막힘');
}

Future<void> openChatWindow(WidgetTester tester) async {
  await tester.tap(find.text('🐬 풍덩이'));
  await tester.pumpAndSettle();
}

/// 동의 창의 두 체크칸을 모두 체크
Future<void> checkBoth(WidgetTester tester) async {
  await tester.tap(find.byKey(const ValueKey('check-privacy')));
  await tester.tap(find.byKey(const ValueKey('check-age14')));
  await tester.pump();
}

void main() {
  group('순수 함수', () {
    test('필수 둘이 모두 체크돼야 동의할 수 있다', () {
      expect(canAgree(true, true), isTrue);
      expect(canAgree(true, false), isFalse);
      expect(canAgree(false, true), isFalse);
    });

    test('로그인 뒤: 이미 동의 → ready, 로그인 전에 동의해 둠 → record, 아니면 ask', () {
      const yes = ConsentStatus(version: privacyVersion, agreed: true);
      const no = ConsentStatus(version: privacyVersion, agreed: false);
      expect(afterLogin(yes, pending: false), AfterLogin.ready);
      expect(afterLogin(no, pending: true), AfterLogin.record);
      expect(afterLogin(no, pending: false), AfterLogin.ask);
    });

    test('ConsentStatus.fromJson', () {
      final s = ConsentStatus.fromJson({'version': 'v', 'agreed': true, 'agreed_at': 't'});
      expect(s.agreed, isTrue);
      expect(s.agreedAt, 't');
      expect(ConsentStatus.fromJson({}).agreed, isFalse);
    });

    test('동의 대기 기록: 같은 버전만 인정하고, 저장소가 막혀도 죽지 않는다', () async {
      final p = ConsentPending(MemoryKeyVault());
      expect(await p.has(), isFalse);
      await p.save();
      expect(await p.has(), isTrue);
      expect(await p.has('다른 버전'), isFalse);
      await p.clear();
      expect(await p.has(), isFalse);

      final broken = ConsentPending(_BrokenVault());
      await broken.save();
      await broken.clear();
      expect(await broken.has(), isFalse);
    });

    test('방침 버전이 docs/privacy-policy.md 와 같다 (서버 · 웹과 어긋나지 않게)', () {
      final doc = File('../docs/privacy-policy.md').readAsStringSync();
      expect(doc, contains(privacyVersion));
      expect(doc, contains(privacyContactUrl));
    });

    test('서버의 consent_required(403)는 동의 필요 오류가 된다', () {
      final e = chatErrorFrom(403, {
        'detail': {'code': 'consent_required', 'message': '동의가 필요해요'}
      });
      expect(e.code, ChatErrorCode.consentRequired);
      expect(e.message, '동의가 필요해요');
    });
  });

  group('화면 절차', () {
    testWidgets('로그인 전 동의 창: 둘 다 체크해야 동의하고 계속이 눌리고, 동의하면 구글로 보낸다', (tester) async {
      final auth = FakeAuth();
      final pending = ConsentPending(MemoryKeyVault());
      await pumpApp(tester, FakeApi(), auth: auth, consentPending: pending);
      await openChatWindow(tester);

      await tester.tap(find.text('구글로 로그인'));
      await tester.pumpAndSettle();
      expect(find.text('개인정보 수집 · 이용 동의'), findsOneWidget);
      FilledButton agree() => tester.widget<FilledButton>(find.widgetWithText(FilledButton, '동의하고 계속'));
      expect(agree().onPressed, isNull);

      await tester.tap(find.byKey(const ValueKey('check-privacy')));
      await tester.pump();
      expect(agree().onPressed, isNull); // 하나만으로는 안 됨
      await tester.tap(find.byKey(const ValueKey('check-age14')));
      await tester.pump();
      expect(agree().onPressed, isNotNull);

      await tester.tap(find.widgetWithText(FilledButton, '동의하고 계속'));
      await tester.pumpAndSettle();
      expect(auth.signIns, 1);
      expect(find.text('개인정보 수집 · 이용 동의'), findsNothing);
      expect(await pending.has(), isTrue); // 구글에 다녀오는 동안 적어 둠
    });

    testWidgets('로그인 전 동의 창에서 동의하지 않으면 구글로 보내지 않는다', (tester) async {
      final auth = FakeAuth();
      await pumpApp(tester, FakeApi(), auth: auth);
      await openChatWindow(tester);
      await tester.tap(find.text('구글로 로그인'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('동의하지 않음'));
      await tester.pumpAndSettle();
      expect(auth.signIns, 0);
      expect(find.text('개인정보 수집 · 이용 동의'), findsNothing);
    });

    testWidgets('구글에 다녀와 로그인되면, 동의해 둔 사람은 서버에 기록하고 창이 뜨지 않는다', (tester) async {
      final auth = FakeAuth();
      final api = FakeApi()..consentAgreed = false;
      final pending = ConsentPending(MemoryKeyVault());
      await pending.save();
      await pumpApp(tester, api, auth: auth, consentPending: pending);

      auth.setToken('tok');
      await tester.pumpAndSettle();
      expect(api.consentPosts, 1);
      expect(find.text('개인정보 수집 · 이용 동의'), findsNothing);
      expect(await pending.has(), isFalse);
    });

    testWidgets('동의가 없는 로그인(옛 가입자 · 방침 변경)이면 동의 창이 뜨고, 안 하면 로그아웃된다', (tester) async {
      final auth = FakeAuth();
      final api = FakeApi()..consentAgreed = false;
      await pumpApp(tester, api, auth: auth);

      auth.setToken('tok');
      await tester.pumpAndSettle();
      expect(find.text('개인정보 수집 · 이용 동의'), findsOneWidget);

      await tester.tap(find.text('동의 안 함 · 로그아웃'));
      await tester.pumpAndSettle();
      expect(auth.loggedIn, isFalse);
      expect(find.text('개인정보 수집 · 이용 동의'), findsNothing);
    });

    testWidgets('로그인 뒤 동의 창에서 동의하면 서버에 기록하고 닫힌다', (tester) async {
      final auth = FakeAuth();
      final api = FakeApi()..consentAgreed = false;
      await pumpApp(tester, api, auth: auth);
      auth.setToken('tok');
      await tester.pumpAndSettle();

      await checkBoth(tester);
      await tester.tap(find.widgetWithText(FilledButton, '동의하고 계속'));
      await tester.pumpAndSettle();
      expect(api.consentPosts, 1);
      expect(find.text('개인정보 수집 · 이용 동의'), findsNothing);
    });

    testWidgets('이미 동의한 로그인은 창이 뜨지 않는다', (tester) async {
      final auth = FakeAuth(token: 'tok');
      await pumpApp(tester, FakeApi(), auth: auth);
      expect(find.text('개인정보 수집 · 이용 동의'), findsNothing);
    });

    testWidgets('서버에 닿지 못해도 동의 창으로 막지 않는다', (tester) async {
      final auth = FakeAuth(token: 'tok');
      final api = FakeApi()..consentError = const ChatError(ChatErrorCode.server, '서버가 꺼져 있어요');
      await pumpApp(tester, api, auth: auth);
      expect(find.text('개인정보 수집 · 이용 동의'), findsNothing);
    });

    testWidgets('풍덩이가 동의 필요 오류를 받으면 동의하기 단추로 동의 창을 연다', (tester) async {
      final auth = FakeAuth(token: 'tok');
      final api = FakeApi()..chatError = const ChatError(ChatErrorCode.consentRequired, '동의하면 쓸 수 있어요');
      await pumpApp(tester, api, auth: auth);
      await openChatWindow(tester);
      await tester.enterText(find.byType(TextField), '안녕');
      await tester.pump();
      await tester.tap(find.text('보내기'));
      await tester.pumpAndSettle();

      expect(find.text('동의하기'), findsOneWidget);
      expect(find.text('다시 보내기'), findsNothing);
      await tester.tap(find.text('동의하기'));
      await tester.pumpAndSettle();
      expect(find.text('개인정보 수집 · 이용 동의'), findsOneWidget);
    });

    testWidgets('처리방침 화면: 링크로 열리고 항목이 보인다', (tester) async {
      await pumpApp(tester, FakeApi());
      await openChatWindow(tester);
      await tester.tap(find.text('개인정보 처리방침'));
      await tester.pumpAndSettle();
      expect(find.text('버전 $privacyVersion · 시행일 $privacyEffective'), findsOneWidget);
      expect(find.text(policySections.first.title), findsOneWidget);
    });

    testWidgets('동의 철회: 확인하면 서버 기록을 지우고 로그아웃한다', (tester) async {
      final auth = FakeAuth(token: 'tok');
      final api = FakeApi();
      await pumpApp(tester, api, auth: auth);
      await openChatWindow(tester);

      await tester.tap(find.text('동의 철회 · 로그아웃'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('철회하기'));
      await tester.pumpAndSettle();
      expect(api.consentDeletes, 1);
      expect(auth.loggedIn, isFalse);
    });

    testWidgets('동의 철회: 취소하면 아무 일도 없다', (tester) async {
      final auth = FakeAuth(token: 'tok');
      final api = FakeApi();
      await pumpApp(tester, api, auth: auth);
      await openChatWindow(tester);
      await tester.tap(find.text('동의 철회 · 로그아웃'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('취소'));
      await tester.pumpAndSettle();
      expect(api.consentDeletes, 0);
      expect(auth.loggedIn, isTrue);
    });
  });
}
