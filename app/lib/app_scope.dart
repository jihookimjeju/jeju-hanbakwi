import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'auth/ai_key_store.dart';
import 'auth/auth_service.dart';
import 'controllers/chat_controller.dart';
import 'controllers/coast_controller.dart';
import 'controllers/consent_controller.dart';

/// 하단 탭 순서. 웹의 위쪽 메뉴(Header.tsx)와 같습니다.
enum AppTab { home, coastMap, sea, story, keep }

/// 탭 이동과 탭 사이 전달을 맡는 작은 컨트롤러.
class ShellController extends ChangeNotifier {
  AppTab tab = AppTab.home;

  /// '바다 지키기' 안에서 열어 둘 작은 탭 (0: 안전 · 매너, 1: 줍깅 방법)
  int keepTab = 0;

  void go(AppTab next) {
    tab = next;
    notifyListeners();
  }

  /// '바다 지키기' 탭의 [index] 번째 작은 탭으로
  void goKeep(int index) {
    keepTab = index;
    tab = AppTab.keep;
    notifyListeners();
  }
}

/// 화면 어디서든 api · 탭 컨트롤러 · 해안 장소를 꺼내 쓰게 해 주는 통로.
/// (provider 같은 패키지 없이 Flutter 기본 InheritedWidget 만 씁니다.)
class AppScope extends InheritedWidget {
  const AppScope({
    super.key,
    required this.api,
    required this.shell,
    required this.coast,
    required this.auth,
    required this.aiKey,
    required this.chat,
    required this.consent,
    required this.webUrl,
    required super.child,
  });

  final ApiClient api;
  final ShellController shell;
  final CoastController coast; // 해안 장소 (서버 또는 샘플)
  final AuthService auth; // 구글 로그인 상태 (풍덩이가 씀)
  final AiKeyStore aiKey; // 내 Gemini 키 (기기 보안 저장소)
  final ChatController chat; // 풍덩이 챗봇 상태
  final ConsentController consent; // 개인정보 수집 · 이용 동의 절차
  final String webUrl; // 사진 · 3D 를 받아 올 웹 주소

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'AppScope 가 위젯 트리에 없어요.');
    return scope!;
  }

  // 안에 든 객체들은 바뀌지 않으므로 다시 그릴 필요가 없습니다.
  @override
  bool updateShouldNotify(AppScope oldWidget) => false;
}
