import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../chat.dart';
import '../controllers/chat_controller.dart';
import '../theme.dart';
import '../widgets/chat_bubbles.dart';
import '../widgets/chat_key_panel.dart';
import '../widgets/state_views.dart';
import 'privacy_screen.dart';

/// 풍덩이 창을 엽니다. 화면 전체를 덮는 창이라 키보드가 올라와도 입력 칸이 가려지지 않습니다.
Future<void> openChat(BuildContext context) =>
    Navigator.of(context).push(MaterialPageRoute<void>(fullscreenDialog: true, builder: (_) => const ChatScreen()));

/// '풍덩이' 챗봇 화면. 답은 서버(POST /chat)가 Gemini 로 만들고,
/// 화면은 답 · 답에 나온 장소(해안 지도로 이어짐) · 공식 링크만 보여 줍니다. (웹 ChatBot.tsx 와 같은 구성)
class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key});

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final _text = TextEditingController();
  final _scroll = ScrollController();
  ChatController? _chat; // dispose 에서는 AppScope 를 꺼낼 수 없어서 미리 들고 있습니다

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_chat == null) {
      _chat = AppScope.of(context).chat..addListener(_scrollToEnd);
      _chat!.opened(); // 남은 무료 횟수를 아직 모르면 묻습니다
    }
  }

  @override
  void dispose() {
    // 컨트롤러는 앱이 들고 있어서, 이 창이 닫히면 듣기를 그만둬야 합니다.
    _chat?.removeListener(_scrollToEnd);
    _text.dispose();
    _scroll.dispose();
    super.dispose();
  }

  /// 새 말풍선이 오면 맨 아래로
  void _scrollToEnd() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_scroll.hasClients) return;
      _scroll.animateTo(_scroll.position.maxScrollExtent, duration: const Duration(milliseconds: 250), curve: Curves.easeOut);
    });
  }

  void _submit(String q) {
    AppScope.of(context).chat.send(q);
    _text.clear();
  }

  Future<void> _login() async {
    final messenger = ScaffoldMessenger.of(context);
    try {
      // 구글 로그인이 곧 회원 가입이라, 동의 창을 먼저 띄웁니다(동의하면 컨트롤러가 구글로 보냄)
      await AppScope.of(context).consent.requestLogin();
    } catch (_) {
      messenger.showSnackBar(const SnackBar(content: Text('로그인 창을 열지 못했어요. 잠시 뒤 다시 해 주세요.')));
    }
  }

  /// 동의 철회: 확인을 받고 서버의 동의 · 사용 기록을 지운 뒤 로그아웃
  Future<void> _withdraw() async {
    final consent = AppScope.of(context).consent;
    final messenger = ScaffoldMessenger.of(context);
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        content: const Text(Chat.withdrawAsk),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('취소')),
          TextButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('철회하기')),
        ],
      ),
    );
    if (ok != true) return;
    final problem = await consent.withdraw();
    messenger.showSnackBar(SnackBar(content: Text(problem ?? '동의를 철회하고 로그아웃했어요.')));
  }

  /// 답에 나온 장소를 누르면: 창을 닫고 해안 지도에서 그 장소를 엽니다.
  void _openSpot(String id) {
    final scope = AppScope.of(context);
    scope.coast.select(id);
    scope.shell.go(AppTab.coastMap);
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final chat = scope.chat;
    final auth = scope.auth;
    return ListenableBuilder(
      listenable: Listenable.merge([chat, auth, scope.aiKey, _text]),
      builder: (context, _) {
        final loggedIn = chat.loggedIn;
        final usage = chat.usageText;
        return Scaffold(
          backgroundColor: AppColors.mist,
          appBar: AppBar(
            backgroundColor: AppColors.secondary,
            foregroundColor: Colors.white,
            title: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('🐬 ${Chat.name}', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                Text(usage.isEmpty ? Chat.tagline : usage, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w400)),
              ],
            ),
            actions: [
              IconButton(tooltip: '내 Gemini 키', onPressed: chat.toggleKeyPanel, icon: const Text('🔑', style: TextStyle(fontSize: 18))),
            ],
          ),
          body: CenteredBody(
            maxWidth: 700,
            child: Column(
              children: [
                Expanded(
                  child: ListView(
                    controller: _scroll,
                    padding: const EdgeInsets.all(12),
                    children: [
                      _box(const Text(Chat.greeting, style: TextStyle(height: 1.5))),
                      if (!loggedIn && !chat.usedUpAnon) _anonNote(),
                      if (chat.keyPanelVisible && !chat.keyByError) _gap(_keyPanel()),
                      if (chat.messages.isEmpty)
                        _gap(Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: [
                            for (final q in chatSuggestions)
                              ActionChip(
                                label: Text(q, style: const TextStyle(fontSize: 12)),
                                backgroundColor: AppColors.surface,
                                side: const BorderSide(color: AppColors.line),
                                onPressed: () => _submit(q),
                              ),
                          ],
                        )),
                      for (final m in chat.messages)
                        _gap(m.fromUser ? UserBubble(text: m.text) : BotBubble(message: m, onSpot: _openSpot)),
                      if (chat.loading)
                        _gap(_box(const Text('풍덩이가 생각하는 중… 🌊', style: TextStyle(color: AppColors.muted)))),
                      if (chat.usedUpAnon) _usedUpBox(),
                      if (chat.error != null && !chat.usedUpAnon)
                        _gap(ChatErrorBox(
                          message: chat.error!,
                          code: chat.errorCode,
                          onRetry: chat.canRetry ? chat.retry : null,
                          onLogin: auth.configured ? _login : null,
                          onConsent: scope.consent.requireConsent,
                        )),
                      if (chat.keyPanelVisible && chat.keyByError) _gap(_keyPanel()),
                      if (chat.usedUpAnon && chat.canRetry && scope.aiKey.hasKey)
                        Align(alignment: Alignment.centerLeft, child: TextButton(onPressed: chat.retry, child: const Text('내 키로 다시 보내기'))),
                    ],
                  ),
                ),
                _inputBar(loading: chat.loading),
                Padding(
                  padding: const EdgeInsets.fromLTRB(12, 0, 12, 8),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(Chat.note, style: TextStyle(fontSize: 11, color: AppColors.muted)),
                      Wrap(
                        children: [
                          TextButton(
                            style: TextButton.styleFrom(visualDensity: VisualDensity.compact, padding: const EdgeInsets.symmetric(horizontal: 4)),
                            onPressed: () => openPrivacy(context),
                            child: const Text(Chat.privacyLink, style: TextStyle(fontSize: 11)),
                          ),
                          if (loggedIn)
                            TextButton(
                              style: TextButton.styleFrom(visualDensity: VisualDensity.compact, padding: const EdgeInsets.symmetric(horizontal: 4)),
                              onPressed: _withdraw,
                              child: const Text(Chat.withdraw, style: TextStyle(fontSize: 11)),
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _gap(Widget child) => Padding(padding: const EdgeInsets.only(top: 12), child: child);

  Widget _box(Widget child) => Container(
        width: double.infinity,
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(AppRadius.card)),
        child: child,
      );

  Widget _keyPanel() {
    final scope = AppScope.of(context);
    return ChatKeyPanel(
      masked: scope.aiKey.masked,
      checking: scope.chat.checking,
      message: scope.chat.keyMessage,
      onSave: scope.chat.saveKey,
      onRemove: scope.chat.removeKey,
    );
  }

  /// 로그인 전: '처음 3번은 로그인 없이 무료예요' 한 줄 + 구글 로그인 (설정이 없으면 글만)
  Widget _anonNote() {
    final auth = AppScope.of(context).auth;
    return _gap(Wrap(
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        const Text('🎁 ${Chat.anonFree}', style: TextStyle(fontSize: 12, color: AppColors.muted)),
        if (auth.configured)
          TextButton(onPressed: _login, child: const Text('구글로 로그인', style: TextStyle(fontSize: 12))),
      ],
    ));
  }

  /// 로그인 안 하고 무료 3번을 다 씀: 로그인하거나 내 키 넣기 안내 (설정이 없으면 단추 대신 안내만)
  Widget _usedUpBox() {
    final auth = AppScope.of(context).auth;
    return _gap(Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: AppColors.secondary.withValues(alpha: 0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(Chat.usedUpAnon),
          const SizedBox(height: 8),
          if (auth.configured)
            SizedBox(width: double.infinity, child: FilledButton(onPressed: _login, child: const Text('구글로 로그인하고 3번 더')))
          else
            const Text(Chat.loginNotReady, style: TextStyle(fontSize: 12, color: AppColors.muted)),
        ],
      ),
    ));
  }

  Widget _inputBar({required bool loading}) {
    return Container(
      decoration: const BoxDecoration(color: AppColors.surface, border: Border(top: BorderSide(color: AppColors.line))),
      padding: const EdgeInsets.all(8),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _text,
              inputFormatters: [LengthLimitingTextInputFormatter(messageMax)],
              textInputAction: TextInputAction.send,
              onSubmitted: (v) => !loading ? _submit(v) : null,
              decoration: const InputDecoration(hintText: '예: 서쪽 바다 줍깅 코스 짜 줘', isDense: true),
            ),
          ),
          const SizedBox(width: 8),
          FilledButton(
            onPressed: loading || _text.text.trim().isEmpty ? null : () => _submit(_text.text),
            child: const Text('보내기'),
          ),
        ],
      ),
    );
  }
}
