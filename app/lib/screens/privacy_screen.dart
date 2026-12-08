import 'package:flutter/material.dart';

import '../theme.dart';
import '../widgets/policy_body.dart';
import '../widgets/state_views.dart';

/// 개인정보 처리방침 화면. 풍덩이 창의 '개인정보 처리방침' 링크로 엽니다.
Future<void> openPrivacy(BuildContext context) =>
    Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const PrivacyScreen()));

class PrivacyScreen extends StatelessWidget {
  const PrivacyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.mist,
      appBar: AppBar(title: const Text('개인정보 처리방침', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
      body: const CenteredBody(
        maxWidth: 700,
        child: SingleChildScrollView(padding: EdgeInsets.all(16), child: PolicyBody()),
      ),
    );
  }
}
