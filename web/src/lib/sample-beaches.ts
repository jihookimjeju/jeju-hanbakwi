// 샘플 데이터 40곳: 공공데이터 '해양수산부_해수욕장정보 서비스'(data.go.kr 15058519)와 같은 항목 이름으로 만들었습니다.
// 왜 같은 모양으로? 나중에 인증키를 받아 실제 API 로 바꿀 때 화면을 고치지 않아도 되게 하려고요.
//
// 지키는 것
// - 해변폭(beachWid) · 해변총연장(beachLen) · 비상연락처(linkTel)는 확인할 수 없어 지어내지 않고 null 로 둡니다.
//   화면에는 "공공데이터 연결 후"라고 보여 줍니다.
// - 위치(lat, lon)는 지도 모식도용 대략값입니다. 실제 값은 API 의 lat · lon 으로 바꿉니다.
// - 이미지는 그 장소 사진을 먼저 쓰고, 사진 아래에 찍은 사람 · 라이선스 · 원본 링크를 늘 밝힙니다. (lib/coast-photos.ts)
import { COAST_SPOTS, type CoastSpot } from "./coast-data";
import { photoFor } from "./coast-photos";

/** 해양수산부_해수욕장정보 서비스의 응답 항목 (item) */
export interface BeachInfo {
  num: number;
  sidoNm: string; // 시도명
  gugunNm: string; // 구군명
  staNm: string; // 정점명(해변 이름)
  beachWid: number | null; // 해변폭(m)
  beachLen: number | null; // 해변총연장(m)
  beachKnd: string; // 특징(모래 · 암반 등)
  linkAddr: string; // 관련 사이트
  linkNm: string; // 관련 사이트 이름
  beachImg: string; // 해수욕장 이미지
  linkTel: string | null; // 비상연락처
  lat: number;
  lon: number;
}

/** 샘플임을 알 수 있게 덧붙인 것: 우리 장소 id, 사진이 예시인지 */
export interface SampleBeach extends BeachInfo {
  spotId: string;
  imageIsExample: boolean;
  sample: true;
}

// 서귀포시에 있는 장소 (나머지는 제주시)
const SEOGWIPO = new Set([
  "gwangchigi", "pyoseon", "soesokkak", "jungmun", "sagye", "sindo", "seopjikoji",
  "sinyang", "hwasun", "nonjimul", "hwangwoochi", "hamo",
  "seongsanpo", "moseulpo", "hwasun-port", "daepyeong", "beophwan", "seogwipo-port", "bomok", "wimi",
]);

// 특징(beachKnd): 이 앱에서 정한 샘플 분류입니다
const KIND: Record<string, string> = {
  samyang: "검은 모래",
  gwangchigi: "모래 · 암반",
  seopjikoji: "암반(곶)",
  soesokkak: "하천 · 바다",
  "udo-seobin": "홍조단괴",
  naedo: "몽돌",
  nonjimul: "용천수",
};

function kindOf(s: CoastSpot) {
  if (KIND[s.id]) return KIND[s.id];
  if (s.kind === "포구") return "포구";
  if (s.kind === "해변") return "모래";
  return "해안 명소";
}

export function toSampleBeach(s: CoastSpot, num: number): SampleBeach {
  const photo = photoFor(s.id);
  return {
    num,
    sidoNm: "제주",
    gugunNm: SEOGWIPO.has(s.id) ? "서귀포시" : "제주시",
    staNm: s.name,
    beachWid: null,
    beachLen: null,
    beachKnd: kindOf(s),
    linkAddr: "https://www.visitjeju.net/kr/detail/list?menuId=DOM_000001718000000000&cate1cd=cate0000000002",
    linkNm: "비짓제주",
    beachImg: photo?.file ?? "", // 그 장소 사진이 없으면 빈칸 (예시 사진은 쓰지 않음)
    linkTel: null,
    lat: s.lat,
    lon: s.lon,
    spotId: s.id,
    imageIsExample: false,
    sample: true,
  };
}

export const SAMPLE_BEACHES: SampleBeach[] = COAST_SPOTS.map((s, i) => toSampleBeach(s, i + 1));

/** 해변폭 · 길이처럼 비어 있을 수 있는 숫자를 화면 글자로 */
export function meters(v: number | null) {
  return v === null ? "공공데이터 연결 후" : `${v.toLocaleString("ko-KR")}m`;
}

export function sampleBeachFor(spotId: string) {
  return SAMPLE_BEACHES.find((b) => b.spotId === spotId) ?? null;
}
