import 'package:flutter/material.dart';

import '../consent.dart';
import '../controllers/consent_controller.dart';
import '../privacy.dart';
import '../theme.dart';
import 'policy_body.dart';

/// 동의 창을 앱 맨 위에 겹쳐 보여 주는 문지기. MaterialApp.builder 로 모든 화면 위에 끼웁니다.
/// 로그인 전([ConsentController.askBefore])과 로그인 뒤 동의가 없을 때([ConsentController.askAfter])에 뜹니다.
class ConsentGate extends StatelessWidget {
  const ConsentGate({super.key, required this.controller, required this.child});
  final ConsentController controller;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: controller,
      builder: (context, _) {
        final before = controller.askBefore;
        final after = !before && controller.askAfter;
        return Stack(
          children: [
            child,
            if (before)
              ConsentDialog(
                key: const ValueKey('consent-before'),
                afterLogin: false,
                busy: false,
                error: null,
                onAgree: controller.agreeBefore,
                onCancel: controller.cancelBefore,
              ),
            if (after)
              ConsentDialog(
                key: const ValueKey('consent-after'),
                afterLogin: true,
                busy: controller.busy,
                error: controller.error,
                onAgree: controller.agreeAfter,
                onCancel: controller.cancelAfter,
              ),
          ],
        );
      },
    );
  }
}

/// 개인정보 수집 · 이용 동의 창. 필수 항목 둘을 모두 체크해야 '동의하고 계속'이 눌립니다. (웹 ConsentDialog.tsx 와 같은 구성)
class ConsentDialog extends StatefulWidget {
  const ConsentDialog({
    super.key,
    required this.afterLogin,
    required this.busy,
    required this.error,
    required this.onAgree,
    required this.onCancel,
  });

  final bool afterLogin; // true: 로그인은 했는데 동의가 없음(취소하면 로그아웃) / false: 로그인 전
  final bool busy;
  final String? error;
  final VoidCallback onAgree;
  final VoidCallback onCancel;

  @override
  State<ConsentDialog> createState() => _ConsentDialogState();
}

class _ConsentDialogState extends State<ConsentDialog> {
  bool _privacy = false;
  bool _age14 = false;

  @override
  Widget build(BuildContext context) {
    return Positioned.fill(
      child: Material(
        color: Colors.black54,
        child: SafeArea(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Container(
                margin: const EdgeInsets.all(8),
                decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(AppRadius.card)),
                clipBehavior: Clip.antiAlias,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Flexible(
                      child: SingleChildScrollView(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('개인정보 수집 · 이용 동의', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                            const SizedBox(height: 8),
                            Text(
                              widget.afterLogin
                                  ? '방침이 새로 생겼거나 바뀌었어요. 동의해야 로그인한 채로 쓸 수 있어요.'
                                  : '구글로 로그인하면 회원으로 가입돼요. 먼저 아래 내용을 읽고 동의해 주세요.',
                              style: const TextStyle(color: AppColors.muted, fontSize: 13, height: 1.5),
                            ),
                            const SizedBox(height: 12),
                            Container(
                              width: double.infinity,
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(color: AppColors.mist, borderRadius: BorderRadius.circular(AppRadius.card)),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  for (final row in consentSummary)
                                    Padding(
                                      padding: const EdgeInsets.only(bottom: 8),
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(row.label, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
                                          Text(row.text, style: const TextStyle(color: AppColors.muted, fontSize: 12, height: 1.4)),
                                        ],
                                      ),
                                    ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 8),
                            const Text(consentNote, style: TextStyle(color: AppColors.muted, fontSize: 12, height: 1.4)),
                            Theme(
                              data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                              child: const ExpansionTile(
                                tilePadding: EdgeInsets.zero,
                                title: Text('개인정보 처리방침 전문 보기', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.secondary)),
                                children: [PolicyBody()],
                              ),
                            ),
                            CheckboxListTile(
                              key: const ValueKey('check-privacy'),
                              value: _privacy,
                              onChanged: (v) => setState(() => _privacy = v ?? false),
                              controlAffinity: ListTileControlAffinity.leading,
                              contentPadding: EdgeInsets.zero,
                              dense: true,
                              title: const Text(consentCheckPrivacy, style: TextStyle(fontSize: 13)),
                            ),
                            CheckboxListTile(
                              key: const ValueKey('check-age14'),
                              value: _age14,
                              onChanged: (v) => setState(() => _age14 = v ?? false),
                              controlAffinity: ListTileControlAffinity.leading,
                              contentPadding: EdgeInsets.zero,
                              dense: true,
                              title: const Text(consentCheckAge14, style: TextStyle(fontSize: 13)),
                            ),
                            if (widget.error != null)
                              Container(
                                width: double.infinity,
                                margin: const EdgeInsets.only(top: 8),
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  border: Border.all(color: AppColors.primary.withValues(alpha: 0.4)),
                                  borderRadius: BorderRadius.circular(AppRadius.card),
                                ),
                                child: Text(widget.error!, style: const TextStyle(fontSize: 12)),
                              ),
                          ],
                        ),
                      ),
                    ),
                    const Divider(height: 1, color: AppColors.line),
                    Padding(
                      padding: const EdgeInsets.all(12),
                      child: Row(
                        children: [
                          Expanded(
                            child: OutlinedButton(
                              onPressed: widget.busy ? null : widget.onCancel,
                              child: Text(widget.afterLogin ? '동의 안 함 · 로그아웃' : '동의하지 않음', textAlign: TextAlign.center),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: FilledButton(
                              onPressed: widget.busy || !canAgree(_privacy, _age14) ? null : widget.onAgree,
                              child: const Text('동의하고 계속'),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
