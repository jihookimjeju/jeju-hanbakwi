import 'package:flutter/material.dart';

import '../controllers/coast_controller.dart';
import '../theme.dart';

/// 지금 보이는 해안 데이터가 어디서 왔는지 알려 주는 작은 줄. (서버 / 앱에 든 샘플)
class DataSourceNote extends StatelessWidget {
  const DataSourceNote({super.key, required this.status, required this.reason, required this.onRetry});
  final CoastStatus status;
  final String? reason;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    switch (status) {
      case CoastStatus.loading:
        return const Text('서버에서 해안 장소를 불러오는 중…', style: TextStyle(fontSize: 12, color: AppColors.muted));
      case CoastStatus.live:
        return const Row(
          children: [
            Icon(Icons.storage, size: 14, color: AppColors.leaf),
            SizedBox(width: 6),
            Text('서버(DB)에서 불러온 데이터예요.', style: TextStyle(fontSize: 12, color: AppColors.leaf)),
          ],
        );
      case CoastStatus.sample:
        return Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            color: AppColors.primary.withValues(alpha: 0.06),
            borderRadius: BorderRadius.circular(AppRadius.card),
          ),
          child: Row(
            children: [
              Expanded(
                child: Text.rich(
                  TextSpan(children: [
                    const TextSpan(text: '서버에 연결하지 못해 앱에 들어 있는 샘플을 보여 줘요.'),
                    if (reason != null) TextSpan(text: ' ($reason)', style: const TextStyle(color: AppColors.muted)),
                  ]),
                  style: const TextStyle(fontSize: 12, color: AppColors.primary),
                ),
              ),
              TextButton.icon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh, size: 14),
                label: const Text('다시 시도', style: TextStyle(fontSize: 12)),
                style: TextButton.styleFrom(foregroundColor: AppColors.primary),
              ),
            ],
          ),
        );
    }
  }
}
