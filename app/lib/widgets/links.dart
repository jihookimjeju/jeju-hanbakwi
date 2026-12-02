// 바깥 공식 안내 링크. 운항 시간 · 요금 · 개방 여부 · 축제 날짜처럼 자주 바뀌는 정보는 지어내지 않고 여기로 보냅니다.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../data/guide_data.dart';
import '../models/content.dart';
import '../theme.dart';
import 'common.dart';

/// 링크를 바깥 브라우저로 엽니다. 열지 못하면 아래쪽에 알림을 띄웁니다(앱이 죽지 않게).
Future<void> openLink(BuildContext context, String url) async {
  final messenger = ScaffoldMessenger.maybeOf(context);
  var ok = false;
  try {
    ok = await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
  } catch (_) {
    ok = false;
  }
  if (!ok) messenger?.showSnackBar(SnackBar(content: Text('링크를 열지 못했어요: $url')));
}

/// 링크 한 줄: 이름 · 무엇을 확인하는 곳 · 바깥 링크 아이콘
class LinkTile extends StatelessWidget {
  const LinkTile({super.key, required this.link});
  final LinkInfo link;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Material(
        color: AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
          side: const BorderSide(color: AppColors.line),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () => openLink(context, link.url),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(link.label, style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.secondary)),
                      if (link.what.isNotEmpty) Text(link.what, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                    ],
                  ),
                ),
                const Icon(Icons.open_in_new, size: 16, color: AppColors.muted),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// "가기 전에 공식 안내에서 확인하세요" 상자
class OfficialLinks extends StatelessWidget {
  const OfficialLinks({super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 28),
      child: Box(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('가기 전에 공식 안내에서 확인하세요', style: TextStyle(fontWeight: FontWeight.w700)),
            const SizedBox(height: 4),
            const Text(
              '운항 시간 · 요금 · 개방 여부 · 축제 날짜는 자주 바뀌어서 이 화면에 적지 않았어요.',
              style: TextStyle(fontSize: 13, color: AppColors.muted),
            ),
            const SizedBox(height: 12),
            for (final l in kOfficialLinks) LinkTile(link: l),
          ],
        ),
      ),
    );
  }
}
