// 바다 지키기: 작은 탭 두 개(안전 · 매너 / 줍깅 방법). 웹은 /coast/guide 와 /coast/cleanup 두 주소를 KeepTabs 로 오갑니다.
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../theme.dart';
import 'keep/cleanup_view.dart';
import 'keep/guide_view.dart';

class KeepScreen extends StatelessWidget {
  const KeepScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final shell = AppScope.of(context).shell;
    return ListenableBuilder(
      listenable: shell,
      builder: (context, _) {
        return Column(
          children: [
            SafeArea(
              bottom: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
                child: SegmentedButton<int>(
                  segments: const [
                    ButtonSegment(value: 0, icon: Icon(Icons.support), label: Text('안전 · 매너')),
                    ButtonSegment(value: 1, icon: Icon(Icons.shopping_bag_outlined), label: Text('줍깅 방법')),
                  ],
                  selected: {shell.keepTab},
                  showSelectedIcon: false,
                  onSelectionChanged: (s) => shell.goKeep(s.first),
                  style: SegmentedButton.styleFrom(
                    selectedBackgroundColor: AppColors.secondary,
                    selectedForegroundColor: Colors.white,
                  ),
                ),
              ),
            ),
            Expanded(
              // 두 화면의 스크롤 위치를 각각 지키려고 IndexedStack 을 씁니다.
              child: IndexedStack(index: shell.keepTab, children: const [GuideView(), CleanupView()]),
            ),
          ],
        );
      },
    );
  }
}
