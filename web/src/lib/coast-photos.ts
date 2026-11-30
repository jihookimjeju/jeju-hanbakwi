// 해안 장소의 실제 사진과 출처. 사진 파일은 public/coast/<장소 id>.jpg 에 있습니다.
// 모두 위키미디어 공용 사진이고, 라이선스에 따라 저작자 · 라이선스 · 원본 링크를 화면에 늘 함께 보여 줍니다.
// (main 브랜치의 docs/photo-credits.md 에서 확인을 마친 사진을 그대로 가져왔습니다)
// 사진이 없는 곳(김녕 · 광치기 · 보목포구)은 대체 그림으로 나옵니다.

export interface CoastPhoto {
  subject: string; // 사진에 찍힌 것 (장소와 조금 다르면 밝혀 둡니다)
  author: string;
  license: string;
  source: string;
}

export const COAST_PHOTOS: Record<string, CoastPhoto> = {
  hamdeok: { subject: "함덕해수욕장", author: "Hong Da Hyeon", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg" },
  woljeong: { subject: "월정리해변", author: "Sgroey", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Jeju_woljeongri_beach_2.jpg" },
  sehwa: { subject: "세화해변", author: "Bohyunlee", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%EC%84%B8%ED%99%94%ED%95%B4%EC%88%98%EC%9A%95%EC%9E%A52.JPG" },
  seongsan: { subject: "하늘에서 본 성산일출봉", author: "Korea.net / Korean Culture and Information Service", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_from_the_air.jpg" },
  pyoseon: { subject: "표선해수욕장", author: "Jocelyndurrey", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%ED%91%9C%EC%84%A0%ED%95%B4%EB%B9%84%EC%B9%98%ED%95%B4%EB%B3%80_(1).jpg" },
  soesokkak: { subject: "쇠소깍", author: "Jocelyndurrey", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%EC%87%A0%EC%86%8C%EA%B9%8D_(5).jpg" },
  jungmun: { subject: "중문색달해수욕장", author: "Jisoo-U", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Jungmun_Beach_2.jpg" },
  sagye: { subject: "사계 해안 옆 산방산", author: "Korea.net / Korean Culture and Information Service", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:Sanbangsan_(5983281424).jpg" },
  moseulpo: { subject: "모슬포항", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Moseulpo_Port_02.jpg" },
  hyeopjae: { subject: "협재해수욕장", author: "Lcarrion88", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Hyeopjae_Beach_Scenery.jpg" },
  gwakji: { subject: "곽지해수욕장", author: "Jeong seolah", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg" },
  iho: { subject: "이호테우해변", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Iho_Tewoo_Beach_05.jpg" },
  dodu: { subject: "도두항 옆 도두봉", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Dodubong_05.jpg" },
};

/** 장소 id → 사진 주소 (없으면 null) */
export function photoUrl(spotId: string) {
  return COAST_PHOTOS[spotId] ? `/coast/${spotId}.jpg` : null;
}
