import 'package:flutter/material.dart';

import '../chat.dart';
import '../theme.dart';
import 'links.dart';

/// 내가 보낸 말풍선 (오른쪽, 바다색)
class UserBubble extends StatelessWidget {
  const UserBubble({super.key, required this.text});
  final String text;

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: Alignment.centerRight,
      child: Container(
        margin: const EdgeInsets.only(left: 32),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(color: AppColors.secondary, borderRadius: BorderRadius.circular(AppRadius.card)),
        child: Text(text, style: const TextStyle(color: Colors.white, height: 1.4)),
      ),
    );
  }
}

/// 풍덩이의 말풍선: 글 · (간단 안내 표시) · 장소 칩 · 공식 링크
class BotBubble extends StatelessWidget {
  const BotBubble({super.key, required this.message, required this.onSpot});
  final ChatMessage message;

  /// 장소 칩을 눌렀을 때 (해안 지도에서 그 장소 열기)
  final void Function(String spotId) onSpot;

  @override
  Widget build(BuildContext context) {
    final reply = message.reply;
    final spots = reply?.spots ?? const <ChatSpot>[];
    final links = reply?.links ?? const <ChatLink>[];
    return Container(
      margin: const EdgeInsets.only(right: 16),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(AppRadius.card)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (reply?.isGuide ?? false)
            const Padding(
              padding: EdgeInsets.only(bottom: 6),
              child: Text(
                '간단 안내 (AI 가 쉬는 중이라 정해진 자료로 답했어요)',
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primary),
              ),
            ),
          Text(message.text, style: const TextStyle(height: 1.5)),
          if (spots.isNotEmpty) ...[
            const SizedBox(height: 8),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                for (final s in spots)
                  ActionChip(
                    label: Text('📍 ${s.name}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.white)),
                    backgroundColor: AppColors.leaf,
                    side: BorderSide.none,
                    visualDensity: VisualDensity.compact,
                    onPressed: () => onSpot(s.id),
                  ),
              ],
            ),
          ],
          if (links.isNotEmpty) ...[
            const Divider(height: 20, color: AppColors.line),
            const Text('공식 링크에서 확인하세요', style: TextStyle(fontSize: 12, color: AppColors.muted)),
            for (final l in links)
              InkWell(
                onTap: () => openLink(context, l.url),
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Text(
                    '${l.label} ↗',
                    style: const TextStyle(fontSize: 13, color: AppColors.secondary, decoration: TextDecoration.underline),
                  ),
                ),
              ),
          ],
        ],
      ),
    );
  }
}

/// 오류 상자: 까닭 + 다시 로그인(로그인 오류) 또는 다시 보내기
class ChatErrorBox extends StatelessWidget {
  const ChatErrorBox({super.key, required this.message, required this.code, this.onRetry, this.onLogin, this.onConsent});
  final String message;
  final ChatErrorCode? code;
  final VoidCallback? onRetry; // null 이면 다시 보낼 질문이 없는 것
  final VoidCallback? onLogin; // null 이면 로그인 설정이 없는 것
  final VoidCallback? onConsent; // 동의가 필요하다는 오류일 때 동의 창을 엽니다

  @override
  Widget build(BuildContext context) {
    final loginRequired = code == ChatErrorCode.loginRequired;
    final consentRequired = code == ChatErrorCode.consentRequired;
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: AppColors.primary.withValues(alpha: 0.4)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('답을 받지 못했어요: $message'),
          if (loginRequired && onLogin != null)
            TextButton(onPressed: onLogin, child: const Text('다시 로그인'))
          else if (consentRequired && onConsent != null)
            TextButton(onPressed: onConsent, child: const Text('동의하기'))
          else if (!loginRequired && !consentRequired && onRetry != null)
            TextButton(onPressed: onRetry, child: const Text('다시 보내기')),
        ],
      ),
    );
  }
}
