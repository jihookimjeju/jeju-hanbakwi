import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/anon_id_store.dart';

/// 쓰기 · 읽기가 막힌 저장소
class _BrokenVault implements KeyVault {
  @override
  Future<String?> read() async => throw Exception('막힘');
  @override
  Future<void> write(String key) async => throw Exception('막힘');
  @override
  Future<void> delete() async {}
}

void main() {
  test('처음이면 만든 id 를 보관하고, 다음 실행에는 같은 id', () async {
    final vault = MemoryKeyVault();
    final first = AnonIdStore(vault, makeId: () => 'aaaaaaaaaaaaaaaa1111');
    await first.load();
    expect(await vault.read(), 'aaaaaaaaaaaaaaaa1111');
    final next = AnonIdStore(vault, makeId: () => 'bbbbbbbbbbbbbbbb2222');
    await next.load();
    expect(next.id, 'aaaaaaaaaaaaaaaa1111');
  });

  test('보관된 값의 모양이 틀리면 새 id 로 바꾼다', () async {
    final vault = MemoryKeyVault();
    await vault.write('<script>');
    final store = AnonIdStore(vault, makeId: () => 'cccccccccccccccc3333');
    await store.load();
    expect(store.id, 'cccccccccccccccc3333');
    expect(await vault.read(), 'cccccccccccccccc3333');
  });

  test('저장소를 쓸 수 없어도 id 는 있다', () async {
    final store = AnonIdStore(_BrokenVault(), makeId: () => 'dddddddddddddddd4444');
    await store.load();
    expect(store.id, 'dddddddddddddddd4444');
  });

  test('보안 난수 id 는 서버가 받는 모양 (32자, 매번 다름)', () {
    final a = AnonIdStore.randomId();
    expect(AnonIdStore.isShape(a), isTrue);
    expect(a.length, 32);
    expect(AnonIdStore.randomId(), isNot(a));
    expect(AnonIdStore.isShape('short'), isFalse);
  });
}
