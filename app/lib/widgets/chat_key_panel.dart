import 'package:flutter/material.dart';

import '../brand.dart';
import '../theme.dart';
import 'links.dart';

/// 풍덩이 창 안의 '내 Gemini 키' 칸. 무료 3번을 다 쓰면 자동으로 열립니다.
/// 키는 이 기기의 보안 저장소에만 두고, 물을 때만 서버에 보냅니다(서버는 저장하지 않음).
class ChatKeyPanel extends StatefulWidget {
  const ChatKeyPanel({
    super.key,
    required this.masked,
    required this.checking,
    required this.message,
    required this.onSave,
    required this.onRemove,
  });

  final String? masked; // 저장된 키(앞뒤 4자만). 없으면 null
  final bool checking;
  final String? message;
  final Future<bool> Function(String key) onSave;
  final VoidCallback onRemove;

  static const keyIssueUrl = 'https://aistudio.google.com/apikey';

  @override
  State<ChatKeyPanel> createState() => _ChatKeyPanelState();
}

class _ChatKeyPanelState extends State<ChatKeyPanel> {
  final _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    // 저장에 성공하면 입력 칸을 비워서, 키가 화면에 남지 않게 합니다.
    if (await widget.onSave(_controller.text) && mounted) _controller.clear();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: AppColors.secondary.withValues(alpha: 0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('🔑 내 Gemini 키', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          if (widget.masked != null)
            Row(
              children: [
                Expanded(child: Text('쓰는 중: ${widget.masked}', style: const TextStyle(fontSize: 13))),
                OutlinedButton(onPressed: widget.onRemove, child: const Text('지우기')),
              ],
            )
          else
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _controller,
                    obscureText: true, // 키를 어깨너머로 보지 못하게 가립니다
                    autocorrect: false,
                    enableSuggestions: false,
                    decoration: const InputDecoration(hintText: 'AIza… 로 시작하는 키', isDense: true),
                    onChanged: (_) => setState(() {}),
                    onSubmitted: (_) => _save(),
                  ),
                ),
                const SizedBox(width: 8),
                FilledButton(
                  onPressed: widget.checking || _controller.text.trim().isEmpty ? null : _save,
                  child: Text(widget.checking ? '확인 중' : '확인 · 저장'),
                ),
              ],
            ),
          if (widget.message != null) ...[
            const SizedBox(height: 8),
            Text(widget.message!, style: const TextStyle(fontSize: 13, color: AppColors.primary)),
          ],
          const SizedBox(height: 8),
          const Text(Chat.keyNote, style: TextStyle(fontSize: 12, color: AppColors.muted, height: 1.5)),
          TextButton(
            onPressed: () => openLink(context, ChatKeyPanel.keyIssueUrl),
            style: TextButton.styleFrom(padding: EdgeInsets.zero, minimumSize: const Size(0, 32), alignment: Alignment.centerLeft),
            child: const Text('Google AI Studio 에서 키 만들기 ↗', style: TextStyle(fontSize: 12)),
          ),
        ],
      ),
    );
  }
}
