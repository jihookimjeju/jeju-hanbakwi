// 바당마당 3D: 웹(`/coast/3d`)에서 만든 3D 장면을 앱 안에 웹뷰로 띄웁니다.
// 왜 웹뷰? 3D(three.js)를 앱에서 다시 만들지 않고 웹 화면을 그대로 써서, 고칠 곳을 한 군데로 두려는 것입니다.
// 그래서 웹(Next.js)이 켜져 있어야 보입니다. 주소는 env.json 의 WEB_URL.
import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../app_scope.dart';
import '../coast.dart';
import '../theme.dart';
import '../widgets/links.dart';

class Sea3dScreen extends StatefulWidget {
  const Sea3dScreen({super.key, required this.url});
  final String url;

  /// 어디서든 바당마당 3D 를 엽니다. [spot] 은 장소 id, [mode] 는 물멍 · 줍깅 · 물질 · 서핑 · 요트 · 스노쿨, [sky] 는 day · sunset · night.
  static Future<void> open(BuildContext context, {String? spot, String? mode, String? sky}) {
    final url = seaUrl(AppScope.of(context).webUrl, spot: spot, mode: mode, sky: sky);
    return Navigator.of(context).push(MaterialPageRoute(builder: (_) => Sea3dScreen(url: url)));
  }

  @override
  State<Sea3dScreen> createState() => _Sea3dScreenState();
}

class _Sea3dScreenState extends State<Sea3dScreen> {
  late final WebViewController _controller;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController();
    // 크롬(Flutter 웹)에서는 iframe 으로 뜨고 아래 설정이 필요 없습니다(부르면 오류).
    if (!kIsWeb) {
      _controller
        ..setJavaScriptMode(JavaScriptMode.unrestricted) // 3D 는 자바스크립트로 그립니다
        ..setNavigationDelegate(NavigationDelegate(
          onPageFinished: (_) => mounted ? setState(() => _loading = false) : null,
          onWebResourceError: (e) {
            // 페이지 본문을 못 받았을 때만 오류로 봅니다(사진 하나가 안 와도 3D 는 보이므로)
            if (e.isForMainFrame == false || !mounted) return;
            setState(() {
              _loading = false;
              _error = '웹이 꺼져 있거나 닿지 않아요. (${e.description})';
            });
          },
        ));
    } else {
      _loading = false;
    }
    _controller.loadRequest(Uri.parse(widget.url));
  }

  void _reload() {
    setState(() {
      _loading = !kIsWeb;
      _error = null;
    });
    _controller.loadRequest(Uri.parse(widget.url));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('바당마당 3D'),
        actions: [
          IconButton(tooltip: '다시 불러오기', icon: const Icon(Icons.refresh), onPressed: _reload),
          IconButton(tooltip: '브라우저로 열기', icon: const Icon(Icons.open_in_new), onPressed: () => openLink(context, widget.url)),
        ],
      ),
      body: _error != null
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.cloud_off, size: 48, color: AppColors.muted),
                    const SizedBox(height: 12),
                    Text(_error!, textAlign: TextAlign.center),
                    const SizedBox(height: 4),
                    Text(widget.url, style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                    const SizedBox(height: 16),
                    FilledButton(onPressed: _reload, child: const Text('다시 시도')),
                  ],
                ),
              ),
            )
          : Stack(
              children: [
                WebViewWidget(
                  controller: _controller,
                  // 손가락 움직임을 바깥 화면이 아니라 3D 장면이 먼저 받게 합니다(돌려 보기 · 누르기).
                  gestureRecognizers: {Factory<OneSequenceGestureRecognizer>(() => EagerGestureRecognizer())},
                ),
                if (_loading) const LinearProgressIndicator(),
              ],
            ),
    );
  }
}
