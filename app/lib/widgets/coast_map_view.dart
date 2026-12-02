// 지도 라이브러리 없이 그린 제주 해안 모식도입니다. 위치는 대략이에요. (웹 components/CoastMap.tsx 와 같은 그림)
// 핀을 누르면 그 장소가 선택됩니다.
import 'package:flutter/material.dart';

import '../coast.dart';
import '../data/toilets_data.dart';
import '../models/coast_place.dart';
import '../theme.dart';

/// 핀 색: 포구는 검정, 줍깅하기 좋은 해변은 초록, 그 밖의 명소는 주황
Color pinColor(CoastPlace p) => p.kind == '포구' ? AppColors.ink : (p.plogging ? AppColors.leaf : AppColors.primary);

class CoastMapView extends StatelessWidget {
  const CoastMapView({
    super.key,
    required this.places,
    required this.selectedId,
    required this.onSelect,
    this.showToilets = false,
  });

  final List<CoastPlace> places;
  final String? selectedId;
  final ValueChanged<String> onSelect;
  final bool showToilets;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(AppRadius.card),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: AppColors.mapSea,
          border: Border.all(color: AppColors.line),
          borderRadius: BorderRadius.circular(AppRadius.card),
        ),
        child: Column(
          children: [
            AspectRatio(
              aspectRatio: 2, // 웹과 같은 800 × 400
              child: LayoutBuilder(
                builder: (context, box) {
                  final size = box.biggest;
                  return GestureDetector(
                    onTapUp: (d) {
                      final hit = _nearest(d.localPosition, size);
                      if (hit != null) onSelect(hit.id);
                    },
                    child: Semantics(
                      label: '제주 해안 장소 지도(모식도). 핀을 누르면 장소를 고릅니다',
                      child: CustomPaint(
                        size: size,
                        painter: _CoastPainter(places: places, selectedId: selectedId, showToilets: showToilets),
                      ),
                    ),
                  );
                },
              ),
            ),
            Container(
              width: double.infinity,
              color: AppColors.surface,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              child: Wrap(
                spacing: 12,
                runSpacing: 2,
                children: [
                  const _Legend(color: AppColors.leaf, text: '줍깅하기 좋은 해변'),
                  const _Legend(color: AppColors.primary, text: '명소'),
                  const _Legend(color: AppColors.ink, text: '포구'),
                  if (showToilets) const _Legend(color: AppColors.toilet, text: '공중화장실 ($kToiletSource)'),
                  const Text('위치는 대략이에요 (모식도)', style: TextStyle(fontSize: 12, color: AppColors.muted)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// 누른 자리에서 가장 가까운 핀 (손가락으로 누르기 쉽게 24 픽셀 안이면 그 핀으로 봅니다)
  CoastPlace? _nearest(Offset tap, Size size) {
    CoastPlace? best;
    var bestDist = 24.0;
    for (final p in places) {
      final d = (project(p.lon, p.lat, size.width, size.height) - tap).distance;
      if (d < bestDist) {
        best = p;
        bestDist = d;
      }
    }
    return best;
  }
}

class _Legend extends StatelessWidget {
  const _Legend({required this.color, required this.text});
  final Color color;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(Icons.circle, size: 10, color: color),
        const SizedBox(width: 4),
        Text(text, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
      ],
    );
  }
}

class _CoastPainter extends CustomPainter {
  _CoastPainter({required this.places, required this.selectedId, required this.showToilets});
  final List<CoastPlace> places;
  final String? selectedId;
  final bool showToilets;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    final scale = w / 800; // 웹 그림(가로 800) 기준 크기를 화면 너비에 맞춥니다

    // 섬 모양
    final island = Path();
    for (var i = 0; i < kJejuOutline.length; i++) {
      final (lon, lat) = kJejuOutline[i];
      final pt = project(lon, lat, w, h);
      i == 0 ? island.moveTo(pt.dx, pt.dy) : island.lineTo(pt.dx, pt.dy);
    }
    island.close();
    canvas.drawPath(island, Paint()..color = AppColors.mapLand);
    canvas.drawPath(
      island,
      Paint()
        ..color = AppColors.secondary
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3 * scale
        ..strokeJoin = StrokeJoin.round,
    );

    // 한라산 자리 표시
    final halla = project(126.53, 33.36, w, h);
    canvas.drawCircle(halla, 14 * scale, Paint()..color = const Color(0xFFD9E6D2));
    _text(canvas, '한라산', halla + Offset(0, 26 * scale), 13 * scale, AppColors.muted, bold: false);

    // 공중화장실: 지금 목록에 있는 장소 근처 것만 작은 파란 점으로
    if (showToilets) {
      final shown = {for (final p in places) p.id};
      for (final t in kToilets.where((t) => shown.contains(t.spot))) {
        final pt = project(t.lon, t.lat, w, h);
        canvas.drawCircle(pt, 4 * scale, Paint()..color = Colors.white);
        canvas.drawCircle(pt, 3 * scale, Paint()..color = AppColors.toilet);
      }
    }

    // 장소 핀 (고른 핀은 크게, 이름표와 함께)
    CoastPlace? picked;
    for (final p in places) {
      final on = p.id == selectedId;
      if (on) picked = p;
      final pt = project(p.lon, p.lat, w, h);
      final r = (on ? 13 : 8) * scale + 2;
      canvas.drawCircle(pt, r + 3 * scale, Paint()..color = Colors.white);
      canvas.drawCircle(pt, r, Paint()..color = pinColor(p));
    }
    if (picked != null) {
      final pt = project(picked.lon, picked.lat, w, h);
      _text(canvas, picked.name, pt - Offset(0, 30 * scale + 6), 15 * scale + 2, AppColors.ink, bold: true, halo: true);
    }
  }

  void _text(Canvas canvas, String text, Offset center, double fontSize, Color color, {required bool bold, bool halo = false}) {
    final style = TextStyle(fontFamily: 'Pretendard', fontSize: fontSize, fontWeight: bold ? FontWeight.w700 : FontWeight.w400);
    if (halo) {
      // 흰 테두리를 먼저 그려 바다 · 땅 위에서도 글자가 잘 보이게 합니다
      final outline = TextPainter(
        text: TextSpan(
          text: text,
          style: style.copyWith(
            foreground: Paint()
              ..style = PaintingStyle.stroke
              ..strokeWidth = 4
              ..color = Colors.white,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      outline.paint(canvas, center - Offset(outline.width / 2, outline.height / 2));
    }
    final tp = TextPainter(text: TextSpan(text: text, style: style.copyWith(color: color)), textDirection: TextDirection.ltr)
      ..layout();
    tp.paint(canvas, center - Offset(tp.width / 2, tp.height / 2));
  }

  @override
  bool shouldRepaint(_CoastPainter old) =>
      old.places != places || old.selectedId != selectedId || old.showToilets != showToilets;
}
