// 물멍 숨쉬기: 4초 들이쉬기 → 4초 멈추기 → 6초 '호오이~' 내쉬기 (해녀의 숨비소리처럼 길게)
// 단계 계산은 coast.dart 의 breathAt 이 하고, 여기는 1초마다 시간을 세어 그리기만 합니다.
import 'dart:async';

import 'package:flutter/material.dart';

import '../coast.dart';
import '../theme.dart';
import 'common.dart';

class CalmBreath extends StatefulWidget {
  const CalmBreath({super.key});

  @override
  State<CalmBreath> createState() => _CalmBreathState();
}

class _CalmBreathState extends State<CalmBreath> {
  Timer? _timer;
  int _seconds = 0;

  @override
  void dispose() {
    // 화면을 떠난 뒤에도 타이머가 돌지 않게 먼저 끕니다.
    _timer?.cancel();
    super.dispose();
  }

  void _toggle() {
    setState(() {
      if (_timer != null) {
        _timer!.cancel();
        _timer = null;
      } else {
        _timer = Timer.periodic(const Duration(seconds: 1), (_) => setState(() => _seconds++));
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final running = _timer != null;
    final b = breathAt(_seconds);
    // 들이쉴 때 커지고, 내쉴 때 작아지는 동그라미
    final big = running && b.label != '호오이~ 내쉬기';
    return Box(
      color: AppColors.secondary.withValues(alpha: 0.05),
      border: AppColors.secondary.withValues(alpha: 0.25),
      child: Column(
        children: [
          AnimatedContainer(
            duration: const Duration(seconds: 1),
            width: big ? 120 : 80,
            height: big ? 120 : 80,
            decoration: BoxDecoration(shape: BoxShape.circle, color: AppColors.secondary.withValues(alpha: 0.2)),
            alignment: Alignment.center,
            child: Text(running ? '${b.left}' : '🌊', style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
          ),
          const SizedBox(height: 10),
          Text(running ? b.label : '파도 소리를 떠올리며 숨을 골라 봐요', style: const TextStyle(fontWeight: FontWeight.w700)),
          Text('물멍한 시간 ${clock(_seconds)}', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
          const SizedBox(height: 10),
          OutlinedButton(onPressed: _toggle, child: Text(running ? '잠깐 멈추기' : '숨쉬기 시작')),
        ],
      ),
    );
  }
}
