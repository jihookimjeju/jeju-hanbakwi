// 여러 화면이 함께 쓰는 작은 조각: 화면 틀, 제목, 칩 줄, 학습용 표시, 상자.
import 'package:flutter/material.dart';

import '../brand.dart';
import '../theme.dart';
import 'state_views.dart';

/// 탭 화면 공통 틀: 맨 위에 늘 '학습용' 표시를 붙이고(기업 과제 조건) 아래로 스크롤합니다.
class PageFrame extends StatelessWidget {
  const PageFrame({super.key, required this.children, this.controller, this.learning = true, this.buildAll = false});
  final List<Widget> children;
  final ScrollController? controller;
  final bool learning;

  /// true 면 화면 밖 부분까지 한 번에 그립니다. 바로가기(Scrollable.ensureVisible)로 아래 구역에 내려가려면
  /// 그 구역이 미리 만들어져 있어야 해서 씁니다. (ListView 는 보이는 부분만 만들어 바로가기가 닿지 않음)
  final bool buildAll;

  @override
  Widget build(BuildContext context) {
    final items = [
      if (learning) ...[const LearningBadge(), const SizedBox(height: 16)],
      ...children,
    ];
    const padding = EdgeInsets.fromLTRB(16, 12, 16, 32);
    return SafeArea(
      child: CenteredBody(
        child: buildAll
            ? SingleChildScrollView(
                controller: controller,
                padding: padding,
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: items),
              )
            : ListView(controller: controller, padding: padding, children: items),
      ),
    );
  }
}

/// 기업 과제 조건: 결과물에 '학습용'이라는 표시를 합니다.
class LearningBadge extends StatelessWidget {
  const LearningBadge({super.key});

  @override
  Widget build(BuildContext context) {
    return Box(
      color: AppColors.secondary.withValues(alpha: 0.06),
      border: AppColors.secondary.withValues(alpha: 0.3),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      child: const Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(Icons.school_outlined, size: 16, color: AppColors.secondary),
          SizedBox(width: 8),
          Expanded(child: Text(Coast.learningNote, style: TextStyle(fontSize: 12, color: AppColors.secondary))),
        ],
      ),
    );
  }
}

/// 화면 제목 + 설명
class PageTitle extends StatelessWidget {
  const PageTitle(this.title, {super.key, this.subtitle, this.english});
  final String title;
  final String? subtitle;
  final String? english; // 해외 여행자를 위한 영어 한 줄

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
        if (english != null) Text(english!, style: const TextStyle(fontSize: 12, color: AppColors.secondary)),
        if (subtitle != null) ...[
          const SizedBox(height: 6),
          Text(subtitle!, style: const TextStyle(color: AppColors.muted)),
        ],
      ],
    );
  }
}

/// 구역 제목
class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.icon, this.iconColor});
  final String text;
  final IconData? icon;
  final Color? iconColor;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 28, bottom: 10),
      child: Row(
        children: [
          if (icon != null) ...[Icon(icon, size: 20, color: iconColor ?? AppColors.secondary), const SizedBox(width: 6)],
          Expanded(child: Text(text, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700))),
        ],
      ),
    );
  }
}

/// 둥근 상자. 웹의 `rounded-card border bg-surface p-4` 와 같은 모양.
class Box extends StatelessWidget {
  const Box({super.key, required this.child, this.color, this.border, this.padding, this.borderWidth = 1});
  final Widget child;
  final Color? color;
  final Color? border;
  final EdgeInsetsGeometry? padding;
  final double borderWidth;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: padding ?? const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color ?? AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: border ?? AppColors.line, width: borderWidth),
      ),
      child: child,
    );
  }
}

/// 작은 알약 꼬리표 (해변 · 줍깅 · 🐬 돌고래 등)
class Tag extends StatelessWidget {
  const Tag(this.text, {super.key, this.color = AppColors.ink, this.background = AppColors.mist});
  final String text;
  final Color color;
  final Color background;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(color: background, borderRadius: BorderRadius.circular(AppRadius.pill)),
      child: Text(text, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: color)),
    );
  }
}

/// 가로로 밀어 보는 칩 줄. 하나만 고를 수 있습니다.
class ChoiceRow<T> extends StatelessWidget {
  const ChoiceRow({super.key, required this.values, required this.selected, required this.label, required this.onSelected});
  final List<T> values;
  final T selected;
  final String Function(T value) label;
  final ValueChanged<T> onSelected;

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          for (final v in values)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(label: Text(label(v)), selected: v == selected, onSelected: (_) => onSelected(v)),
            ),
        ],
      ),
    );
  }
}
