import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import 'chat_screen.dart';
import 'coast_map_screen.dart';
import 'home_screen.dart';
import 'keep_screen.dart';
import 'sea_screen.dart';
import 'story_screen.dart';

/// 탭 5개를 담는 틀. 좁은 화면은 하단 탭, 넓은 화면(웹)은 왼쪽 메뉴.
/// 탭은 웹의 위쪽 메뉴(홈 · 해안 지도 · 바당마당 · 바다 이야기 · 바다 지키기)와 같습니다.
class HomeShell extends StatelessWidget {
  const HomeShell({super.key});

  static const _tabs = [
    (icon: Icons.home_outlined, selected: Icons.home, label: '홈'),
    (icon: Icons.map_outlined, selected: Icons.map, label: '해안 지도'),
    (icon: Icons.view_in_ar_outlined, selected: Icons.view_in_ar, label: '바당마당'),
    (icon: Icons.menu_book_outlined, selected: Icons.menu_book, label: '바다 이야기'),
    (icon: Icons.health_and_safety_outlined, selected: Icons.health_and_safety, label: '바다 지키기'),
  ];

  /// 모든 탭 오른쪽 아래에 떠 있는 풍덩이 단추 (웹의 ChatBot 단추와 같음)
  static Widget _chatButton(BuildContext context) => FloatingActionButton.extended(
        onPressed: () => openChat(context),
        backgroundColor: AppColors.secondary,
        foregroundColor: Colors.white,
        label: const Text('🐬 ${Chat.name}', style: TextStyle(fontWeight: FontWeight.w700)),
      );

  @override
  Widget build(BuildContext context) {
    final shell = AppScope.of(context).shell;
    return ListenableBuilder(
      listenable: shell,
      builder: (context, _) {
        // IndexedStack: 탭을 바꿔도 각 화면이 상태(고른 장소, 스크롤 위치)를 유지합니다.
        final body = IndexedStack(
          index: shell.tab.index,
          children: const [HomeScreen(), CoastMapScreen(), SeaScreen(), StoryScreen(), KeepScreen()],
        );
        void onSelect(int i) => shell.go(AppTab.values[i]);
        final wide = MediaQuery.sizeOf(context).width >= 768;
        if (wide) {
          return Scaffold(
            floatingActionButton: _chatButton(context),
            body: Row(
              children: [
                NavigationRail(
                  selectedIndex: shell.tab.index,
                  onDestinationSelected: onSelect,
                  labelType: NavigationRailLabelType.all,
                  backgroundColor: AppColors.surface,
                  leading: const Padding(
                    padding: EdgeInsets.symmetric(vertical: 16),
                    child: Text(Brand.name, style: TextStyle(fontWeight: FontWeight.w800, color: AppColors.leaf)),
                  ),
                  destinations: [
                    for (final t in _tabs)
                      NavigationRailDestination(icon: Icon(t.icon), selectedIcon: Icon(t.selected), label: Text(t.label)),
                  ],
                ),
                const VerticalDivider(width: 1, color: AppColors.line),
                Expanded(child: body),
              ],
            ),
          );
        }
        return Scaffold(
          body: body,
          floatingActionButton: _chatButton(context),
          bottomNavigationBar: NavigationBar(
            selectedIndex: shell.tab.index,
            onDestinationSelected: onSelect,
            labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
            destinations: [
              for (final t in _tabs) NavigationDestination(icon: Icon(t.icon), selectedIcon: Icon(t.selected), label: t.label),
            ],
          ),
        );
      },
    );
  }
}
