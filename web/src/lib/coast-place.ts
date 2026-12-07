// 화면에서 쓰는 '해안 장소' 모양과, 서버 응답 · 웹 샘플을 그 모양으로 바꾸는 순수 함수.
// 왜 따로? 서버(snake_case)와 화면(camelCase)의 이름이 달라서, 바꾸는 곳을 한 군데로 모아 테스트하려고요.
import type { CoastSpot } from "./coast-data";
import { COAST_SPOTS } from "./coast-data";
import { EXAMPLE_ROCK, EXAMPLE_SAND, photoFor } from "./coast-photos";
import { sampleBeachFor } from "./sample-beaches";

/** 서버 GET /coast/spots 의 한 줄 (docs/api.md 의 CoastSpot) */
export interface CoastSpotDto {
  id: string;
  num: number;
  name: string;
  kind: CoastSpot["kind"];
  area: CoastSpot["area"];
  sido_nm: string;
  gugun_nm: string;
  beach_knd: string;
  beach_wid: number | null;
  beach_len: number | null;
  lat: number;
  lng: number;
  one_liner: string;
  plogging: boolean;
  view_only: string | null;
  story: string | null;
  dolphin: string | null;
  designated?: boolean; // 008 전 서버는 보내지 않을 수 있어 없으면 false
  link_addr: string;
  link_nm: string;
  image_url: string | null;
  image_credit: string | null;
  image_source_url: string | null;
  image_is_example: boolean;
  source: string;
}

export interface PlacePhoto {
  url: string;
  credit: string; // "찍은 사람 · 라이선스"
  sourceUrl: string;
  example: boolean; // 그 장소가 아닌 예시 사진
}

/** 화면이 쓰는 해안 장소: 지도 · 목록에 쓰던 CoastSpot 에 공공데이터 항목과 사진을 더한 것 */
export interface CoastPlace extends CoastSpot {
  num: number;
  gugun: string;
  beachKind: string;
  beachWidth: number | null;
  beachLength: number | null;
  photo: PlacePhoto | null;
}

/** 서버 응답 한 줄 → 화면 모양 */
export function placeFromApi(d: CoastSpotDto): CoastPlace {
  return {
    id: d.id,
    num: d.num,
    name: d.name,
    kind: d.kind,
    area: d.area,
    lat: d.lat,
    lon: d.lng,
    oneLine: d.one_liner,
    plogging: d.plogging,
    viewOnly: d.view_only ?? undefined,
    story: d.story ?? undefined,
    dolphin: d.dolphin ?? undefined,
    designated: d.designated ?? false,
    gugun: d.gugun_nm,
    beachKind: d.beach_knd,
    beachWidth: d.beach_wid,
    beachLength: d.beach_len,
    photo: d.image_url
      ? { url: d.image_url, credit: d.image_credit ?? "", sourceUrl: d.image_source_url ?? "", example: d.image_is_example }
      : null,
  };
}

/** 서버에 닿지 못할 때 쓰는 웹 샘플(같은 원본: coast-data · sample-beaches · coast-photos) → 화면 모양 */
export function samplePlaces(): CoastPlace[] {
  return COAST_SPOTS.map((s) => {
    const b = sampleBeachFor(s.id);
    const p = photoFor(s.id);
    return {
      ...s,
      designated: s.designated ?? false,
      num: b?.num ?? 0,
      gugun: b?.gugunNm ?? "",
      beachKind: b?.beachKnd ?? "",
      beachWidth: b?.beachWid ?? null,
      beachLength: b?.beachLen ?? null,
      photo: { url: p.file, credit: `${p.author} · ${p.license}`, sourceUrl: p.source, example: p.example },
    };
  });
}

export function placeById(list: CoastPlace[], id: string | null) {
  return list.find((p) => p.id === id) ?? null;
}

/** 사진이 없는 장소(서버 값이 비었을 때)는 예시 사진으로. 화면이 사진 자리를 비우지 않게 합니다.
 *  고르는 규칙은 coast-photos 와 같아요: 해변은 모래 해변 예시, 명소 · 포구는 바위 해안 예시. */
export function photoOrExample(place: CoastPlace): PlacePhoto {
  if (place.photo) return place.photo;
  const ex = place.kind === "해변" ? EXAMPLE_SAND : EXAMPLE_ROCK;
  return { url: ex.file, credit: `${ex.author} · ${ex.license}`, sourceUrl: ex.source, example: true };
}
