import 'dart:math';

import 'ai_key_store.dart';

/// 로그인 안 한 사람의 풍덩이 무료 3번을 세려고 기기마다 만드는 임의 id. (docs/api.md 의 X-Anon-Id, 웹 lib/anonId.ts)
/// 이름 · 이메일과 이어지지 않는 아무 글자이고, 서버는 이것을 해시로만 적습니다.
/// 저장소를 쓸 수 없어도 만든 id 를 이번 실행 동안 씁니다(서버는 IP 로도 셉니다).
class AnonIdStore {
  AnonIdStore(this._vault, {String Function()? makeId}) : _id = (makeId ?? randomId)();
  final KeyVault _vault;
  String _id;

  String get id => _id;

  /// 서버가 받는 모양과 같습니다: 영문 · 숫자 · _ · - 16~64자.
  static bool isShape(String id) => RegExp(r'^[A-Za-z0-9_\-]{16,64}$').hasMatch(id);

  /// 보안 난수로 32자(16진수)를 만듭니다.
  static String randomId() {
    final r = Random.secure();
    return List.generate(16, (_) => r.nextInt(256).toRadixString(16).padLeft(2, '0')).join();
  }

  /// 앱을 켤 때 한 번. 보관한 id 가 있으면 그것을, 없거나 모양이 틀리면 지금 id 를 보관합니다.
  Future<void> load() async {
    try {
      final saved = await _vault.read();
      if (saved != null && isShape(saved)) {
        _id = saved;
        return;
      }
      await _vault.write(_id);
    } catch (_) {
      // 저장소를 쓸 수 없으면 이번 실행 동안만 지금 id 를 씁니다
    }
  }
}
