import 'dart:math' as math;

import 'package:flutter/foundation.dart';

import '../coast.dart';
import '../models/content.dart';

/// 줍깅 나누기 연습: 해변 쓰레기가 하나씩 나오면 맞는 수거함을 고릅니다.
/// 웹 바당마당의 3D 줍깅을 앱에서는 카드 놀이로 옮겼습니다. 규칙(뽑기 · 점수)은 웹과 같은 coast.dart 를 씁니다.
class PloggingController extends ChangeNotifier {
  PloggingController({math.Random? random, this.roundSize = 6}) : _random = random ?? math.Random() {
    restart();
  }

  final math.Random _random;
  final int roundSize;

  List<String> round = const [];
  int index = 0; // 지금 보고 있는 쓰레기 번호
  int right = 0; // 맞게 나눈 수
  String? lastBin; // 방금 고른 수거함 (null 이면 아직 안 고름)

  bool get done => index >= round.length;
  TrashInfo? get current => done ? null : trashInfo(round[index]);
  bool get lastRight => lastBin != null && current != null && lastBin == current!.bin;
  int get score => ploggingScore(index, right);

  void restart() {
    round = pickTrashRound(roundSize, _random);
    index = 0;
    right = 0;
    lastBin = null;
    notifyListeners();
  }

  /// 수거함을 고릅니다. 한 번 고르면 '다음' 을 누를 때까지 바꿀 수 없습니다.
  void choose(String bin) {
    if (done || lastBin != null) return;
    lastBin = bin;
    if (bin == current!.bin) right++;
    notifyListeners();
  }

  void next() {
    if (lastBin == null) return;
    index++;
    lastBin = null;
    notifyListeners();
  }
}
