// 줍깅 나누기 연습 화면 조각. 상태와 규칙은 PloggingController 가 맡고, 여기는 그리기만 합니다.
import 'package:flutter/material.dart';

import '../controllers/plogging_controller.dart';
import '../data/cleanup_data.dart';
import '../theme.dart';
import 'common.dart';

class PloggingGame extends StatefulWidget {
  const PloggingGame({super.key, this.controller});

  /// 테스트에서 정해진 순서의 쓰레기를 넣으려고 밖에서 받을 수 있게 했습니다.
  final PloggingController? controller;

  @override
  State<PloggingGame> createState() => _PloggingGameState();
}

class _PloggingGameState extends State<PloggingGame> {
  late final PloggingController _c = widget.controller ?? PloggingController();

  @override
  void dispose() {
    if (widget.controller == null) _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _c,
      builder: (context, _) {
        if (_c.done) {
          return Box(
            color: AppColors.leaf.withValues(alpha: 0.06),
            border: AppColors.leaf.withValues(alpha: 0.4),
            child: Column(
              children: [
                const Text('🎉 한 판 끝!', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                const SizedBox(height: 4),
                Text('${_c.round.length}개 중 ${_c.right}개를 맞게 나눴어요 · 착한 걸음 ${_c.score}점'),
                const SizedBox(height: 12),
                FilledButton(onPressed: _c.restart, child: const Text('한 판 더')),
              ],
            ),
          );
        }
        final t = _c.current!;
        final chosen = _c.lastBin;
        return Box(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Text('${_c.index + 1} / ${_c.round.length}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                  const Spacer(),
                  Text('착한 걸음 ${_c.score}점', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.leaf)),
                ],
              ),
              const SizedBox(height: 6),
              Row(
                children: [
                  Text(t.kind, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                  const SizedBox(width: 8),
                  if (t.drift) Tag('바다에서 떠밀려 옴', color: AppColors.secondary, background: AppColors.secondary.withValues(alpha: 0.1)),
                ],
              ),
              Text('어디서: ${t.from}', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
              const SizedBox(height: 12),
              const Text('어느 수거함에 넣을까요?', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [
                  for (final bin in kBins)
                    ChoiceChip(
                      label: Text(bin),
                      selected: chosen == bin,
                      // 고른 뒤에는 정답 수거함을 초록으로 알려 줍니다
                      selectedColor: bin == t.bin ? AppColors.leaf : AppColors.primary,
                      backgroundColor: chosen != null && bin == t.bin ? AppColors.leaf.withValues(alpha: 0.15) : null,
                      onSelected: chosen == null ? (_) => _c.choose(bin) : null,
                    ),
                ],
              ),
              if (chosen != null) ...[
                const SizedBox(height: 12),
                Text(
                  _c.lastRight ? '⭕ 맞아요! ${t.bin}(으)로 나눠요.' : '❌ 아쉬워요. ${t.kind}은(는) ${t.bin}(으)로 나눠요.',
                  style: TextStyle(fontWeight: FontWeight.w700, color: _c.lastRight ? AppColors.leaf : AppColors.primary),
                ),
                const SizedBox(height: 2),
                Text('💡 ${t.tip}', style: const TextStyle(fontSize: 13)),
                const SizedBox(height: 10),
                Align(
                  alignment: Alignment.centerRight,
                  child: FilledButton(onPressed: _c.next, child: const Text('다음')),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}
