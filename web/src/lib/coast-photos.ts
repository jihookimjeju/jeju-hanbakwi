// 해안 장소의 사진과 출처. 모두 위키미디어 공용 사진이고, 저작권 종류에 따라 찍은 사람 · 라이선스 · 원본 링크를
// 사진 아래에 늘 함께 보여 줍니다. (CC BY · CC BY-SA 사진은 출처를 밝히면 쓸 수 있어요)
// - 그 장소를 찍은 사진을 씁니다. 16곳 모두 그 장소의 실제 사진이 있어요(2026-12-02).
//   바다가 잘 보이는 사진으로 골랐어요. 위키미디어 공용(CC) 또는 한국관광공사(공공누리) 사진입니다.
// - 그 장소 사진을 못 찾은 곳은 다른 곳 사진(예시 사진)을 쓰지 않고 '사진 없음'으로 둡니다 (2026-12-07 예시 사진 없앰).
// 파일: public/coast/<장소>.jpg (2026-11-30, CC BY-SA 등) · public/coast/free/<장소>.jpg (2026-12-01, CC0 · 퍼블릭 도메인)

export interface CoastPhoto {
  file: string;
  subject: string; // 사진에 찍힌 것
  author: string;
  license: string; // 예: CC0, 퍼블릭 도메인, CC BY-SA 4.0
  source: string;
  example: boolean; // true 면 그 장소가 아닌 예시 사진
}

const WIKI = "https://commons.wikimedia.org/wiki/File:";
// 한국관광공사 사진은 개별 사진 주소가 없어 한국관광콘텐츠랩 첫 화면으로 보냅니다(거기서 장소 이름으로 검색)
const KTO_LAB = "https://conlab.visitkorea.or.kr/TAP/#/";
// 제주콘텐츠진흥원 로케이션 사진(애월항): 공공누리 표시가 없고 저작권보호정책은 '표시 없는 자료는 사전 협의'를 요구해요.
// 사용자가 협의 없이 출처만 밝혀 쓰기로 해서(2026-12-07) 쓰되, 이용 조건 미확인(⏳)을 라이선스 칸에 그대로 보여 줍니다.
const OFJEJU = "https://www.ofjeju.kr/bussiness/location/locationsearch.htm?act=view&id=111";

const PLACE_PHOTOS: Record<string, Omit<CoastPhoto, "example">> = {
  hamdeok: { file: "/coast/free/hamdeok.jpg", subject: "함덕해수욕장", author: "Hong Da Hyeon", license: "CC0", source: `${WIKI}Hamdeok_Beach.jpg` },
  woljeong: { file: "/coast/woljeong.jpg", subject: "월정리해변", author: "Sgroey", license: "CC BY-SA 4.0", source: `${WIKI}Jeju_woljeongri_beach_2.jpg` },
  pyoseon: { file: "/coast/pyoseon.jpg", subject: "표선해수욕장의 넓고 얕은 바다", author: "ⓒ한국관광공사", license: "공공누리 제3유형", source: KTO_LAB },
  soesokkak: { file: "/coast/soesokkak.jpg", subject: "쇠소깍 물길이 바다와 만나는 곳", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  jungmun: { file: "/coast/jungmun.jpg", subject: "중문색달해수욕장", author: "Jisoo-U", license: "CC BY-SA 4.0", source: `${WIKI}Jungmun_Beach_2.jpg` },
  sagye: { file: "/coast/sagye.jpg", subject: "사계해변의 파도와 산방산", author: "ⓒ한국관광공사", license: "공공누리 제3유형", source: KTO_LAB },
  hyeopjae: { file: "/coast/hyeopjae.jpg", subject: "협재해수욕장", author: "Lcarrion88", license: "CC BY-SA 4.0", source: `${WIKI}Hyeopjae_Beach_Scenery.jpg` },
  gwakji: { file: "/coast/free/gwakji.jpg", subject: "곽지해수욕장", author: "Jeong seolah", license: "CC0", source: `${WIKI}Gwakji_Beach_in_Jeju_Island,_2022.jpg` },
  iho: { file: "/coast/iho.jpg", subject: "이호테우해변", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: `${WIKI}Iho_Tewoo_Beach_05.jpg` },
  dodu: { file: "/coast/dodu.jpg", subject: "도두항 방파제의 빨간 등대와 바다", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  // 2026-12-01 더 찾은 사진 (CC BY-SA 4.0)
  gimnyeong: { file: "/coast/gimnyeong.jpg", subject: "김녕해수욕장의 흰 모래 · 현무암과 바다", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  seopjikoji: { file: "/coast/seopjikoji.jpg", subject: "섭지코지 언덕과 등대", author: "Engin Cukuroglu", license: "CC BY-SA 4.0", source: `${WIKI}Jeju_Island_Seopjikoji.jpg` },
  geumneung: { file: "/coast/geumneung.jpg", subject: "금능해수욕장에서 본 비양도", author: "Jeju Olle Foundation", license: "CC BY-SA 4.0", source: `${WIKI}Jeju_Olle_Route_14_(2).jpg` },
  // 2026-12-02 예시 사진을 그 장소의 실제 사진으로 바꿈
  samyang: { file: "/coast/samyang.jpg", subject: "삼양해수욕장의 검은 모래와 바다", author: "ⓒ한국관광공사", license: "공공누리 제3유형", source: KTO_LAB },
  // 한국관광공사 사진(한국관광콘텐츠랩 관광정보에 실린 사진). 출처 표기: ⓒ한국관광공사
  // 공공누리 제3유형(변경 금지) 사진은 파일을 고치지 않고 받은 그대로 씁니다
  gwangchigi: { file: "/coast/gwangchigi.jpg", subject: "광치기해변 이끼 바위와 성산일출봉", author: "ⓒ한국관광공사", license: "공공누리 제3유형", source: KTO_LAB },
  sindo: { file: "/coast/sindo.jpg", subject: "하늘에서 본 신도포구와 바다", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  // 2026-12-07 더한 장소의 실제 사진 (위키미디어 공용, 설명 · 위치 정보로 그 장소임을 확인하고 눈으로 봄)
  sinyang: { file: "/coast/sinyang.jpg", subject: "신양섭지해수욕장", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: `${WIKI}Sinyang_Seopji_Beach_01.jpg` },
  sehwa: { file: "/coast/sehwa.jpg", subject: "세화해변의 옥빛 바다와 현무암", author: "Bohyunlee", license: "CC BY-SA 4.0", source: `${WIKI}세화해수욕장2.JPG` },
  "udo-seobin": { file: "/coast/udo-seobin.jpg", subject: "우도 서빈백사 해변", author: "안범진", license: "CC BY-SA 4.0", source: `${WIKI}서빈백사해수욕장_1.jpg` },
  hwangwoochi: { file: "/coast/hwangwoochi.jpg", subject: "황우치해변", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: `${WIKI}Hwanguchi_Beach_01.jpg` },
  seongsanpo: { file: "/coast/seongsanpo.jpg", subject: "성산포항의 고깃배들", author: "Abasaa", license: "퍼블릭 도메인", source: `${WIKI}Seongsan_Harbor.JPG` },
  jocheon: { file: "/coast/jocheon.jpg", subject: "연북정에서 본 조천 앞바다와 포구", author: "Nt", license: "CC0", source: `${WIKI}Yeonbukjeong_and_Jocheon_Fortress_1.jpg` },
  "chagwido-port": { file: "/coast/chagwido-port.jpg", subject: "자구내포구에서 본 차귀도 노을과 한치 말리기", author: "Dae Wook Kim", license: "CC BY 3.0", source: `${WIKI}Finish_(68215715).jpeg` },
  moseulpo: { file: "/coast/moseulpo.jpg", subject: "모슬포항에 댄 배", author: "Grapesurgeon", license: "CC BY-SA 4.0", source: `${WIKI}Moseulpo_Port_01.jpg` },
  "hwasun-port": { file: "/coast/hwasun-port.jpg", subject: "화순항 방파제의 빨간 등대 (사진 위치 정보: 화순항)", author: "Bernard Gagnon", license: "CC0", source: `${WIKI}Lighthouse_in_Jeju_Island.jpg` },
  daepyeong: { file: "/coast/daepyeong.jpg", subject: "대평포구와 박수기정 절벽", author: "Jeju Olle Foundation", license: "CC BY-SA 4.0", source: `${WIKI}Jejuolle_Route_9.jpg` },
  "seogwipo-port": { file: "/coast/seogwipo-port.jpg", subject: "서귀포항", author: "SpaceFox", license: "CC BY 4.0", source: `${WIKI}Le_port_de_Seogwipo,_Corée_du_Sud.jpg` },
  bomok: { file: "/coast/bomok.jpg", subject: "보목포구의 고깃배", author: "Cultureolleh", license: "CC BY-SA 4.0", source: `${WIKI}보목.jpg` },
  // 2026-12-07 한국관광콘텐츠랩에서 찾은 그 장소 사진 (공공누리 제1유형, 출처 표기: ⓒ한국관광공사)
  hado: { file: "/coast/hado.jpg", subject: "하늘에서 본 하도해수욕장과 바다", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  nonjimul: { file: "/coast/nonjimul.jpg", subject: "논짓물 바닷가 물놀이장", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  "hallim-port": { file: "/coast/hallim-port.jpg", subject: "한림항 방파제의 빨간 등대", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  "gimnyeong-port": { file: "/coast/gimnyeong-port.jpg", subject: "김녕항 둘레 바닷가", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  // 2026-12-07 한국관광콘텐츠랩 관광정보 사진 (그 장소 페이지의 사진을 눈으로 보고 고름). 제3유형은 파일을 고치지 않고 받은 그대로
  naedo: { file: "/coast/naedo.jpg", subject: "알작지 몽돌 해안과 바다", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  jongdal: { file: "/coast/jongdal.jpg", subject: "종달항(두문포항) 방파제와 맑은 물", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  hwabuk: { file: "/coast/hwabuk.jpg", subject: "화북포구 방파제의 빨간 등대", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  beophwan: { file: "/coast/beophwan.jpg", subject: "법환포구에 댄 고깃배", author: "ⓒ한국관광공사", license: "공공누리 제1유형", source: KTO_LAB },
  hwasun: { file: "/coast/hwasun.jpg", subject: "화순금모래해수욕장의 모래와 산방산", author: "ⓒ한국관광공사", license: "공공누리 제3유형", source: KTO_LAB },
  hamo: { file: "/coast/hamo.jpg", subject: "하모해변의 모래밭과 바다", author: "ⓒ한국관광공사", license: "공공누리 제3유형", source: KTO_LAB },
  "aewol-port": { file: "/coast/aewol-port.jpg", subject: "애월항에 댄 고깃배와 푸른 바다", author: "ⓒ제주콘텐츠진흥원", license: "이용 조건 미확인(제주콘텐츠진흥원 협의 필요)", source: OFJEJU },
  wimi: { file: "/coast/wimi.jpg", subject: "위미항에 댄 고깃배", author: "ⓒ한국관광공사", license: "공공누리 제3유형", source: KTO_LAB },
};

/** 장소 id → 그 장소의 실제 사진. 없으면 null (화면은 바다색 대체 그림을 그림). */
export function photoFor(spotId: string): CoastPhoto | null {
  const own = PLACE_PHOTOS[spotId];
  return own ? { ...own, example: false } : null;
}

/** 쓰는 사진 파일 전체 (테스트에서 파일이 있는지 · 출처가 있는지 확인) */
export const ALL_PHOTOS: CoastPhoto[] = Object.values(PLACE_PHOTOS).map((p) => ({ ...p, example: false }));
