// 장소마다 '공식 안내' 링크와 주의할 점. 트윈쉽스 참고자료(R1, 2026-11-26) 3절 「해안 장소 목록」에서
// 우리 16곳과 맞는 카드만 옮겼어요. 운항 시간 · 요금 · 개방 여부는 적지 않고 링크로만 안내합니다.

export interface SpotLink {
  label: string; // 무엇을 (참고자료 카드 이름)
  url: string;
  source: string; // 어디 안내인지 (비짓제주, 운영처, 국가유산청 …)
  note?: string; // 참고자료의 '주의'
}

export const SPOT_LINKS: Record<string, SpotLink[]> = {
  gwangchigi: [
    { label: "광치기해변", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000018413", note: "물때 따라 접근 범위가 달라져요" },
    { label: "성산일출봉 (유네스코 세계자연유산)", source: "UNESCO", url: "https://whc.unesco.org/en/list/1264", note: "유산 범위와 지질공원 범위는 달라요" },
  ],
  gimnyeong: [
    { label: "김녕항 (요트 테마 항구)", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000021390", note: "항만 작업 · 계류 선박을 방해하지 않기" },
    { label: "김녕 요트투어", source: "운영처", url: "http://www.gimnyeongyacht.co.kr/", note: "바람막이 · 미끄럼 방지 신발" },
    { label: "김녕 도대불 (제주식 옛 등대)", source: "한국문화원연합회", url: "https://ncms.nculture.org/stonecraft/story/6830", note: "어원은 여러 설이 있어요. 현대 항로 안내로 쓰지 않기" },
  ],
  woljeong: [
    { label: "월정리 투명카약 · SUP", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000018444", note: "구명조끼 필수, 지정 구역 안에서" },
  ],
  sagye: [
    { label: "사계해안도로", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500275", note: "갓길 정차 주의" },
    { label: "형제섬", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500698", note: "사계해안에서 바라보는 곳이에요" },
    { label: "산방산", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500285", note: "정상부는 보호를 위해 출입이 제한돼요" },
    { label: "사계항", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000021530", note: "어업 작업 방해 금지" },
    { label: "용머리해안 관람", source: "서귀포시", url: "https://eticket.seogwipo.go.kr/contents?bmcode=dragon", note: "파도 · 물때로 통제될 수 있어요" },
  ],
  sindo: [
    { label: "신도포구 · 남방큰돌고래", source: "비짓제주", url: "https://m.visitjeju.net/kr/detail/view?contentsid=CNTS_300000000013099", note: "출현 보장 없음. 쫓아가기 · 먹이 주기 금지, 육상에서 떨어져 관찰" },
  ],
  soesokkak: [
    { label: "쇠소깍 테우 · 조각배", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500384", note: "비 · 만조 때는 중단돼요" },
  ],
  jungmun: [
    { label: "중문 · 대포해안 주상절리대 관람", source: "서귀포시", url: "https://eticket.seogwipo.go.kr/contents?bmcode=joosang", note: "지정 전망대에서만" },
    { label: "중문 요트투어", source: "운영처", url: "https://www.resom.co.kr/pacific/", note: "너울로 멀미 주의" },
  ],
  hyeopjae: [
    { label: "비양도 도항선 (한림항)", source: "비짓제주", url: "https://m.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500267", note: "우도의 '비양도'와 헷갈리지 않기, 당일 운항 확인" },
  ],
  geumneung: [
    { label: "비양도 도항선 (한림항)", source: "비짓제주", url: "https://m.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500267", note: "우도의 '비양도'와 헷갈리지 않기, 당일 운항 확인" },
  ],
  dodu: [
    { label: "도두항", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000022529", note: "방파제 끝 · 테트라포드 위 출입 주의" },
  ],
  iho: [
    { label: "이호테우해변 말등대", source: "비짓제주", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_000000000019997", note: "방파제 위 파도 주의" },
  ],
};

export function linksFor(spotId: string): SpotLink[] {
  return SPOT_LINKS[spotId] ?? [];
}

// 참고자료 3.7 「꼭 넣어 줄 안전 문구」 — 돌고래
export const DOLPHIN_RULE = {
  text: "야생 돌고래는 볼 수도, 못 볼 수도 있어요. 배로 가까이 다가가거나 쫓아가는 등 돌고래를 방해하면 과태료(200만 원 이하)를 받을 수 있어요.",
  link: { label: "해양생태계법 개정이유 (국가법령정보센터)", url: "https://law.go.kr/LSW/lsRvsRsnListP.do?lsId=010298&chrClsCd=010102" },
};
