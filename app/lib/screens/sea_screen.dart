// 바당마당: 장소와 하고 싶은 것을 고르면 웹의 3D 장면(웹뷰)으로 들어갑니다.
// 3D 없이도 해 볼 수 있게 줍깅 나누기 연습 · 물멍 숨쉬기 · 캐릭터와 이야기 나누기를 앱 화면으로 옮겼습니다.
// (웹 components/sea/SeaPlayground.tsx 의 동작 바 · 미션 · NpcTalk 를 앱에 맞게 나눈 것)
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../data/sample_places.dart';
import '../data/talk_data.dart';
import '../theme.dart';
import '../widgets/common.dart';
import '../widgets/npc_talk.dart';
import '../widgets/plogging_game.dart';
import '../widgets/calm_breath.dart';
import 'sea_3d_screen.dart';

/// 바당마당에서 할 수 있는 것 (웹 SeaPlayground 의 MODES 와 같음)
const _modes = [
  (mode: '물멍', emoji: '🌊', hint: '가만히 파도를 보며 숨 고르기'),
  (mode: '줍깅', emoji: '🛍️', hint: '모래 위 쓰레기를 눌러 줍고 나눠 버리기'),
  (mode: '물질', emoji: '🤿', hint: '해녀처럼 잠수했다 숨비소리 내기 (가상 체험)'),
  (mode: '서핑', emoji: '🏄', hint: "너울이 밀려오면 '일어서기'로 파도 타기"),
  (mode: '요트', emoji: '⛵', hint: '바다를 눌러 요트를 몰고 부표를 차례로 돌기'),
  (mode: '스노쿨', emoji: '🥽', hint: '바다속 정원의 생물을 찾아 이름표 보기'),
];

// 칩 글자에 이모지를 섞으면 크롬 실행에서 이모지 글꼴이 늦게 와 글자가 잘려 보여 글자만 씁니다.
const _skies = [(key: 'day', label: '낮'), (key: 'sunset', label: '노을'), (key: 'night', label: '밤')];

class SeaScreen extends StatefulWidget {
  const SeaScreen({super.key});

  @override
  State<SeaScreen> createState() => _SeaScreenState();
}

class _SeaScreenState extends State<SeaScreen> {
  String? _spot; // null 이면 첫 장소
  String _mode = '물멍';
  String _sky = 'day';

  @override
  Widget build(BuildContext context) {
    final coast = AppScope.of(context).coast;
    return ListenableBuilder(
      listenable: coast,
      builder: (context, _) {
        // 장소 목록은 서버에서. 불러오는 동안에도 고를 수 있게 그동안은 샘플을 씁니다.
        final places = coast.places.isNotEmpty ? coast.places : kSamplePlaces;
        final spot = places.firstWhere((p) => p.id == _spot, orElse: () => places.first);
        final hint = _modes.firstWhere((m) => m.mode == _mode).hint;
        return PageFrame(
          children: [
            const PageTitle('바당마당', subtitle: '장소와 하고 싶은 것을 고르고 3D 바다로 풍덩! 3D 는 웹 화면을 앱 안에 띄워 보여 줘요.'),
            const SizedBox(height: 16),
            Box(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('어느 바당?', style: TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    initialValue: spot.id,
                    isExpanded: true,
                    decoration: const InputDecoration(prefixIcon: Icon(Icons.place_outlined)),
                    items: [
                      for (final p in places) DropdownMenuItem(value: p.id, child: Text('${p.name} (${p.area})')),
                    ],
                    onChanged: (id) => setState(() => _spot = id),
                  ),
                  const SizedBox(height: 14),
                  const Text('무엇을 해 볼까요?', style: TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 6),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final m in _modes)
                        ChoiceChip(
                          label: Text('${m.emoji} ${m.mode}'),
                          selected: m.mode == _mode,
                          onSelected: (_) => setState(() => _mode = m.mode),
                        ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(hint, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                  const SizedBox(height: 14),
                  const Text('하늘', style: TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 6),
                  ChoiceRow<String>(
                    values: [for (final s in _skies) s.key],
                    selected: _sky,
                    label: (k) => _skies.firstWhere((s) => s.key == k).label,
                    onSelected: (k) => setState(() => _sky = k),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      onPressed: () => Sea3dScreen.open(context, spot: spot.id, mode: _mode, sky: _sky),
                      icon: const Icon(Icons.view_in_ar),
                      label: Text('${spot.name}에서 3D 로 풍덩'),
                    ),
                  ),
                ],
              ),
            ),
            const SectionTitle('🛍️ 줍깅 나누기 연습', icon: null),
            const Text(
              '해변에서 주운 쓰레기를 맞는 수거함에 나눠 담아 보세요. 바다에서 떠밀려 온 해양쓰레기도 섞여 나와요.',
              style: TextStyle(fontSize: 14, color: AppColors.muted),
            ),
            const SizedBox(height: 10),
            const PloggingGame(),
            const SectionTitle('🌊 물멍 숨쉬기'),
            const CalmBreath(),
            const SectionTitle('💬 바닷가 사람들과 이야기'),
            const Text('질문을 누르면 대답이 바뀌어요. 미리 적어 둔 대답이에요.', style: TextStyle(fontSize: 14, color: AppColors.muted)),
            const SizedBox(height: 10),
            const NpcTalk(
              name: '해녀 숨비',
              emoji: '🤿',
              badge: AppColors.ink,
              greeting: kHaenyeoGreeting,
              talks: kHaenyeoTalks,
              note: '제주어 표현은 학습용으로 쓴 것이라 실제 마을 말과 다를 수 있어요.',
            ),
            const SizedBox(height: 12),
            const NpcTalk(
              name: '바다 지킴이 바당이',
              emoji: '🦺',
              badge: AppColors.leaf,
              greeting: kKeeperGreeting,
              talks: kKeeperTalks,
              note: '화면 속 가상의 캐릭터예요. 버리는 요일 · 방법은 동네 안내를 따라 주세요.',
            ),
          ],
        );
      },
    );
  }
}
