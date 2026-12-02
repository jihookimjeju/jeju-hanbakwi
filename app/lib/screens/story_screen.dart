// 바다 이야기: 제주 바다 생물 도감 → 해녀가 캐는 바다 것들 → 한치배 밤바다 → 해양 축제 (웹 app/coast/story/page.tsx)
// 맨 위 바로가기 칩을 누르면 그 구역으로 내려갑니다.
import 'package:flutter/material.dart';

import '../coast.dart';
import '../data/story_data.dart';
import '../theme.dart';
import '../widgets/common.dart';
import '../widgets/links.dart';
import 'sea_3d_screen.dart';

class StoryScreen extends StatefulWidget {
  const StoryScreen({super.key});

  @override
  State<StoryScreen> createState() => _StoryScreenState();
}

class _StoryScreenState extends State<StoryScreen> {
  String? _group; // 생물 무리. null 이면 전체
  // 바로가기가 찾아갈 구역 표시
  final _life = GlobalKey(), _seafood = GlobalKey(), _night = GlobalKey(), _festivals = GlobalKey();

  void _jump(GlobalKey key) {
    final ctx = key.currentContext;
    if (ctx != null) Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 300));
  }

  @override
  Widget build(BuildContext context) {
    final jumps = [
      // 이모지 대신 아이콘: 크롬 실행에서 이모지 글꼴이 늦게 오면 칩 글자가 잘려 보여서
      (key: _life, label: '바다 생물', icon: Icons.set_meal_outlined),
      (key: _seafood, label: '해녀가 캐는 것', icon: Icons.scuba_diving_outlined),
      (key: _night, label: '한치배 밤바다', icon: Icons.nightlight_outlined),
      (key: _festivals, label: '바다 축제', icon: Icons.celebration_outlined),
    ];
    return PageFrame(
      buildAll: true,
      children: [
        const PageTitle('바다 이야기', subtitle: '제주 바다에 사는 생물, 해녀가 캐는 것, 밤바다 풍경과 축제를 한곳에 모았어요.'),
        const SizedBox(height: 12),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              for (final j in jumps)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ActionChip(
                    avatar: Icon(j.icon, size: 18, color: AppColors.secondary),
                    label: Text(j.label),
                    onPressed: () => _jump(j.key),
                  ),
                ),
            ],
          ),
        ),

        // 바다 생물 도감
        SectionTitle('제주 바다 생물 도감', key: _life),
        ChoiceRow<String?>(
          values: const [null, ...kLifeGroups],
          selected: _group,
          label: (g) => g ?? '전체',
          onSelected: (g) => setState(() => _group = g),
        ),
        const SizedBox(height: 10),
        for (final l in lifeByGroup(kSeaLife, _group))
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Box(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CircleAvatar(
                    radius: 24,
                    backgroundColor: AppColors.secondary.withValues(alpha: 0.1),
                    child: Text(l.emoji, style: const TextStyle(fontSize: 22)),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text.rich(TextSpan(children: [
                          TextSpan(text: l.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                          if (l.jeju != null)
                            TextSpan(text: ' · ${l.jeju}', style: const TextStyle(fontWeight: FontWeight.w600, color: AppColors.leaf)),
                        ])),
                        const SizedBox(height: 2),
                        Text(l.what, style: const TextStyle(fontSize: 14)),
                        const SizedBox(height: 4),
                        Text('👀 ${l.tip}', style: const TextStyle(fontSize: 12, color: AppColors.secondary)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

        // 해녀가 캐는 바다 것들
        SectionTitle('해녀가 캐는 바다 것들', key: _seafood),
        const Text(
          '제주어 이름도 함께 알아 두세요. 잡는 철과 잡지 않는 기간(금채기)은 마을마다 달라요. 마을어장의 해산물은 해녀의 몫이라 여행자는 따지 않습니다.',
          style: TextStyle(fontSize: 14, color: AppColors.muted),
        ),
        const SizedBox(height: 10),
        GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 8,
          crossAxisSpacing: 8,
          childAspectRatio: 0.95,
          children: [
            for (final s in kSeafood)
              Box(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(s.emoji, style: const TextStyle(fontSize: 28)),
                    Text.rich(TextSpan(children: [
                      TextSpan(text: s.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                      TextSpan(text: ' · ${s.jeju}', style: const TextStyle(fontSize: 13, color: AppColors.leaf)),
                    ])),
                    const SizedBox(height: 2),
                    Expanded(
                      child: Text(s.what, style: const TextStyle(fontSize: 13, color: AppColors.muted), overflow: TextOverflow.fade),
                    ),
                  ],
                ),
              ),
          ],
        ),

        // 한치배 밤바다
        const SizedBox(height: 28),
        _NightSea(key: _night),

        // 바다 축제
        SectionTitle('제주 바다 축제', key: _festivals),
        const Text.rich(
          TextSpan(children: [
            TextSpan(text: '날짜는 해마다 바뀌어서 '),
            TextSpan(text: '예년 무렵', style: TextStyle(fontWeight: FontWeight.w700)),
            TextSpan(text: '만 적었어요. 꼭 공식 안내로 확인하세요.'),
          ]),
          style: TextStyle(fontSize: 14, color: AppColors.muted),
        ),
        const SizedBox(height: 10),
        for (final f in kFestivals)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Box(
              border: f.inSea ? AppColors.secondary.withValues(alpha: 0.4) : null,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (f.inSea) ...[
                    Tag('🏄 바다에서 즐기는 축제', color: AppColors.secondary, background: AppColors.secondary.withValues(alpha: 0.1)),
                    const SizedBox(height: 6),
                  ],
                  Text(f.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 2),
                  Text(f.what, style: const TextStyle(fontSize: 14)),
                  const SizedBox(height: 6),
                  Row(children: [
                    const Icon(Icons.place_outlined, size: 15, color: AppColors.muted),
                    const SizedBox(width: 4),
                    Expanded(child: Text(f.place, style: const TextStyle(fontSize: 14, color: AppColors.muted))),
                  ]),
                  Row(children: [
                    const Icon(Icons.calendar_today_outlined, size: 15, color: AppColors.secondary),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Text.rich(TextSpan(children: [
                        TextSpan(text: f.usually, style: const TextStyle(color: AppColors.secondary)),
                        const TextSpan(text: ' (확인 필요)', style: TextStyle(color: AppColors.muted)),
                      ]), style: const TextStyle(fontSize: 14)),
                    ),
                  ]),
                ],
              ),
            ),
          ),
        const OfficialLinks(),
      ],
    );
  }
}

/// 한치배가 밝히는 제주 밤바다: 수평선에 줄지은 집어등 불빛을 점으로 그린 장식 + 이야기
class _NightSea extends StatelessWidget {
  const _NightSea({super.key});

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(AppRadius.card),
      child: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [AppColors.nightSea, AppColors.nightSeaLight],
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(
              height: 110,
              child: LayoutBuilder(
                builder: (context, box) => Stack(
                  children: [
                    // 달
                    Positioned(
                      right: 28,
                      top: 18,
                      child: Container(
                        width: 30,
                        height: 30,
                        decoration: const BoxDecoration(
                          shape: BoxShape.circle,
                          color: Color(0xFFFDF6D8),
                          boxShadow: [BoxShadow(color: Color(0x59FDF6D8), blurRadius: 30, spreadRadius: 8)],
                        ),
                      ),
                    ),
                    // 수평선과 한치배 불빛
                    Positioned(left: 0, right: 0, bottom: 24, child: Container(height: 1, color: Colors.white24)),
                    for (final x in [0.08, 0.2, 0.31, 0.45, 0.58, 0.7, 0.83, 0.92])
                      Positioned(
                        left: box.maxWidth * x,
                        bottom: 20,
                        child: Container(
                          width: 8,
                          height: 8,
                          decoration: const BoxDecoration(
                            shape: BoxShape.circle,
                            color: Color(0xFFEAFFD0),
                            boxShadow: [BoxShadow(color: Color(0x8CDCFFBE), blurRadius: 14, spreadRadius: 6)],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
              child: DefaultTextStyle.merge(
                style: const TextStyle(color: Colors.white),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(children: [
                      const Icon(Icons.nightlight_round, size: 18, color: Colors.white),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(kNightSquid.title,
                            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: Colors.white)),
                      ),
                    ]),
                    const SizedBox(height: 8),
                    for (final line in kNightSquid.body)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 4),
                        child: Text(line, style: const TextStyle(fontSize: 14, color: Color(0xE6FFFFFF))),
                      ),
                    Text(kNightSquid.note, style: const TextStyle(fontSize: 12, color: Color(0xB3FFFFFF))),
                    const SizedBox(height: 12),
                    FilledButton(
                      onPressed: () => Sea3dScreen.open(context, sky: 'night'),
                      style: FilledButton.styleFrom(backgroundColor: Colors.white, foregroundColor: AppColors.ink),
                      child: const Text('바당마당에서 밤바다 보기 →'),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
