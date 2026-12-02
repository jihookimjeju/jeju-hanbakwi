// 해안 지도에서 고른 장소의 자세한 내용: 사진 · 소개 · 돌고래 안내 · 3D 버튼 · 해수욕장 정보 · 근처 화장실
import 'package:flutter/material.dart';

import '../coast.dart';
import '../data/toilets_data.dart';
import '../models/coast_place.dart';
import '../models/content.dart';
import '../theme.dart';
import 'common.dart';
import 'links.dart';
import 'place_photo.dart';

class PlaceDetails extends StatelessWidget {
  const PlaceDetails({super.key, required this.place, required this.onOpen3d});
  final CoastPlace place;

  /// 3D 로 미리 보기 (mode 가 '줍깅' 이면 줍깅 모드로)
  final void Function(String? mode) onOpen3d;

  @override
  Widget build(BuildContext context) {
    final p = place;
    return Box(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          PlacePhotoView(photo: p.photo, name: p.name),
          const SizedBox(height: 12),
          Text('${p.area} · ${p.kind}${p.plogging ? ' · 줍깅 가능' : ''}',
              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.secondary)),
          const SizedBox(height: 2),
          Text(p.name, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
          const SizedBox(height: 4),
          Text(p.oneLine, style: const TextStyle(color: AppColors.muted)),
          if (p.viewOnly != null) ...[
            const SizedBox(height: 10),
            Box(color: AppColors.mist, border: AppColors.mist, padding: const EdgeInsets.all(12), child: Text('👀 ${p.viewOnly}')),
          ],
          if (p.story != null) ...[
            const SizedBox(height: 10),
            Box(color: AppColors.mist, border: AppColors.mist, padding: const EdgeInsets.all(12), child: Text('🌊 ${p.story}')),
          ],
          if (p.dolphin != null) ...[
            const SizedBox(height: 10),
            Box(
              color: AppColors.secondary.withValues(alpha: 0.05),
              border: AppColors.secondary.withValues(alpha: 0.3),
              padding: const EdgeInsets.all(12),
              child: Text.rich(TextSpan(children: [
                const TextSpan(text: '🐬 '),
                const TextSpan(text: '남방큰돌고래 ', style: TextStyle(fontWeight: FontWeight.w700)),
                TextSpan(text: p.dolphin),
              ])),
            ),
          ],
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              FilledButton.icon(
                onPressed: () => onOpen3d(null),
                icon: const Icon(Icons.view_in_ar, size: 18),
                label: const Text('3D 로 미리 보기'),
              ),
              if (p.plogging)
                OutlinedButton.icon(
                  onPressed: () => onOpen3d('줍깅'),
                  icon: const Icon(Icons.directions_walk, size: 18, color: AppColors.leaf),
                  label: const Text('여기서 줍깅해 보기', style: TextStyle(color: AppColors.leaf)),
                  style: OutlinedButton.styleFrom(side: const BorderSide(color: AppColors.leaf)),
                ),
            ],
          ),
          const SizedBox(height: 14),
          BeachInfoCard(place: p),
          const SizedBox(height: 14),
          NearbyToilets(place: p),
        ],
      ),
    );
  }
}

/// 해수욕장 정보: 공공데이터 '해양수산부_해수욕장정보 서비스'와 같은 항목. 샘플이라 모르는 숫자는 "공공데이터 연결 후".
class BeachInfoCard extends StatelessWidget {
  const BeachInfoCard({super.key, required this.place});
  final CoastPlace place;

  @override
  Widget build(BuildContext context) {
    final rows = [
      ('시도 · 구군', '제주 ${place.gugun}'),
      ('특징', place.beachKind.isEmpty ? '—' : place.beachKind),
      ('해변폭', meters(place.beachWidth)),
      ('해변 길이', meters(place.beachLength)),
    ];
    return Box(
      color: AppColors.mist,
      border: AppColors.mist,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.storage, size: 15, color: AppColors.secondary),
              SizedBox(width: 6),
              Text('해수욕장 정보', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
              SizedBox(width: 6),
              Tag('샘플 데이터', color: AppColors.primary, background: Color(0x1AF26B1D)),
            ],
          ),
          const SizedBox(height: 8),
          for (final (k, v) in rows)
            Padding(
              padding: const EdgeInsets.only(bottom: 2),
              child: Row(
                children: [
                  SizedBox(width: 90, child: Text(k, style: const TextStyle(fontSize: 14, color: AppColors.muted))),
                  Expanded(
                    child: Text(
                      v,
                      style: v == '공공데이터 연결 후'
                          ? const TextStyle(fontSize: 12, color: AppColors.muted)
                          : const TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ),
            ),
          const SizedBox(height: 6),
          const Text(
            "항목은 공공데이터포털 '해양수산부_해수욕장정보 서비스'와 같아요. 인증키를 받으면 실제 값으로 바뀝니다.",
            style: TextStyle(fontSize: 11, color: AppColors.muted),
          ),
        ],
      ),
    );
  }
}

/// 고른 장소 반경 1km 의 공중화장실을 작은 지도와 목록으로 보여 줍니다. (OpenStreetMap 자료)
class NearbyToilets extends StatelessWidget {
  const NearbyToilets({super.key, required this.place});
  final CoastPlace place;

  static const double _size = 200;

  @override
  Widget build(BuildContext context) {
    final toilets = toiletsNear(place.id);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text.rich(TextSpan(children: [
          const TextSpan(text: '🚻 근처 화장실 ', style: TextStyle(fontWeight: FontWeight.w700)),
          TextSpan(
            text: '반경 ${distanceText(kToiletRadius)} · ${toilets.length}곳',
            style: const TextStyle(fontSize: 13, color: AppColors.muted),
          ),
        ])),
        const SizedBox(height: 8),
        if (toilets.isEmpty)
          const Box(
            padding: EdgeInsets.all(14),
            child: Text(
              '지도 자료에 등록된 화장실이 없어요. 실제로 없다는 뜻은 아니니 현장 안내판이나 공식 안내로 확인하세요.',
              style: TextStyle(fontSize: 13, color: AppColors.muted),
            ),
          )
        else ...[
          Center(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(AppRadius.card),
              child: CustomPaint(
                size: const Size.square(_size),
                painter: _ToiletPainter(place: place, toilets: toilets),
              ),
            ),
          ),
          const SizedBox(height: 8),
          for (var i = 0; i < toilets.length; i++) _toiletRow(context, i, toilets[i]),
        ],
        const SizedBox(height: 6),
        Text(
          '주황 점: ${place.name} · 파란 점: 화장실 — 지도 자료: $kToiletSource. 개방 여부는 알 수 없으니 현장에서 확인하세요.',
          style: const TextStyle(fontSize: 11, color: AppColors.muted),
        ),
      ],
    );
  }

  Widget _toiletRow(BuildContext context, int i, Toilet t) {
    return InkWell(
      onTap: () => openLink(context, 'https://www.openstreetmap.org/?mlat=${t.lat}&mlon=${t.lon}#map=18/${t.lat}/${t.lon}'),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(
          children: [
            CircleAvatar(
              radius: 10,
              backgroundColor: AppColors.toilet,
              child: Text('${i + 1}', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: Colors.white)),
            ),
            const SizedBox(width: 8),
            Expanded(child: Text(t.name, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 14))),
            if (t.wheelchair) const Icon(Icons.accessible, size: 15, color: AppColors.secondary, semanticLabel: '휠체어 이용 가능'),
            const SizedBox(width: 6),
            Text(distanceText(t.meters), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
            const SizedBox(width: 6),
            const Icon(Icons.open_in_new, size: 14, color: AppColors.muted),
          ],
        ),
      ),
    );
  }
}

class _ToiletPainter extends CustomPainter {
  _ToiletPainter({required this.place, required this.toilets});
  final CoastPlace place;
  final List<Toilet> toilets;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width;
    final c = Offset(s / 2, s / 2);
    canvas.drawRect(Offset.zero & size, Paint()..color = AppColors.mapSea);
    canvas.drawCircle(c, s / 2 - 2, Paint()..color = AppColors.mapLand);
    canvas.drawCircle(
      c,
      s / 2 - 2,
      Paint()
        ..style = PaintingStyle.stroke
        ..color = AppColors.secondary,
    );
    canvas.drawCircle(
      c,
      s / 4,
      Paint()
        ..style = PaintingStyle.stroke
        ..color = const Color(0xFFCBD5E1),
    );
    _label(canvas, '500m', Offset(s / 2 + 18, s / 4 + 10));
    _label(canvas, '북 ↑', Offset(s / 2, 10));
    for (var i = 0; i < toilets.length; i++) {
      final t = toilets[i];
      final p = projectAround(place.lat, place.lon, t.lat, t.lon, kToiletRadius.toDouble(), s);
      canvas.drawCircle(p, 9, Paint()..color = Colors.white);
      canvas.drawCircle(p, 7, Paint()..color = AppColors.toilet);
      _label(canvas, '${i + 1}', p, color: Colors.white, bold: true); // 아래 목록의 번호와 같습니다
    }
    canvas.drawCircle(c, 10, Paint()..color = Colors.white);
    canvas.drawCircle(c, 8, Paint()..color = AppColors.primary);
  }

  void _label(Canvas canvas, String text, Offset center, {Color color = AppColors.muted, bool bold = false}) {
    final tp = TextPainter(
      text: TextSpan(
        text: text,
        style: TextStyle(fontFamily: 'Pretendard', fontSize: 9, color: color, fontWeight: bold ? FontWeight.w700 : null),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, center - Offset(tp.width / 2, tp.height / 2));
  }

  @override
  bool shouldRepaint(_ToiletPainter old) => old.place.id != place.id;
}
