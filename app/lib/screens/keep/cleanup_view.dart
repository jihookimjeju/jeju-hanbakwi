// 해안쓰레기 줍는 법 (웹 app/coast/cleanup/page.tsx):
// 모래 해변이라 다르게 해야 하는 것 → 준비물 → 떠밀려 오는 쓰레기 → 위험한 쓰레기 → 나누기 → 버리기 → 함께 줍는 단체
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../data/cleanup_data.dart';
import '../../theme.dart';
import '../../widgets/common.dart';
import '../../widgets/links.dart';

class CleanupView extends StatelessWidget {
  const CleanupView({super.key});

  @override
  Widget build(BuildContext context) {
    return PageFrame(
      children: [
        const PageTitle(
          '해안쓰레기, 이렇게 주워요',
          english: 'How to pick up litter on a sandy beach',
          subtitle: '모래 해변은 길이나 공원과 달라요. 모래는 남기고 쓰레기만, 생물은 지키면서 줍는 방법이에요.',
        ),

        const SectionTitle('🏖️ 모래 해변이라서 다르게 하는 것'),
        for (var i = 0; i < kSandSteps.length; i++)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Box(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CircleAvatar(
                    radius: 15,
                    backgroundColor: AppColors.leaf,
                    child: Text('${i + 1}', style: const TextStyle(fontWeight: FontWeight.w700, color: Colors.white)),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(kSandSteps[i].title, style: const TextStyle(fontWeight: FontWeight.w700)),
                        Text(kSandSteps[i].body, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

        const SectionTitle('🎒 준비물'),
        for (final g in kCleanupGear)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Box(
              child: Row(
                children: [
                  Text(g.icon, style: const TextStyle(fontSize: 24)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(g.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                        Text(g.why, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

        const SectionTitle('🌊 바다에서 떠밀려 오는 쓰레기'),
        const Text(
          '해변 쓰레기는 여행자가 두고 간 것만이 아니에요. 바다를 떠돌다 파도와 바람에 밀려 올라오는 것도 많아요. 바당마당 줍깅 연습에서도 섞여 나와요.',
          style: TextStyle(fontSize: 14, color: AppColors.muted),
        ),
        const SizedBox(height: 10),
        for (final t in kTrashInfo.where((t) => t.drift))
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Box(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(children: [
                    Expanded(child: Text(t.kind, style: const TextStyle(fontWeight: FontWeight.w700))),
                    Tag(t.bin, color: AppColors.secondary),
                  ]),
                  const SizedBox(height: 4),
                  Text('어디서: ${t.from}', style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                  Text('💡 ${t.tip}', style: const TextStyle(fontSize: 14)),
                ],
              ),
            ),
          ),

        const SizedBox(height: 18),
        Box(
          color: AppColors.primary.withValues(alpha: 0.05),
          border: AppColors.primary.withValues(alpha: 0.3),
          borderWidth: 2,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Row(children: [
                Icon(Icons.gpp_maybe_outlined, color: AppColors.primary),
                SizedBox(width: 6),
                Text('이런 건 조심해요', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
              ]),
              const SizedBox(height: 8),
              for (final d in kDangerItems)
                Padding(padding: const EdgeInsets.only(bottom: 4), child: Text('⚠️ $d', style: const TextStyle(fontSize: 14))),
            ],
          ),
        ),

        const SectionTitle('♻️ 나눠 담기'),
        const Text(
          '바다에서 온 쓰레기는 소금기와 모래 때문에 재활용이 어려운 것도 많아요. 모래를 털고, 그 지역의 안내를 따라 주세요.',
          style: TextStyle(fontSize: 14, color: AppColors.muted),
        ),
        const SizedBox(height: 10),
        Box(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              for (var i = 0; i < kSortGuide.length; i++)
                Container(
                  decoration: BoxDecoration(
                    border: i == kSortGuide.length - 1 ? null : const Border(bottom: BorderSide(color: AppColors.line)),
                  ),
                  child: IntrinsicHeight(
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Container(
                          width: 96,
                          color: AppColors.mist,
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          child: Text(kSortGuide[i].bin, style: const TextStyle(fontWeight: FontWeight.w600, color: AppColors.secondary)),
                        ),
                        Expanded(
                          child: Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                            child: Text(kSortGuide[i].items, style: const TextStyle(fontSize: 14)),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),

        const SectionTitle('🗑️ 주운 뒤에는'),
        for (final d in kDropOff)
          Padding(padding: const EdgeInsets.only(bottom: 8), child: Box(child: Text(d, style: const TextStyle(fontSize: 14)))),
        for (final l in kCleanupLinks) LinkTile(link: l),

        const SectionTitle('함께 줍는 제주 단체 · 캠페인', icon: Icons.groups_outlined, iconColor: AppColors.leaf),
        const Text(
          '혼자보다 함께하면 더 많이, 더 안전하게 주울 수 있어요. 모임 날짜와 신청 방법은 단체마다 공지가 달라 적지 않았어요. 각 단체의 공식 인스타그램에서 확인하세요.',
          style: TextStyle(fontSize: 14, color: AppColors.muted),
        ),
        const SizedBox(height: 10),
        for (final g in kCleanupGroups)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Box(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Tag(g.kind, color: AppColors.secondary, background: AppColors.secondary.withValues(alpha: 0.1)),
                  const SizedBox(height: 4),
                  Text(g.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                  Text(g.nameEn, style: const TextStyle(fontSize: 12, color: AppColors.secondary)),
                  const SizedBox(height: 8),
                  Text(g.intro, style: const TextStyle(fontSize: 14)),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: [
                      for (final a in g.activities) Tag(a, color: AppColors.leaf, background: AppColors.leaf.withValues(alpha: 0.1)),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(g.join, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                  const SizedBox(height: 10),
                  OutlinedButton.icon(
                    onPressed: () => openLink(context, g.link.url),
                    icon: const Icon(Icons.open_in_new, size: 16, color: AppColors.secondary),
                    label: Text(g.link.label, style: const TextStyle(color: AppColors.secondary)),
                    style: OutlinedButton.styleFrom(side: const BorderSide(color: AppColors.secondary)),
                  ),
                ],
              ),
            ),
          ),
        Text('🔎 ${kFindMore.what}', style: const TextStyle(fontSize: 14)),
        Align(
          alignment: Alignment.centerLeft,
          child: TextButton.icon(
            onPressed: () => openLink(context, kFindMore.url),
            icon: const Icon(Icons.open_in_new, size: 16),
            label: Text(kFindMore.label),
            style: TextButton.styleFrom(foregroundColor: AppColors.secondary),
          ),
        ),
        const Text(
          '학습용 소개예요. 단체와 협의해 만든 내용이 아니며, 2026-11-30 에 각 공식 채널이 열려 있는 것을 확인했어요.',
          style: TextStyle(fontSize: 11, color: AppColors.muted),
        ),
        const SizedBox(height: 20),
        FilledButton.icon(
          onPressed: () => AppScope.of(context).shell.go(AppTab.sea),
          icon: const Icon(Icons.directions_walk),
          label: const Text('바당마당에서 줍깅 연습하기'),
          style: FilledButton.styleFrom(backgroundColor: AppColors.leaf),
        ),
      ],
    );
  }
}
