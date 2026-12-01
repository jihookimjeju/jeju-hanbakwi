// 해안 장소의 사진과 출처. 모두 위키미디어 공용 사진이고, 저작권 종류에 따라 찍은 사람 · 라이선스 · 원본 링크를
// 사진 아래에 늘 함께 보여 줍니다. (CC BY · CC BY-SA 사진은 출처를 밝히면 쓸 수 있어요)
// - 그 장소를 찍은 사진을 먼저 씁니다.
// - 그 장소 사진을 찾지 못한 곳은 제주 해안 '예시 사진'을 쓰고, 화면에 "예시 사진(이 장소가 아님)"이라고 밝힙니다.
// 파일: public/coast/<장소>.jpg (2026-11-30, CC BY-SA 등) · public/coast/free/<장소>.jpg (2026-12-01, CC0 · 퍼블릭 도메인)
import { COAST_SPOTS } from "./coast-data";

export interface CoastPhoto {
  file: string;
  subject: string; // 사진에 찍힌 것
  author: string;
  license: string; // 예: CC0, 퍼블릭 도메인, CC BY-SA 4.0
  source: string;
  example: boolean; // true 면 그 장소가 아닌 예시 사진
}

const WIKI = "https://commons.wikimedia.org/wiki/File:";

const PLACE_PHOTOS: Record<string, Omit<CoastPhoto, "example">> = {
  hamdeok: { file: "/coast/free/hamdeok.jpg", subject: "함덕해수욕장", author: "Hong Da Hyeon", license: "CC0", source: `${WIKI}Hamdeok_Beach.jpg` },
  woljeong: { file: "/coast/woljeong.jpg", subject: "월정리해변", author: "Sgroey", license: "CC BY-SA 4.0", source: `${WIKI}Jeju_woljeongri_beach_2.jpg` },
  sehwa: { file: "/coast/sehwa.jpg", subject: "세화해변", author: "Bohyunlee", license: "CC BY-SA 4.0", source: `${WIKI}%EC%84%B8%ED%99%94%ED%95%B4%EC%88%98%EC%9A%95%EC%9E%A52.JPG` },
  seongsan: { file: "/coast/free/seongsan.jpg", subject: "성산일출봉", author: "Bernard Gagnon", license: "CC0", source: `${WIKI}Seongsan_Ilchulbong_01.jpg` },
  pyoseon: { file: "/coast/pyoseon.jpg", subject: "표선해수욕장", author: "Jocelyndurrey", license: "CC BY-SA 4.0", source: `${WIKI}%ED%91%9C%EC%84%A0%ED%95%B4%EB%B9%84%EC%B9%98%ED%95%B4%EB%B3%80_(1).jpg` },
  soesokkak: { file: "/coast/soesokkak.jpg", subject: "쇠소깍", author: "Jocelyndurrey", license: "CC BY-SA 4.0", source: `${WIKI}%EC%87%A0%EC%86%8C%EA%B9%8D_(5).jpg` },
  jungmun: { file: "/coast/jungmun.jpg", subject: "중문색달해수욕장", author: "Jisoo-U", license: "CC BY-SA 4.0", source: `${WIKI}Jungmun_Beach_2.jpg` },
  sagye: { file: "/coast/sagye.jpg", subject: "사계 해안 옆 산방산", author: "Korea.net / Korean Culture and Information Service", license: "CC BY-SA 2.0", source: `${WIKI}Sanbangsan_(5983281424).jpg` },
  moseulpo: { file: "/coast/moseulpo.jpg", subject: "모슬포항", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: `${WIKI}Moseulpo_Port_02.jpg` },
  hyeopjae: { file: "/coast/hyeopjae.jpg", subject: "협재해수욕장", author: "Lcarrion88", license: "CC BY-SA 4.0", source: `${WIKI}Hyeopjae_Beach_Scenery.jpg` },
  gwakji: { file: "/coast/free/gwakji.jpg", subject: "곽지해수욕장", author: "Jeong seolah", license: "CC0", source: `${WIKI}Gwakji_Beach_in_Jeju_Island,_2022.jpg` },
  iho: { file: "/coast/iho.jpg", subject: "이호테우해변", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: `${WIKI}Iho_Tewoo_Beach_05.jpg` },
  dodu: { file: "/coast/dodu.jpg", subject: "도두항 옆 도두봉", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: `${WIKI}Dodubong_05.jpg` },
  yongmeori: { file: "/coast/free/yongmeori.jpg", subject: "산방산에서 본 용머리해안", author: "Bernard Gagnon", license: "CC0", source: `${WIKI}Yongmeori_Coast.jpg` },
  // 2026-12-01 더 찾은 사진 (CC BY-SA 4.0)
  gimnyeong: { file: "/coast/gimnyeong.jpg", subject: "김녕 쪽 올레 20코스 바닷가", author: "Jeju Olle Foundation", license: "CC BY-SA 4.0", source: `${WIKI}Jejuolle_Route_20.jpg` },
  bomok: { file: "/coast/bomok.jpg", subject: "섶섬과 보목포구", author: "Jeju Olle Foundation", license: "CC BY-SA 4.0", source: `${WIKI}Jejuolle-route-06(2).jpg` },
  seopjikoji: { file: "/coast/seopjikoji.jpg", subject: "섭지코지 언덕과 등대", author: "Engin Cukuroglu", license: "CC BY-SA 4.0", source: `${WIKI}Jeju_Island_Seopjikoji.jpg` },
  geumneung: { file: "/coast/geumneung.jpg", subject: "금능해수욕장에서 본 비양도", author: "Jeju Olle Foundation", license: "CC BY-SA 4.0", source: `${WIKI}Jeju_Olle_Route_14_(2).jpg` },
};

export const EXAMPLE_SAND: CoastPhoto = {
  file: "/coast/free/example-sand.jpg",
  subject: "제주의 모래 · 현무암 해변 (예시)",
  author: "lumoplank",
  license: "CC0",
  source: `${WIKI}Beaches_of_Jeju_-_JejuBeaches2458.jpg`,
  example: true,
};

export const EXAMPLE_ROCK: CoastPhoto = {
  file: "/coast/free/example-rock.jpg",
  subject: "제주의 주상절리 바위 해안 (예시)",
  author: "lumoplank",
  license: "CC0",
  source: `${WIKI}Jeju,_assorted_-_Jeju2570.jpg`,
  example: true,
};

/** 장소 id → 사진. 그 장소 사진이 없으면 해변은 모래 해변 예시, 명소 · 포구는 바위 해안 예시. */
export function photoFor(spotId: string): CoastPhoto {
  const own = PLACE_PHOTOS[spotId];
  if (own) return { ...own, example: false };
  const spot = COAST_SPOTS.find((s) => s.id === spotId);
  return spot?.kind === "해변" ? EXAMPLE_SAND : EXAMPLE_ROCK;
}

/** 장소 id → 사진 주소 (3D 장면이 바다 · 모래 색을 뽑을 때도 씀) */
export function photoUrl(spotId: string) {
  return photoFor(spotId).file;
}

/** 쓰는 사진 파일 전체 (테스트에서 파일이 있는지 · 출처가 있는지 확인) */
export const ALL_PHOTOS: CoastPhoto[] = [
  ...Object.values(PLACE_PHOTOS).map((p) => ({ ...p, example: false })),
  EXAMPLE_SAND,
  EXAMPLE_ROCK,
];
