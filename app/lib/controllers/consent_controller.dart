import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../auth/auth_service.dart';
import '../chat.dart';
import '../consent.dart';
import '../privacy.dart';
import 'safe_notifier.dart';

enum ConsentState { unknown, agreed, needed }

/// 개인정보 수집 · 이용 동의 절차. (웹 AuthProvider 의 동의 부분과 같은 일을 합니다.)
/// 구글 로그인이 곧 회원 가입이라 로그인 전에 동의 창을 띄우고([askBefore]), 로그인하고 돌아오면 서버에 기록합니다.
/// 방침 버전이 바뀌었거나 동의가 없으면 로그인한 사람에게 다시 묻습니다([askAfter]).
class ConsentController extends ChangeNotifier with SafeNotifier {
  ConsentController({required this.api, required this.auth, required this.pending}) {
    _token = auth.accessToken;
    auth.addListener(_onAuthChanged);
    if (_token != null) _check();
  }

  final ApiClient api;
  final AuthService auth;
  final ConsentPending pending;

  ConsentState state = ConsentState.unknown; // 서버에 못 닿으면 unknown — 막지 않고 풍덩이가 오류를 보여 줌
  bool askBefore = false; // 로그인 전 동의 창
  bool busy = false;
  String? error;

  String? _token;

  /// 로그인은 했는데 지금 방침에 동의가 없을 때 뜨는 창
  bool get askAfter => auth.loggedIn && state == ConsentState.needed;

  /// 로그인 · 로그아웃(또는 다른 계정)이면 동의 상태를 새로 확인합니다.
  void _onAuthChanged() {
    final next = auth.accessToken;
    if (next == _token) return;
    _token = next;
    state = ConsentState.unknown;
    error = null;
    notifyListeners();
    if (next != null) _check();
  }

  Future<void> _check() async {
    final token = _token;
    if (token == null) return;
    try {
      final status = await api.getConsent(token);
      final step = afterLogin(status, pending: await pending.has());
      if (step == AfterLogin.record) {
        final done = await api.postConsent(token, privacyVersion);
        _set(token, done.agreed ? ConsentState.agreed : ConsentState.needed);
      } else {
        _set(token, step == AfterLogin.ready ? ConsentState.agreed : ConsentState.needed);
      }
      if (step != AfterLogin.ask) await pending.clear();
    } catch (e) {
      debugPrint('동의 상태 읽기 실패: ${e is ChatError ? e.message : '알 수 없는 오류'}');
    }
  }

  void _set(String token, ConsentState next) {
    if (isDisposed || token != _token) return; // 그 사이 로그아웃했거나 다른 계정이면 버립니다
    state = next;
    notifyListeners();
  }

  /// '구글로 로그인' 을 눌렀을 때: 동의 창을 먼저 띄웁니다.
  Future<void> requestLogin() async {
    if (await pending.has()) return auth.signInWithGoogle(); // 방금 동의했는데 구글에서 돌아오지 못한 경우
    error = null;
    askBefore = true;
    notifyListeners();
  }

  /// 로그인 전 동의 창에서 '동의하고 계속': 동의를 적어 두고 구글로 보냅니다.
  Future<void> agreeBefore() async {
    await pending.save();
    askBefore = false;
    notifyListeners();
    await auth.signInWithGoogle();
  }

  void cancelBefore() {
    askBefore = false;
    notifyListeners();
  }

  /// 로그인 뒤 동의 창에서 '동의하고 계속'
  Future<void> agreeAfter() async {
    final token = _token;
    if (token == null) return;
    busy = true;
    error = null;
    notifyListeners();
    try {
      final done = await api.postConsent(token, privacyVersion);
      if (token == _token) state = done.agreed ? ConsentState.agreed : ConsentState.needed;
    } on ChatError catch (e) {
      error = e.message;
    } catch (_) {
      error = '동의를 기록하지 못했어요. 잠시 뒤 다시 해 주세요.';
    }
    busy = false;
    if (!isDisposed) notifyListeners();
  }

  /// 동의하지 않고 로그아웃
  Future<void> cancelAfter() => auth.signOut();

  /// 풍덩이가 consent_required 를 받았을 때 동의 창을 다시 엽니다.
  void requireConsent() {
    if (!auth.loggedIn) return;
    state = ConsentState.needed;
    notifyListeners();
  }

  /// 동의 철회: 서버에서 동의 기록 · 내 풍덩이 사용 기록을 지우고 로그아웃합니다. 성공하면 null, 실패하면 까닭.
  Future<String?> withdraw() async {
    final token = _token;
    if (token == null) return null;
    try {
      await api.deleteConsent(token);
    } on ChatError catch (e) {
      return e.message;
    } catch (_) {
      return '동의를 철회하지 못했어요. 잠시 뒤 다시 해 주세요.';
    }
    await pending.clear();
    await auth.signOut();
    return null;
  }

  @override
  void dispose() {
    auth.removeListener(_onAuthChanged);
    super.dispose();
  }
}
