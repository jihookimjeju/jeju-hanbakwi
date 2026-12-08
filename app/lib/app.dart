import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'auth/ai_key_store.dart';
import 'auth/anon_id_store.dart';
import 'auth/auth_service.dart';
import 'brand.dart';
import 'config.dart';
import 'controllers/chat_controller.dart';
import 'consent.dart';
import 'controllers/coast_controller.dart';
import 'controllers/consent_controller.dart';
import 'screens/home_shell.dart';
import 'theme.dart';
import 'widgets/consent_dialog.dart';

/// 앱의 뿌리. api 를 밖에서 받으므로 테스트에서 가짜를 넣을 수 있습니다.
class JejuApp extends StatefulWidget {
  JejuApp({super.key, required this.api, this.webUrl, AuthService? auth, AiKeyStore? aiKey, this.anonId, ConsentPending? consentPending})
      : auth = auth ?? AuthService.disabled(),
        aiKey = aiKey ?? AiKeyStore(MemoryKeyVault()),
        consentPending = consentPending ?? ConsentPending(MemoryKeyVault());
  final ApiClient api;

  /// 로그인 · 내 키. 주지 않으면 "로그인 설정 없음" 상태로 돌아서, 서버 없이도 앱이 켜집니다. (테스트에서는 가짜를 넣습니다)
  final AuthService auth;
  final AiKeyStore aiKey;

  /// 로그인 없이 풍덩이를 쓸 때의 기기 익명 id. 주지 않으면 메모리에만 (테스트)
  final AnonIdStore? anonId;

  /// 로그인 전 동의 창에서 동의한 '버전'을 구글에 다녀오는 동안 적어 두는 칸. 주지 않으면 메모리에만 (테스트)
  final ConsentPending consentPending;

  /// 사진 · 3D 를 받아 올 웹 주소. 주지 않으면 env.json 의 WEB_URL (테스트에서는 가짜 주소를 넣습니다)
  final String? webUrl;

  @override
  State<JejuApp> createState() => _JejuAppState();
}

class _JejuAppState extends State<JejuApp> {
  late final ShellController _shell = ShellController();
  // 해안 장소는 해안 지도 · 바당마당이 함께 쓰므로 한 번만 불러 여기 둡니다.
  late final CoastController _coast = CoastController(api: widget.api)..load();
  // 풍덩이 대화는 창을 닫았다 열어도 이어지도록 앱이 들고 있습니다.
  late final ChatController _chat = ChatController(api: widget.api, auth: widget.auth, keys: widget.aiKey, anon: widget.anonId);

  // 개인정보 수집 · 이용 동의 (로그인 전 · 로그인 뒤 창, 철회)
  late final ConsentController _consent = ConsentController(api: widget.api, auth: widget.auth, pending: widget.consentPending);

  @override
  void dispose() {
    _consent.dispose();
    _chat.dispose();
    _coast.dispose();
    _shell.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: widget.api,
      shell: _shell,
      coast: _coast,
      auth: widget.auth,
      aiKey: widget.aiKey,
      chat: _chat,
      consent: _consent,
      webUrl: widget.webUrl ?? Config.webUrl,
      child: MaterialApp(
        title: Brand.name,
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: const HomeShell(),
        // 동의 창은 어느 화면에서든 맨 위에 겹쳐 뜹니다
        builder: (context, child) => ConsentGate(controller: _consent, child: child ?? const SizedBox.shrink()),
      ),
    );
  }
}
