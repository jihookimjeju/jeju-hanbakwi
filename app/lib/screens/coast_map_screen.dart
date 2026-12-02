// 해안 지도: 칩으로 거르고, 지도(모식도) → 고른 장소 → 섬 한 바퀴 순서의 목록. (웹 app/coast/page.tsx)
// 웹은 넓은 화면에서 목록과 지도를 나란히 두지만, 휴대폰은 좁아서 위아래로 쌓습니다.
// 장소 데이터는 서버(GET /coast/spots)에서 받고, 서버에 닿지 못하면 앱에 든 샘플로 대신합니다. (CoastController)
import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../coast.dart';
import '../controllers/coast_controller.dart';
import '../models/coast_place.dart';
import '../theme.dart';
import '../widgets/coast_map_view.dart';
import '../widgets/common.dart';
import '../widgets/data_source_note.dart';
import '../widgets/links.dart';
import '../widgets/place_details.dart';
import '../widgets/place_photo.dart';
import '../widgets/state_views.dart';
import 'sea_3d_screen.dart';

class CoastMapScreen extends StatefulWidget {
  const CoastMapScreen({super.key});

  @override
  State<CoastMapScreen> createState() => _CoastMapScreenState();
}

class _CoastMapScreenState extends State<CoastMapScreen> {
  final _scroll = ScrollController();

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  /// 목록에서 고르면 위의 지도 · 자세한 내용이 보이도록 맨 위로 올립니다.
  void _pickFromList(CoastController c, String id) {
    c.select(id);
    if (_scroll.hasClients) _scroll.animateTo(0, duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
  }

  @override
  Widget build(BuildContext context) {
    final c = AppScope.of(context).coast;
    return ListenableBuilder(
      listenable: c,
      builder: (context, _) {
        final list = c.visible;
        final groups = groupByArea(list);
        final selected = c.selected;
        return PageFrame(
          controller: _scroll,
          children: [
            const PageTitle('해안 지도', subtitle: '${Coast.tagline}. 마음에 드는 곳을 골라 3D 로 먼저 걸어 보세요.'),
            const SizedBox(height: 8),
            DataSourceNote(status: c.status, reason: c.reason, onRetry: c.load),
            const SizedBox(height: 14),
            ChoiceRow<SpotTab>(values: SpotTab.values, selected: c.tab, label: (t) => t.label, onSelected: c.setTab),
            const SizedBox(height: 8),
            ChoiceRow<String?>(
              values: const [null, ...kAreaOrder],
              selected: c.area,
              label: (a) => a ?? '전체',
              onSelected: c.setArea,
            ),
            const SizedBox(height: 16),
            CoastMapView(places: list, selectedId: c.selectedId, onSelect: c.select, showToilets: c.showToilets),
            CheckboxListTile(
              value: c.showToilets,
              onChanged: (v) => c.toggleToilets(v ?? false),
              title: const Text('지도에 공중화장실 함께 보기', style: TextStyle(fontSize: 14)),
              controlAffinity: ListTileControlAffinity.leading,
              contentPadding: EdgeInsets.zero,
              dense: true,
              activeColor: AppColors.toilet,
            ),
            if (selected != null)
              PlaceDetails(place: selected, onOpen3d: (mode) => Sea3dScreen.open(context, spot: selected.id, mode: mode))
            else
              const EmptyView(message: '지도에서 핀을 누르거나 목록에서 장소를 고르세요.', icon: Icons.touch_app_outlined),
            const SizedBox(height: 12),
            if (c.status == CoastStatus.loading)
              const LoadingView(message: '해안 장소를 불러오는 중…')
            else if (groups.isEmpty)
              const Padding(
                padding: EdgeInsets.only(top: 12),
                child: EmptyView(message: '이 조건에 맞는 장소가 없어요. 다른 지역이나 종류를 골라 보세요.'),
              ),
            for (var i = 0; i < groups.length; i++) ...[
              Padding(
                padding: const EdgeInsets.only(top: 16, bottom: 8),
                child: Row(
                  children: [
                    CircleAvatar(
                      radius: 12,
                      backgroundColor: AppColors.secondary,
                      child: Text('${i + 1}', style: const TextStyle(fontSize: 12, color: Colors.white)),
                    ),
                    const SizedBox(width: 8),
                    Text('${groups[i].area} 해안', style: const TextStyle(fontWeight: FontWeight.w700)),
                    const SizedBox(width: 6),
                    Text('${groups[i].places.length}곳', style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                  ],
                ),
              ),
              for (final p in groups[i].places)
                _PlaceRow(place: p, selected: p.id == c.selectedId, onTap: () => _pickFromList(c, p.id)),
            ],
            const OfficialLinks(),
          ],
        );
      },
    );
  }
}

/// 목록 한 줄: 작은 사진 · 이름 · 한 줄 소개 · 꼬리표
class _PlaceRow extends StatelessWidget {
  const _PlaceRow({required this.place, required this.selected, required this.onTap});
  final CoastPlace place;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = place;
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Material(
        color: AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
          side: BorderSide(color: selected ? AppColors.primary : AppColors.line, width: selected ? 2 : 1),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                PlacePhotoView(photo: p.photo, name: p.name, compact: true),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(p.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text(p.oneLine, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                      const SizedBox(height: 4),
                      Wrap(
                        spacing: 4,
                        runSpacing: 4,
                        children: [
                          Tag(p.kind),
                          if (p.plogging) Tag('줍깅', color: AppColors.leaf, background: AppColors.leaf.withValues(alpha: 0.1)),
                          if (p.dolphin != null)
                            Tag('🐬 돌고래', color: AppColors.secondary, background: AppColors.secondary.withValues(alpha: 0.1)),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
