import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/coast.dart';
import 'package:jeju_hanbakwi/controllers/coast_controller.dart';
import 'package:jeju_hanbakwi/data/sample_places.dart';

import '../support.dart';

void main() {
  test('서버가 응답하면 live 와 서버의 장소', () async {
    final c = CoastController(api: FakeApi());
    await c.load();
    expect(c.status, CoastStatus.live);
    expect(c.places.map((p) => p.id), ['hamdeok', 'sindo']);
    expect(c.reason, isNull);
  });

  test('서버가 꺼져 있으면 샘플로 바꾸고 까닭을 남긴다', () async {
    final c = CoastController(api: FakeApi(fail: true));
    await c.load();
    expect(c.status, CoastStatus.sample);
    expect(c.places, kSamplePlaces);
    expect(c.reason, '서버가 꺼져 있거나 닿지 않아요');
  });

  test('다시 시도하면 서버가 켜졌을 때 live 로 돌아온다', () async {
    final api = FakeApi(fail: true);
    final c = CoastController(api: api);
    await c.load();
    api.fail = false;
    await c.load();
    expect(c.status, CoastStatus.live);
    expect(api.calls, 2);
  });

  test('칩 · 지역 · 고르기', () async {
    final c = CoastController(api: FakeApi());
    await c.load();
    c.setTab(SpotTab.dolphin);
    expect(c.visible.map((p) => p.id), ['sindo']);
    c.setTab(SpotTab.all);
    c.setArea('북쪽');
    expect(c.visible.map((p) => p.id), ['hamdeok']);
    c.select('sindo');
    expect(c.selected?.name, '신도포구');
    c.toggleToilets(true);
    expect(c.showToilets, isTrue);
  });

  test('화면을 닫은 뒤 늦게 온 응답은 무시한다(오류 없이)', () async {
    final c = CoastController(api: FakeApi());
    final pending = c.load();
    c.dispose();
    await pending;
    expect(c.status, CoastStatus.loading);
  });
}
