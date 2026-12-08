import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/chat.dart';
import 'package:jeju_hanbakwi/consent.dart';
import 'package:jeju_hanbakwi/privacy.dart';
import 'package:jeju_hanbakwi/models/coast_place.dart';

/// 테스트에서 쓰는 해안 장소 JSON (docs/api.md 의 CoastSpot 모양).
Map<String, dynamic> coastJson({
  String id = 'hamdeok',
  String name = '함덕해수욕장',
  String kind = '해변',
  String area = '북쪽',
  bool plogging = true,
  String? dolphin,
  String? imageUrl = '/coast/free/hamdeok.jpg',
}) =>
    {
      'id': id,
      'num': 1,
      'name': name,
      'kind': kind,
      'area': area,
      'sido_nm': '제주',
      'gugun_nm': '제주시',
      'beach_knd': '모래',
      'beach_wid': null,
      'beach_len': null,
      'lat': 33.543,
      'lng': 126.669,
      'one_liner': '옥빛 얕은 바다와 서우봉이 함께 보이는 해변',
      'plogging': plogging,
      'view_only': null,
      'story': null,
      'dolphin': dolphin,
      'link_addr': 'https://www.visitjeju.net',
      'link_nm': '비짓제주',
      'image_url': imageUrl,
      'image_credit': 'Hong Da Hyeon · CC0',
      'image_source_url': 'https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg',
      'image_is_example': false,
      'source': 'sample',
    };

/// 서버 없이 화면을 시험하기 위한 가짜 ApiClient.
class FakeApi extends ApiClient {
  FakeApi({List<CoastPlace>? places, this.fail = false})
      : places = places ??
            [
              CoastPlace.fromJson(coastJson()),
              CoastPlace.fromJson(coastJson(id: 'sindo', name: '신도포구', kind: '포구', area: '서쪽', plogging: false, dolphin: '돌고래가 자주 보여요')),
            ],
        super(baseUrl: 'http://fake');

  List<CoastPlace> places;
  bool fail; // true 면 서버가 꺼진 것처럼
  int calls = 0;

  // 풍덩이: 시험이 정해 두는 답 · 오류와, 앱이 보낸 값을 기록하는 칸
  ChatReply chatReply = const ChatReply(mode: 'ai', answer: '월정리에서는 카약을 타 보세요', freeLeft: 2);
  ChatError? chatError; // 있으면 askChat 이 이 오류를 냅니다
  int usageLeft = 3;
  bool keyValid = true;
  int asks = 0;
  String? lastToken;
  String? lastAnonId;
  String? lastKey;
  List<Map<String, String>>? lastHistory;

  @override
  Future<ChatReply> askChat(String message, List<Map<String, String>> history, String? token, {String? aiKey, String? anonId}) async {
    asks++;
    lastToken = token;
    lastAnonId = anonId;
    lastKey = aiKey;
    lastHistory = history;
    final e = chatError;
    if (e != null) throw e;
    return chatReply;
  }

  // 개인정보 동의: 기본은 '이미 동의함'(기존 화면 시험이 동의 창에 막히지 않게)
  bool consentAgreed = true;
  ChatError? consentError; // 있으면 getConsent 가 이 오류를 냅니다
  int consentPosts = 0;
  int consentDeletes = 0;

  @override
  Future<ConsentStatus> getConsent(String token) async {
    final e = consentError;
    if (e != null) throw e;
    return ConsentStatus(version: privacyVersion, agreed: consentAgreed);
  }

  @override
  Future<ConsentStatus> postConsent(String token, String version) async {
    consentPosts++;
    consentAgreed = true;
    return ConsentStatus(version: version, agreed: true);
  }

  @override
  Future<void> deleteConsent(String token) async {
    consentDeletes++;
    consentAgreed = false;
  }

  @override
  Future<int> getChatUsage(String? token, {String? anonId}) async => usageLeft;

  @override
  Future<bool> checkAiKey(String token, String aiKey) async => keyValid;

  @override
  Future<List<CoastPlace>> getCoastSpots({String? area, String? kind, bool? plogging, bool? dolphin}) async {
    calls++;
    if (fail) throw const ApiException('서버가 꺼져 있거나 닿지 않아요');
    return places;
  }
}

/// 로그인 상태를 마음대로 정하는 가짜. token 이 null 이면 로그아웃 상태입니다. (Supabase 를 건드리지 않음)
class FakeAuth extends AuthService {
  FakeAuth({String? token, super.configured = true}) : _token = token;

  String? _token;
  int signIns = 0;

  @override
  bool get loggedIn => _token != null;

  @override
  String? get accessToken => _token;

  @override
  Future<void> signInWithGoogle() async => signIns++;

  @override
  Future<void> signOut() async => setToken(null);

  /// 로그인 · 로그아웃이 일어난 것처럼
  void setToken(String? token) {
    _token = token;
    notifyListeners();
  }
}

/// 앱 전체를 띄웁니다. 휴대폰 크기(좁은 화면 → 하단 탭)로 맞춥니다.
Future<void> pumpApp(WidgetTester tester, FakeApi api, {AuthService? auth, AiKeyStore? aiKey, ConsentPending? consentPending}) async {
  tester.view.physicalSize = const Size(1080, 2400);
  tester.view.devicePixelRatio = 2.6;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(JejuApp(api: api, webUrl: 'http://web.test', auth: auth, aiKey: aiKey, consentPending: consentPending));
  await tester.pumpAndSettle();
}
