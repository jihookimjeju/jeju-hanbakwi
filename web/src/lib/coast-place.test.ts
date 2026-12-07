import { describe, expect, it } from "vitest";
import { photoOrExample, placeById, placeFromApi, samplePlaces, type CoastSpotDto } from "./coast-place";

// 서버(도커 DB)의 함덕 한 줄과 같은 값 (supabase/seed_coast.sql)
const HAMDEOK: CoastSpotDto = {
  id: "hamdeok", num: 1, name: "함덕해수욕장", kind: "해변", area: "북쪽",
  sido_nm: "제주", gugun_nm: "제주시", beach_knd: "모래", beach_wid: null, beach_len: null,
  lat: 33.543, lng: 126.669, one_liner: "옥빛 얕은 바다와 서우봉이 함께 보이는 해변",
  plogging: true, view_only: null, story: null, dolphin: null, designated: true, link_addr: "https://www.visitjeju.net", link_nm: "비짓제주",
  image_url: "/coast/free/hamdeok.jpg", image_credit: "Hong Da Hyeon · CC0",
  image_source_url: "https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg", image_is_example: false, source: "sample",
};

describe("서버 응답 → 화면 모양", () => {
  it("snake_case 를 화면 이름으로 바꾸고 null 은 없음(undefined)으로", () => {
    const p = placeFromApi(HAMDEOK);
    expect(p).toMatchObject({ id: "hamdeok", lon: 126.669, oneLine: HAMDEOK.one_liner, gugun: "제주시", beachKind: "모래", beachWidth: null });
    expect(p.viewOnly).toBeUndefined();
    expect(p.photo).toEqual({ url: "/coast/free/hamdeok.jpg", credit: "Hong Da Hyeon · CC0", sourceUrl: HAMDEOK.image_source_url, example: false });
  });

  it("사진이 없으면 photo 는 null 이고, 화면에는 예시 사진(해변 → 모래, 포구 → 바위)", () => {
    const noPhoto = placeFromApi({ ...HAMDEOK, image_url: null });
    expect(noPhoto.photo).toBeNull();
    expect(photoOrExample(noPhoto)).toMatchObject({ url: "/coast/free/example-sand.jpg", example: true });
    expect(photoOrExample({ ...noPhoto, kind: "포구" }).url).toBe("/coast/free/example-rock.jpg");
    expect(photoOrExample(placeFromApi(HAMDEOK)).url).toBe("/coast/free/hamdeok.jpg");
  });

  it("웹 샘플과 서버 응답은 같은 장소면 같은 모양 (같은 원본에서 만들었으므로)", () => {
    const sample = placeById(samplePlaces(), "hamdeok");
    expect(sample).toEqual(placeFromApi(HAMDEOK));
  });

  it("샘플은 40곳(지정 해수욕장 12곳 포함), id 로 찾기", () => {
    expect(samplePlaces()).toHaveLength(40);
    expect(samplePlaces().filter((p) => p.designated)).toHaveLength(12);
    expect(placeById(samplePlaces(), "없음")).toBeNull();
  });
});
