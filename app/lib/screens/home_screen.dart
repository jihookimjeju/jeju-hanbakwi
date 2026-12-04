// 첫 화면: 인사 → 기업 과제 '바당 미리 보기' 카드 + 입구 네 개. (웹 app/page.tsx 와 같은 구성)
// 웹의 움직이는 3D 그림(HeroSea) 자리는 앱에서 하늘 → 바다 그라데이션과 물결로 대신합니다.
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import '../widgets/common.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  static const _entries = [
    (tab: AppTab.sea, title: '바당마당', text: '아바타로 줍깅 · 물질 · 서핑 · 요트, 그리고 물멍', icon: Icons.view_in_ar),
    (tab: AppTab.coastMap, title: '해안 지도', text: '해변 · 포구 · 돌고래 보이는 곳을 섬 한 바퀴 순서로', icon: Icons.map),
    (tab: AppTab.story, title: '바다 이야기', text: '바다 생물 도감 · 해녀가 캐는 것 · 한치배 밤바다 · 축제', icon: Icons.menu_book),
    (tab: AppTab.keep, title: '바다 지키기', text: '안전 · 매너와 모래 해변 줍깅 방법', icon: Icons.health_and_safety),
  ];

  @override
  Widget build(BuildContext context) {
    final shell = AppScope.of(context).shell;
    return PageFrame(
      learning: false,
      children: [
        const SizedBox(height: 8),
        const Text(Brand.greeting, style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
        const SizedBox(height: 6),
        const Text(Brand.description, style: TextStyle(color: AppColors.muted)),
        const SizedBox(height: 20),
        ClipRRect(
          borderRadius: BorderRadius.circular(AppRadius.card),
          child: DecoratedBox(
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [AppColors.leaf, AppColors.secondary],
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const _Hero(),
                Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    children: [
                      for (final e in _entries)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 8),
                          child: Material(
                            color: Colors.white.withValues(alpha: 0.95),
                            borderRadius: BorderRadius.circular(AppRadius.card),
                            clipBehavior: Clip.antiAlias,
                            child: InkWell(
                              onTap: () => shell.go(e.tab),
                              child: Padding(
                                padding: const EdgeInsets.all(16),
                                child: Row(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Icon(e.icon, size: 22, color: AppColors.secondary),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(e.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                                          Text(e.text, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                                        ],
                                      ),
                                    ),
                                    const Icon(Icons.chevron_right, color: AppColors.muted),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

/// 카드 윗부분: 하늘 → 바다 그라데이션 위에 '학습용' 표시와 과제 제목
class _Hero extends StatelessWidget {
  const _Hero();

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 220,
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF9FDCEF), Color(0xFFCDEFF6), Color(0xFF7CCDE0)],
        ),
      ),
      child: Stack(
        children: [
          // 물결 세 줄 (장식)
          for (final (bottom, opacity) in [(18.0, 0.55), (44.0, 0.4), (70.0, 0.25)])
            Positioned(
              left: 0,
              right: 0,
              bottom: bottom,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [for (var i = 0; i < 7; i++) Icon(Icons.waves, size: 30, color: Colors.white.withValues(alpha: opacity))],
              ),
            ),
          Container(
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 40),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [AppColors.ink.withValues(alpha: 0.45), Colors.transparent],
              ),
            ),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('기업 과제 · 학습용', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.white)),
                SizedBox(height: 4),
                Text(Coast.title, style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: Colors.white)),
                SizedBox(height: 4),
                Text(Coast.description, style: TextStyle(fontSize: 14, color: Colors.white)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
