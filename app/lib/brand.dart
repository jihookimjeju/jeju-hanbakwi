/// 서비스 이름과 화면 문구. 웹의 web/src/lib/brand.ts 와 같은 글을 씁니다. 브랜드를 바꾸려면 여기만 고치세요.
class Brand {
  static const String name = '제주바당풍덩';
  static const String tagline = '가기 전에 미리 풍덩, 제주 해안 미리 보기';
  static const String description = '제주 해변과 포구를 사진과 3D 로 먼저 둘러보고, 직접 와서 풍덩 빠져 보세요.';
  static const String greeting = '어느 바당에 풍덩할까요?';
}

/// 기업 과제(트윈쉽스) '제주 해안 관광, 미리 보고 즐기기' 화면의 문구
class Coast {
  static const String title = '바당 미리 보기';
  static const String tagline = '가기 전에 먼저 걷고, 줍고, 떠 보는 제주 바다';
  static const String description =
      '제주 해안을 3D 로 미리 둘러보고, 아바타로 줍깅 · 물질 · 서핑 · 요트를 해 보세요. 마음에 들면 직접 와서 해 보는 거예요.';
  static const String learningNote =
      "학습용 결과물입니다 — 트윈쉽스 과제 '제주 해안 관광, 미리 보고 즐기기'를 위해 만든 교육용 화면이에요.";
  static const String storyNote = '이 화면이 담은 제주 이야기: 해녀와 제주어';
}

/// 풍덩이 챗봇의 문구. 웹의 web/src/lib/brand.ts 의 CHAT 과 같은 글입니다.
class Chat {
  static const String name = '풍덩이';
  static const String tagline = '제주 바다라면 뭐든지 물어보세요';
  static const String greeting =
      '안녕하세요, 풍덩이예요! 🐬 바다, 레저, 줍깅, 해녀, 추천 장소… 제주 바다라면 뭐든지 물어봐 주세요. 원하면 하루 코스도 짜 드릴게요!';
  static const String note = '학습용 AI 안내예요. 운항 · 요금 · 개방 여부는 공식 링크에서, 안전은 현장 안내와 전문가 확인이 우선이에요.';
  static const String anonFree = '처음 3번은 로그인 없이 무료예요';
  static const String usedUpAnon = '무료 3번을 다 썼어요. 구글로 로그인하면 3번 더, 아래에 내 Gemini 키를 넣으면 계속 물어볼 수 있어요.';
  static const String privacyLink = '개인정보 처리방침';
  static const String withdraw = '동의 철회 · 로그아웃';
  static const String withdrawAsk = '동의를 철회하면 동의 기록과 내 풍덩이 사용 기록이 지워지고 로그아웃돼요. 계속할까요?';
  static const String loginNotReady = '로그인 설정이 아직 없어요. (Supabase 주소 · 공개 키)';
  static const String keyNote =
      '무료 3번을 다 쓰면 내 키로 계속 물어볼 수 있어요. 키는 이 기기의 보안 저장소에만 저장되고, 서버는 답할 때만 쓰고 저장하지 않아요.';
}
