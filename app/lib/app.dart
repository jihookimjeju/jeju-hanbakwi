import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'brand.dart';
import 'config.dart';
import 'controllers/coast_controller.dart';
import 'screens/home_shell.dart';
import 'theme.dart';

/// 앱의 뿌리. api 를 밖에서 받으므로 테스트에서 가짜를 넣을 수 있습니다.
class JejuApp extends StatefulWidget {
  const JejuApp({super.key, required this.api, this.webUrl});
  final ApiClient api;

  /// 사진 · 3D 를 받아 올 웹 주소. 주지 않으면 env.json 의 WEB_URL (테스트에서는 가짜 주소를 넣습니다)
  final String? webUrl;

  @override
  State<JejuApp> createState() => _JejuAppState();
}

class _JejuAppState extends State<JejuApp> {
  late final ShellController _shell = ShellController();
  // 해안 장소는 해안 지도 · 바당마당이 함께 쓰므로 한 번만 불러 여기 둡니다.
  late final CoastController _coast = CoastController(api: widget.api)..load();

  @override
  void dispose() {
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
      webUrl: widget.webUrl ?? Config.webUrl,
      child: MaterialApp(
        title: Brand.name,
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: const HomeShell(),
      ),
    );
  }
}
