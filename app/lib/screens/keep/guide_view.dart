// 안전 · 매너 안내 (웹 app/coast/guide/page.tsx). 해외 여행자도 읽을 수 있게 제목마다 영어 한 줄을 붙였습니다.
import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../data/guide_data.dart';
import '../../theme.dart';
import '../../widgets/common.dart';
import '../../widgets/links.dart';

/// 안내 아이콘 (해파리 아이콘이 없어 물결 아이콘을 함께 씁니다)
const Map<String, IconData> _icons = {
  'eye': Icons.visibility_outlined,
  'jellyfish': Icons.waves,
  'recycle': Icons.recycling,
  'fireworks': Icons.local_fire_department_outlined,
  'wave': Icons.waves,
  'toilet': Icons.shower_outlined,
};

class GuideView extends StatelessWidget {
  const GuideView({super.key});

  @override
  Widget build(BuildContext context) {
    return PageFrame(
      children: [
        const PageTitle('바다에서 지킬 것', subtitle: "Good manners for Jeju's coast — 바다도 지키고, 나도 지키는 약속이에요."),
        const SizedBox(height: 16),
        for (final n in kNotices)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Box(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CircleAvatar(
                    radius: 22,
                    backgroundColor: AppColors.secondary.withValues(alpha: 0.1),
                    child: Icon(_icons[n.icon] ?? Icons.info_outline, color: AppColors.secondary),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(n.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                        Text(n.titleEn, style: const TextStyle(fontSize: 12, color: AppColors.secondary)),
                        const SizedBox(height: 4),
                        Text(n.body, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

        // 다이빙 · 물놀이 사고
        const SizedBox(height: 18),
        Box(
          color: AppColors.primary.withValues(alpha: 0.05),
          border: AppColors.primary.withValues(alpha: 0.3),
          borderWidth: 2,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Row(children: [
                Icon(Icons.warning_amber_rounded, color: AppColors.primary),
                SizedBox(width: 6),
                Expanded(child: Text('다이빙 · 물놀이 사고가 잦은 곳', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700))),
              ]),
              const Text('Where diving and swimming accidents happen most', style: TextStyle(fontSize: 12, color: AppColors.secondary)),
              const SizedBox(height: 6),
              const Text(
                "장소별 사고 통계는 확인된 자료가 없어 특정 해변을 '위험한 곳'으로 적지 않았어요. 대신 사고가 자주 나는 곳의 유형을 알려 드려요. 지정된 위험구역은 아래 공식 안내에서 확인하세요.",
                style: TextStyle(fontSize: 14, color: AppColors.muted),
              ),
              const SizedBox(height: 12),
              for (final r in kRiskyPlaces)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Box(
                    border: AppColors.surface,
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('⚠️ ${r.title}', style: const TextStyle(fontWeight: FontWeight.w700)),
                        Text(r.body, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                      ],
                    ),
                  ),
                ),
              Box(
                border: AppColors.surface,
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(children: [
                      Icon(Icons.support, size: 18, color: AppColors.secondary),
                      SizedBox(width: 6),
                      Text('들어가기 전 다섯 가지 약속', style: TextStyle(fontWeight: FontWeight.w700)),
                    ]),
                    const SizedBox(height: 6),
                    for (var i = 0; i < kDiveRules.length; i++)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 2),
                        child: Text('${i + 1}. ${kDiveRules[i]}', style: const TextStyle(fontSize: 14)),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 10),
              for (final l in kSafetyLinks) LinkTile(link: l),
            ],
          ),
        ),

        // 해녀의 바다 낱말
        const SectionTitle('해녀의 바다 낱말'),
        const Text('${Coast.storyNote}. 바닷가에서 들리면 반가워해 주세요.', style: TextStyle(fontSize: 14, color: AppColors.muted)),
        const SizedBox(height: 10),
        for (final w in kHaenyeoWords)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Box(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(w.word, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.primary)),
                  Text(w.meaning, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                ],
              ),
            ),
          ),
        const OfficialLinks(),
      ],
    );
  }
}
