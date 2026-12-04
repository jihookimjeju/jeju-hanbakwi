import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../auth/ai_key_store.dart';
import '../auth/anon_id_store.dart';
import '../auth/auth_service.dart';
import '../chat.dart';
import 'safe_notifier.dart';

/// 풍덩이 챗봇의 상태: 말풍선 목록 · 답 기다리는 중 · 오류 · 남은 무료 횟수 · 키 칸.
/// (웹 hooks/useChat.ts + useAiKey.ts 와 같은 일을 합니다.)
/// 로그인했으면 토큰으로, 안 했으면 기기의 익명 id 로 묻고(처음 3번 무료), 내 키가 있으면 함께 보냅니다.
/// 서버가 꺼져 있어도 화면은 멈추지 않고, 오류와 '다시 보내기'를 보여 줍니다.
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api, required this.auth, required this.keys, AnonIdStore? anon})
      : anon = anon ?? AnonIdStore(MemoryKeyVault()) {
    _token = auth.accessToken;
    auth.addListener(_onAuthChanged);
    if (_token != null) refreshUsage(); // 로그인 안 했으면 창을 열 때(opened) 묻습니다
  }

  final ApiClient api;
  final AuthService auth;
  final AiKeyStore keys;
  final AnonIdStore anon;

  final List<ChatMessage> messages = [];
  bool loading = false;
  String? error;
  ChatErrorCode? errorCode;
  String? _failed; // 다시 보낼 질문
  int? freeLeft; // 남은 무료 횟수. 로그인 전이거나 아직 모르면 null

  // 내 키 칸
  bool keyOpen = false;
  bool checking = false; // 키를 서버에 확인하는 중
  String? keyMessage;

  String? _token;

  bool get loggedIn => auth.accessToken != null;
  bool get canRetry => _failed != null;

  /// 키 칸 (무료를 다 썼거나 키가 틀리면 열림, 🔑 로도 열고 닫음)
  bool get keyPanelVisible => keyOpen;

  /// 키 칸을 오류 바로 아래에 둘지 (오류 때문에 열렸으면 — 맨 위에 두면 아래로 내린 화면에서 안 보여요)
  bool get keyByError => errorCode == ChatErrorCode.freeUsedUp || errorCode == ChatErrorCode.badKey;

  /// 로그인 안 한 사람이 무료 3번을 다 씀 → '로그인하거나 내 키 넣기' 안내
  bool get usedUpAnon => !loggedIn && errorCode == ChatErrorCode.freeUsedUp;

  /// 창 위에 보여 줄 한 줄 (없으면 빈 글)
  String get usageText => usageLabel(freeLeft, keys.hasKey, loggedIn: loggedIn);

  /// 로그인 상태가 바뀌면 남은 횟수의 주인(계정 ↔ 익명)이 바뀌니 지우고 다시 묻습니다.
  void _onAuthChanged() {
    final next = auth.accessToken;
    if (next == _token) return;
    final wasLoggedIn = _token != null;
    _token = next;
    if (next == null || !wasLoggedIn) {
      freeLeft = null;
      keyOpen = false;
      error = null;
      errorCode = null;
      notifyListeners();
    }
    refreshUsage();
  }

  /// 풍덩이 창을 열 때. 아직 남은 횟수를 모르면 묻습니다.
  void opened() {
    if (freeLeft == null) refreshUsage();
  }

  /// 남은 무료 횟수를 서버에 묻습니다. 실패해도 대화는 할 수 있어서 조용히 넘깁니다.
  Future<void> refreshUsage() async {
    try {
      final left = await api.getChatUsage(auth.accessToken, anonId: anon.id);
      if (isDisposed) return;
      freeLeft = left;
      notifyListeners();
    } catch (e) {
      debugPrint('남은 무료 횟수 읽기 실패: ${e is ChatError ? e.message : '알 수 없는 오류'}');
    }
  }

  Future<void> send(String text) async {
    final message = cleanMessage(text);
    final token = auth.accessToken;
    if (message == null || loading) return;
    final history = toHistory(messages);
    messages.add(ChatMessage.user(message));
    loading = true;
    error = null;
    errorCode = null;
    _failed = null;
    notifyListeners();
    try {
      final reply = await api.askChat(message, history, token, aiKey: keys.key, anonId: token == null ? anon.id : null);
      if (isDisposed) return;
      messages.add(ChatMessage.bot(reply.answer, reply: reply));
      freeLeft = reply.freeLeft;
    } on ChatError catch (e) {
      if (isDisposed) return;
      _fail(message, e.message, e.code);
    } catch (e) {
      // 서버 응답 모양이 달라 읽지 못한 경우도 화면이 죽지 않게
      if (isDisposed) return;
      debugPrint('풍덩이 답 읽기 실패');
      _fail(message, '서버 응답을 읽지 못했어요', ChatErrorCode.server);
    }
    loading = false;
    notifyListeners();
  }

  void _fail(String message, String why, ChatErrorCode code) {
    error = why;
    errorCode = code;
    if (code == ChatErrorCode.freeUsedUp) freeLeft = 0;
    // 무료를 다 썼거나 키가 틀렸으면 키 칸을 엽니다
    if (code == ChatErrorCode.freeUsedUp || code == ChatErrorCode.badKey) keyOpen = true;
    _failed = message;
    messages.removeLast(); // 답 없는 질문은 빼고, 다시 보내기로 되살립니다
  }

  void retry() {
    final q = _failed;
    if (q != null) send(q);
  }

  void toggleKeyPanel() {
    keyOpen = !keyOpen;
    notifyListeners();
  }

  /// 내 키를 서버에 확인한 뒤 저장합니다. 성공하면 true, 아니면 [keyMessage] 에 까닭.
  /// 키 확인 주소는 로그인 필요라, 로그인 안 했으면 모양만 보고 저장합니다(틀린 키는 첫 질문에서 서버가 bad_key 로 알려 줌).
  Future<bool> saveKey(String raw) async {
    final value = raw.trim();
    if (!AiKeyStore.isKeyShape(value)) {
      keyMessage = '키 모양이 맞지 않아요. 공백 없이 통째로 붙여 넣었는지 확인해 주세요.';
      notifyListeners();
      return false;
    }
    final token = auth.accessToken;
    checking = true;
    keyMessage = null;
    notifyListeners();
    var saved = false;
    try {
      if (token == null || await api.checkAiKey(token, value)) {
        keyMessage = await keys.save(value); // 성공이면 null
        saved = keyMessage == null;
      } else {
        keyMessage = '이 키로는 Gemini 를 부를 수 없어요. 키를 다시 확인해 주세요.';
      }
    } on ChatError catch (e) {
      keyMessage = e.message;
    } catch (_) {
      keyMessage = '키를 확인하지 못했어요. 잠시 뒤 다시 해 주세요.';
    }
    if (isDisposed) return saved;
    checking = false;
    notifyListeners();
    return saved;
  }

  Future<void> removeKey() async {
    await keys.clear();
    if (isDisposed) return;
    keyMessage = null;
    notifyListeners();
  }

  @override
  void dispose() {
    auth.removeListener(_onAuthChanged);
    super.dispose();
  }
}
