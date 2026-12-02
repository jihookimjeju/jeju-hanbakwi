import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../coast.dart';
import '../data/sample_places.dart';
import '../models/coast_place.dart';
import 'safe_notifier.dart';

/// 해안 장소를 어디서 가져왔는지 (웹 hooks/useCoastPlaces 와 같은 세 가지)
enum CoastStatus {
  loading, // 불러오는 중
  live, // 서버(DB)의 데이터
  sample, // 서버에 닿지 못해 앱에 든 샘플을 대신 보여 주는 중 (서버가 꺼져 있어도 화면이 죽지 않게)
}

/// 해안 지도 화면의 상태: 장소 목록 · 칩 · 지역 · 고른 장소 · 화장실 보기.
class CoastController extends ChangeNotifier with SafeNotifier {
  CoastController({required this.api});
  final ApiClient api;

  List<CoastPlace> places = const [];
  CoastStatus status = CoastStatus.loading;
  String? reason; // 샘플로 바꾼 까닭

  SpotTab tab = SpotTab.all;
  String? area; // null 이면 전체
  String? selectedId;
  bool showToilets = false;

  int _request = 0; // 늦게 온 옛 응답이 새 응답을 덮어쓰지 않게 요청마다 번호를 붙입니다

  /// 칩 · 지역으로 거른 목록
  List<CoastPlace> get visible => filterPlaces(places, tab, area);

  CoastPlace? get selected => placeById(places, selectedId);

  Future<void> load() async {
    final my = ++_request;
    status = CoastStatus.loading;
    notifyListeners();
    try {
      final list = await api.getCoastSpots();
      if (isDisposed || my != _request) return;
      places = list;
      status = CoastStatus.live;
      reason = null;
    } on ApiException catch (e) {
      if (isDisposed || my != _request) return;
      _useSample(e.message);
    } catch (e) {
      // 서버 응답 모양이 달라 읽지 못한 경우도 샘플로 (화면이 죽지 않게)
      if (isDisposed || my != _request) return;
      debugPrint('해안 장소 읽기 실패: $e');
      _useSample('서버 응답을 읽지 못했어요');
    }
    notifyListeners();
  }

  void _useSample(String why) {
    places = kSamplePlaces;
    status = CoastStatus.sample;
    reason = why;
  }

  void setTab(SpotTab next) {
    tab = next;
    notifyListeners();
  }

  void setArea(String? next) {
    area = next;
    notifyListeners();
  }

  void select(String? id) {
    selectedId = id;
    notifyListeners();
  }

  void toggleToilets(bool on) {
    showToilets = on;
    notifyListeners();
  }
}
