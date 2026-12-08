// 풍덩이 챗봇의 순수 함수와 모양. 화면 없이 테스트합니다. (서버 약속: docs/api.md 의 POST /chat)
// 웹의 web/src/lib/chat.ts 와 같은 규칙입니다.

class ChatSpot {
  final String id;
  final String name;
  const ChatSpot({required this.id, required this.name});

  factory ChatSpot.fromJson(Map<String, dynamic> j) => ChatSpot(id: '${j['id']}', name: '${j['name']}');
}

class ChatLink {
  final String label;
  final String url;
  const ChatLink({required this.label, required this.url});

  factory ChatLink.fromJson(Map<String, dynamic> j) => ChatLink(label: '${j['label']}', url: '${j['url']}');
}

/// 서버 응답. mode 가 "guide" 면 AI 를 쓸 수 없어 정해진 안내로 답한 것
class ChatReply {
  final String mode; // "ai" | "guide"
  final String answer;
  final List<ChatSpot> spots;
  final List<ChatLink> links;
  final String keySource; // "server"(무료) | "user"(내 키) | "none"(AI 안 씀)
  final int freeLeft;

  const ChatReply({
    required this.mode,
    required this.answer,
    this.spots = const [],
    this.links = const [],
    this.keySource = 'none',
    this.freeLeft = 0,
  });

  bool get isGuide => mode == 'guide';

  factory ChatReply.fromJson(Map<String, dynamic> j) => ChatReply(
        mode: j['mode'] == 'guide' ? 'guide' : 'ai',
        answer: '${j['answer'] ?? ''}',
        spots: [for (final s in (j['spots'] as List? ?? const [])) ChatSpot.fromJson(s as Map<String, dynamic>)],
        links: [for (final l in (j['links'] as List? ?? const [])) ChatLink.fromJson(l as Map<String, dynamic>)],
        keySource: '${j['key_source'] ?? 'none'}',
        freeLeft: (j['free_left'] as num?)?.toInt() ?? 0,
      );
}

/// 서버가 막은 까닭. 화면은 code 를 보고 로그인 버튼 · 키 입력 칸을 엽니다.
enum ChatErrorCode { loginRequired, consentRequired, freeUsedUp, badKey, tooMany, server }

class ChatError implements Exception {
  final ChatErrorCode code;
  final String message;
  const ChatError(this.code, this.message);

  @override
  String toString() => message;
}

/// 서버 응답(상태 번호 · 본문)을 ChatError 로. docs/api.md 의 401 · 402 · 400 · 429 약속
/// [body] 는 JSON 으로 읽은 값(읽지 못했으면 null).
ChatError chatErrorFrom(int status, Object? body) {
  final detail = body is Map ? body['detail'] : null;
  final message = detail is String ? detail : (detail is Map && detail['message'] is String ? detail['message'] as String : null);
  final code = detail is Map ? detail['code'] : null;
  if (code == 'consent_required') {
    return ChatError(ChatErrorCode.consentRequired, message ?? '개인정보 수집 · 이용에 동의하면 쓸 수 있어요.');
  }
  if (status == 401) return const ChatError(ChatErrorCode.loginRequired, '로그인이 필요해요. 다시 로그인해 주세요.');
  if (status == 402 || code == 'free_used_up') {
    return ChatError(ChatErrorCode.freeUsedUp, message ?? '무료 횟수를 다 썼어요. 내 Gemini 키를 넣어 주세요.');
  }
  if (code == 'bad_key') return ChatError(ChatErrorCode.badKey, message ?? '내 키를 다시 확인해 주세요.');
  if (status == 429) return ChatError(ChatErrorCode.tooMany, message ?? '조금 천천히 물어봐 주세요.');
  return ChatError(ChatErrorCode.server, message ?? '서버 응답 $status');
}

/// 창 위에 보여 줄 한 줄: 무료 몇 번 남았는지, 내 키를 쓰는지
String usageLabel(int? freeLeft, bool hasKey, {bool loggedIn = true}) {
  if (hasKey) return '내 키로 묻는 중';
  if (freeLeft == null) return '';
  if (freeLeft > 0) return '무료 $freeLeft번 남음';
  return loggedIn ? '무료를 다 썼어요 · 내 키 필요' : '무료를 다 썼어요 · 로그인 또는 내 키';
}

/// 화면에 쌓이는 말풍선 하나
class ChatMessage {
  final bool fromUser;
  final String text;
  final ChatReply? reply; // 봇 말풍선만: 장소 · 링크 · mode
  const ChatMessage.user(this.text)
      : fromUser = true,
        reply = null;
  const ChatMessage.bot(this.text, {this.reply}) : fromUser = false;
}

/// 서버에 보낼 앞선 대화 — 서버는 10개까지 받으니 최근 것만, 글만
const historyMax = 10;
List<Map<String, String>> toHistory(List<ChatMessage> messages) => [
      for (final m in messages.where((m) => m.text.trim().isNotEmpty).toList().reversed.take(historyMax).toList().reversed)
        {'role': m.fromUser ? 'user' : 'bot', 'text': m.text.length > 2000 ? m.text.substring(0, 2000) : m.text},
    ];

/// 보내기 전에 다듬기. 비었거나 너무 길면 null (서버는 1~500자)
const messageMax = 500;
String? cleanMessage(String text) {
  final t = text.trim();
  if (t.isEmpty || t.length > messageMax) return null;
  return t;
}

/// 처음 열었을 때 누를 수 있는 질문 (해양레저 · 줍깅 · 버리는 곳 · 해녀 · 좋은 달)
const chatSuggestions = [
  '바다 레저 좋아해요. 동쪽 하루 코스 짜 줘',
  '줍깅하기 좋은 곳이랑 쓰레기 버리는 법 알려 줘',
  '해녀 문화를 보고 싶어요',
  '몇 월에 제주 바다 보러 가면 좋아요?',
  '월정리해변에서 뭐 할 수 있어요?',
];
