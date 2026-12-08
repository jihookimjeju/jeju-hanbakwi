// 개인정보 수집 · 이용 동의의 순수 함수와 모양. 화면 없이 테스트합니다. (서버 약속: docs/api.md 의 /consent, 웹 lib/consent.ts)
import 'auth/ai_key_store.dart';
import 'privacy.dart';

/// GET · POST /consent 의 응답
class ConsentStatus {
  const ConsentStatus({required this.version, required this.agreed, this.agreedAt});
  final String version;
  final bool agreed;
  final String? agreedAt;

  factory ConsentStatus.fromJson(Map<String, dynamic> json) => ConsentStatus(
        version: json['version'] as String? ?? '',
        agreed: json['agreed'] == true,
        agreedAt: json['agreed_at'] as String?,
      );
}

/// 필수 항목 둘이 모두 체크돼야 동의할 수 있어요.
bool canAgree(bool privacy, bool age14) => privacy && age14;

/// 로그인한 뒤 어떻게 할지: 이미 동의 → 그대로 / 로그인 전에 동의해 둠 → 서버에 기록 / 아니면 동의 창
enum AfterLogin { ready, record, ask }

AfterLogin afterLogin(ConsentStatus status, {required bool pending}) {
  if (status.agreed) return AfterLogin.ready;
  return pending ? AfterLogin.record : AfterLogin.ask;
}

/// 로그인 전 동의 창에서 동의한 뒤 구글에 다녀오면 앱이 다시 열릴 수 있어요. 그 사이에 '이 버전에 동의했다'를 기기에 잠깐 적어 두고,
/// 돌아와 로그인이 확인되면 서버에 기록한 뒤 지웁니다. (개인정보가 아닌 버전 글자뿐)
class ConsentPending {
  ConsentPending(this._vault);
  final KeyVault _vault;

  Future<void> save([String version = privacyVersion]) async {
    try {
      await _vault.write(version);
    } catch (_) {
      // 저장할 수 없으면 돌아온 뒤 동의 창이 한 번 더 떠요 (막히지는 않음)
    }
  }

  /// 지금 방침 버전에 대해 적어 둔 동의가 있는지
  Future<bool> has([String version = privacyVersion]) async {
    try {
      return await _vault.read() == version;
    } catch (_) {
      return false;
    }
  }

  Future<void> clear() async {
    try {
      await _vault.delete();
    } catch (_) {
      // 지울 수 없으면 같은 버전일 때 다시 쓰일 뿐이에요
    }
  }
}
