import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'api/api_client.dart';
import 'app.dart';
import 'auth/ai_key_store.dart';
import 'auth/anon_id_store.dart';
import 'auth/auth_service.dart';
import 'consent.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 한글 글꼴을 먼저 다 불러온 뒤 화면을 그립니다.
  // 글꼴이 늦게 오면 첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다(웹 실행에서 발생).
  await _loadFonts();

  // 로그인 준비 (Supabase 설정이 비어 있으면 건너뛰고, 풍덩이만 "로그인 설정이 아직 없어요" 가 됩니다).
  final auth = await createAuthService();

  // 내 Gemini 키는 기기 보안 저장소에서 꺼냅니다 (없으면 그대로 진행).
  final aiKey = AiKeyStore(SecureKeyVault());
  await aiKey.load();

  // 로그인 없이 풍덩이를 쓸 때 무료 3번을 세는 기기 익명 id (보안 저장소에 한 번 만들어 둠)
  final anonId = AnonIdStore(SecureKeyVault('jeju_hanbakwi_anon_id'));
  await anonId.load();

  // 로그인 전 동의 창에서 동의한 버전(구글에 다녀오는 동안만 적어 둠)
  final consentPending = ConsentPending(SecureKeyVault('jeju_hanbakwi_consent_pending'));

  runApp(JejuApp(api: ApiClient(), auth: auth, aiKey: aiKey, anonId: anonId, consentPending: consentPending));
}

Future<void> _loadFonts() async {
  final loader = FontLoader('Pretendard')
    ..addFont(rootBundle.load('assets/fonts/Pretendard-Regular.otf'))
    ..addFont(rootBundle.load('assets/fonts/Pretendard-Bold.otf'));
  await loader.load();
}
