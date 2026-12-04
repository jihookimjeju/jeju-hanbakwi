import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../coast.dart';
import '../models/coast_place.dart';
import '../theme.dart';
import 'links.dart';

/// 해안 장소의 사진 + 출처(찍은 사람 · 라이선스 · 원본). 사진 파일은 웹(`web/public/coast`)에서 받아 옵니다.
/// 예시 사진이면 "예시 사진 · ○○ 아님" 이라고 밝힙니다. 사진을 못 받으면 바다색 대체 그림을 보여 줍니다.
class PlacePhotoView extends StatelessWidget {
  const PlacePhotoView({super.key, required this.photo, required this.name, this.compact = false});
  final PlacePhoto? photo;
  final String name;
  final bool compact; // 목록용 작은 네모

  @override
  Widget build(BuildContext context) {
    final p = photo;
    if (compact) {
      return ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: SizedBox(
          width: 64,
          height: 64,
          child: p == null
              ? const _Fallback(iconSize: 20)
              : Stack(
                  fit: StackFit.expand,
                  children: [
                    Opacity(opacity: p.example ? 0.7 : 1, child: _image(context, p, 20)),
                    if (p.example)
                      Align(
                        alignment: Alignment.bottomCenter,
                        child: Container(
                          width: double.infinity,
                          color: AppColors.ink.withValues(alpha: 0.6),
                          child: const Text('예시', textAlign: TextAlign.center, style: TextStyle(fontSize: 9, color: Colors.white)),
                        ),
                      ),
                  ],
                ),
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(AppRadius.card),
          child: AspectRatio(
            aspectRatio: 16 / 9,
            child: p == null
                ? const _Fallback(iconSize: 32)
                : Stack(
                    fit: StackFit.expand,
                    children: [
                      Semantics(label: p.example ? '제주 해안 예시 사진 ($name 아님)' : '$name 사진', child: _image(context, p, 32)),
                      if (p.example)
                        Positioned(
                          left: 8,
                          top: 8,
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppColors.ink.withValues(alpha: 0.7),
                              borderRadius: BorderRadius.circular(AppRadius.pill),
                            ),
                            child: Text('예시 사진 · $name 아님',
                                style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.white)),
                          ),
                        ),
                    ],
                  ),
          ),
        ),
        if (p != null)
          Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Wrap(
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Text('사진: ${p.credit}', style: const TextStyle(fontSize: 11, color: AppColors.muted)),
                if (p.sourceUrl.isNotEmpty)
                  GestureDetector(
                    onTap: () => openLink(context, p.sourceUrl),
                    child: const Text(' · 원본',
                        style: TextStyle(fontSize: 11, color: AppColors.muted, decoration: TextDecoration.underline)),
                  ),
              ],
            ),
          ),
      ],
    );
  }

  Widget _image(BuildContext context, PlacePhoto p, double iconSize) {
    final fallback = _Fallback(iconSize: iconSize);
    return Image.network(
      photoUrl(AppScope.of(context).webUrl, p.url),
      fit: BoxFit.cover,
      // 받아 오는 동안에도 대체 그림을 깔아 두면 깜빡임이 적습니다.
      loadingBuilder: (context, child, progress) => progress == null ? child : fallback,
      // 웹이 꺼져 있으면 사진을 못 받으므로 대체 그림으로 (화면이 죽지 않게)
      errorBuilder: (context, error, stack) => fallback,
    );
  }
}

/// 바다색 대체 그림
class _Fallback extends StatelessWidget {
  const _Fallback({required this.iconSize});
  final double iconSize;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFFA7E3C4), AppColors.secondary],
        ),
      ),
      child: Center(child: Icon(Icons.waves, size: iconSize, color: Colors.white)),
    );
  }
}
