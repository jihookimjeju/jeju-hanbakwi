// 장소별 바다 레저(요트 · 서핑 · 카약 · 스노클링 · 잠수함) 안내.
// 지키는 것
// - 여러 자료(비짓제주 · 한국관광공사 · 언론 · 예약 누리집)에서 2026-12-07 에 '있다'고 확인한 체험만 싣습니다. 지어낸 업체는 없어요.
// - 운영 여부 · 요금 · 시간은 자주 바뀌어 적지 않고, 한국관광공사 '대한민국 구석구석' 검색이나 비짓제주 공식 쪽으로 보냅니다.
// - 업체 이름은 여러 자료에 같은 이름으로 나온 곳만 적고, 그렇지 않으면 "체험장이 여러 곳"처럼 종류만 적습니다.
// 왜 서버가 아니라 여기? 공식 링크(spot-links.ts)처럼 손으로 확인해 엮은 글이라서요.
// TourAPI(레포츠, contentTypeId 28)로 서버에서 불러오는 방식은 docs/api.md '바다 레저' 에 검토를 적었어요.

export type LeisureKind = "요트" | "서핑" | "윈드서핑" | "카약" | "테우" | "스노클링" | "잠수함";

export interface Leisure {
  kind: LeisureKind;
  title: string; // 체험 이름 (업체 이름은 여러 자료로 확인된 곳만)
  what: string;
  link: { label: string; url: string };
  status?: string; // 운항 중단처럼 꼭 알려야 하는 상태 (확인한 날짜와 함께)
}

/** 한국관광공사 '대한민국 구석구석' 검색 주소 — 바뀌는 운영 정보는 여기서 확인 */
export function visitKoreaSearch(keyword: string) {
  return `https://korean.visitkorea.or.kr/search/search_list.do?keyword=${encodeURIComponent(keyword)}`;
}

const search = (keyword: string) => ({ label: `대한민국 구석구석에서 '${keyword}' 찾기`, url: visitKoreaSearch(keyword) });

export const LEISURE_BY_SPOT: Record<string, Leisure[]> = {
  woljeong: [
    { kind: "카약", title: "월정리 투명카약", what: "바닥이 보이는 투명 카약을 타고 얕은 바다 위를 노 저어 다녀요. 해변 앞에 체험장이 여러 곳 있어요.", link: search("월정리 투명카약") },
  ],
  soesokkak: [
    { kind: "테우", title: "쇠소깍 테우 · 카약", what: "민물 물길에서 제주의 옛 뗏목 '테우'나 작은 배 · 투명 카약을 타요. 비짓제주가 소개하는 쇠소깍의 대표 체험이에요.", link: search("쇠소깍 카약") },
  ],
  "gimnyeong-port": [
    { kind: "요트", title: "김녕요트투어", what: "김녕 앞바다를 도는 요트 체험. 남방큰돌고래를 볼 수 있다고 알려져 있지만 야생이라 못 볼 수도 있어요.", link: search("김녕요트투어") },
  ],
  jungmun: [
    { kind: "서핑", title: "중문색달해변 서핑", what: "파도가 자주 높아 서핑하는 사람이 많은 해변이에요. 해변 둘레에 강습 · 보드 대여 가게가 있어요.", link: search("중문 서핑") },
    { kind: "요트", title: "샹그릴라 요트 (중문)", what: "중문 앞바다에서 주상절리 해안을 바다 쪽에서 보는 요트 체험이에요.", link: search("샹그릴라 요트") },
  ],
  iho: [
    { kind: "서핑", title: "이호테우해변 서핑", what: "제주 시내에서 가까워 처음 배우는 사람이 많이 찾는 서핑 해변이에요. 강습하는 곳이 여러 곳 있어요.", link: search("이호테우 서핑") },
  ],
  gwakji: [
    { kind: "서핑", title: "곽지해수욕장 서핑", what: "애월 곽지 해변에서 서핑 강습을 하는 곳이 있어요.", link: search("곽지 서핑") },
  ],
  sinyang: [
    { kind: "윈드서핑", title: "신양섭지 윈드서핑 · 세일링", what: "앞바다 지형이 파도를 막아 주어 윈드서핑 · 세일링을 배우는 곳으로 쓰여 왔고, 국제 윈드서핑 대회가 열린 적이 있어요.", link: search("신양섭지 윈드서핑") },
  ],
  seongsanpo: [
    { kind: "잠수함", title: "우도잠수함", what: "성산항에서 배로 우도 쪽 바다로 나가 잠수함을 타고 바닷속을 봐요.", link: search("우도잠수함") },
  ],
  "seogwipo-port": [
    { kind: "스노클링", title: "문섬 · 범섬 스노클링 · 체험다이빙", what: "서귀포 앞 문섬 · 범섬 둘레는 산호와 물고기가 많아 배를 타고 나가는 스노클링 · 체험다이빙 업체가 여러 곳 있어요.", link: search("서귀포 스노클링") },
    { kind: "잠수함", title: "서귀포잠수함 (문섬)", what: "문섬 바닷속을 보던 잠수함이에요.", link: { label: "비짓제주 서귀포잠수함", url: "https://www.visitjeju.net/u/44U" }, status: "비짓제주에 2024-01-01 부터 운항을 멈췄다는 안내가 있어요 (2026-12-07 확인). 다시 운항하는지 꼭 확인하세요." },
  ],
};

export function leisureFor(spotId: string): Leisure[] {
  return LEISURE_BY_SPOT[spotId] ?? [];
}

