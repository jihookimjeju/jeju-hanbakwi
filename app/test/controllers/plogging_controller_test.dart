import 'dart:math' as math;

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/plogging_controller.dart';

void main() {
  test('맞는 수거함을 고르면 맞은 수가 오르고, 다음으로 넘어간다', () {
    final c = PloggingController(random: math.Random(3), roundSize: 2);
    final first = c.current!;
    c.choose(first.bin);
    expect(c.lastRight, isTrue);
    expect(c.right, 1);
    c.next();
    expect(c.index, 1);
    expect(c.lastBin, isNull);
  });

  test('틀린 수거함을 고르면 맞은 수는 그대로, 한 번 고르면 바꿀 수 없다', () {
    final c = PloggingController(random: math.Random(3), roundSize: 2);
    final wrong = c.current!.bin == '일반' ? '유리' : '일반';
    c.choose(wrong);
    c.choose(c.current!.bin); // 다시 골라도 무시
    expect(c.lastBin, wrong);
    expect(c.right, 0);
  });

  test('고르지 않으면 다음으로 못 가고, 끝까지 가면 done 과 점수', () {
    final c = PloggingController(random: math.Random(3), roundSize: 2);
    c.next();
    expect(c.index, 0);
    for (var i = 0; i < 2; i++) {
      c.choose(c.current!.bin);
      c.next();
    }
    expect(c.done, isTrue);
    expect(c.current, isNull);
    expect(c.score, 40); // 2개 주움(20) + 2개 맞음(20)
    c.restart();
    expect(c.done, isFalse);
    expect(c.right, 0);
  });
}
