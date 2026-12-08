import 'package:flutter/material.dart';

import '../privacy.dart';
import '../theme.dart';
import 'links.dart';

/// 개인정보 처리방침 전문(글은 lib/privacy.dart). 동의 창 안과 처리방침 화면이 함께 씁니다.
class PolicyBody extends StatelessWidget {
  const PolicyBody({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('버전 $privacyVersion · 시행일 $privacyEffective', style: const TextStyle(color: AppColors.muted, fontSize: 12)),
        const SizedBox(height: 8),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(color: AppColors.mist, borderRadius: BorderRadius.circular(AppRadius.card)),
          child: const Text(policyIntro, style: TextStyle(color: AppColors.muted, fontSize: 12, height: 1.5)),
        ),
        for (final s in policySections) ...[
          const SizedBox(height: 16),
          Text(s.title, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
          if (s.table != null)
            for (final row in s.table!.rows)
              Container(
                width: double.infinity,
                margin: const EdgeInsets.only(top: 8),
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(border: Border.all(color: AppColors.line), borderRadius: BorderRadius.circular(AppRadius.card)),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(row.first, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
                    for (var i = 1; i < row.length; i++)
                      Padding(
                        padding: const EdgeInsets.only(top: 2),
                        child: Text('${s.table!.head[i]}: ${row[i]}', style: const TextStyle(fontSize: 12, height: 1.4)),
                      ),
                  ],
                ),
              ),
          for (final b in s.bullets)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text('• $b', style: const TextStyle(fontSize: 13, height: 1.5)),
            ),
        ],
        const SizedBox(height: 16),
        const Text('문의 창구', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
        TextButton(
          style: TextButton.styleFrom(padding: EdgeInsets.zero, alignment: Alignment.centerLeft),
          onPressed: () => openLink(context, privacyContactUrl),
          child: const Text(privacyContactUrl, style: TextStyle(fontSize: 12)),
        ),
      ],
    );
  }
}
