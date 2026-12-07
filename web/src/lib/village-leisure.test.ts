import { describe, expect, it } from "vitest";
import {
  VILLAGE_BASE_DATE,
  VILLAGE_KINDS,
  VILLAGE_PLACES,
  dongOptions,
  filterVillage,
  kindCounts,
  mapLink,
  metersBetween,
  telHref,
  villageCountNear,
  villageNear,
  type VillagePlace,
} from "./village-leisure";

const mk = (o: Partial<VillagePlace>): VillagePlace => ({
  id: "x", name: "가", village: "", city: "제주시", dong: "애월읍", ri: "", types: [], kinds: ["서핑·보드"],
  tel: "", road: "", jibun: "", lat: 33.45, lon: 126.3, env: [], safety: [], amenity: [], parking: null, ...o,
});

describe("village-leisure 자료", () => {
  it("80곳이고 기준일은 2022-09-30", () => {
    expect(VILLAGE_PLACES).toHaveLength(80);
    expect(VILLAGE_BASE_DATE).toBe("2022-09-30");
  });
  it("모든 곳에 이름 · 갈래 · 제주 안의 좌표가 있다", () => {
    for (const p of VILLAGE_PLACES) {
      expect(p.name).not.toBe("");
      expect(p.kinds.length).toBeGreaterThan(0);
      expect(p.kinds.every((k) => VILLAGE_KINDS.includes(k))).toBe(true);
      expect(p.lat).toBeGreaterThan(33.1);
      expect(p.lat).toBeLessThan(33.7);
      expect(p.lon).toBeGreaterThan(126.1);
      expect(p.lon).toBeLessThan(127.1);
    }
  });
  it("id 가 겹치지 않고, 글자 앞뒤에 공백이 없다", () => {
    expect(new Set(VILLAGE_PLACES.map((p) => p.id)).size).toBe(80);
    expect(VILLAGE_PLACES.every((p) => p.dong === p.dong.trim() && p.name === p.name.trim())).toBe(true);
  });
});

describe("거르기", () => {
  const list = [
    mk({ id: "a", kinds: ["서핑·보드"], dong: "애월읍" }),
    mk({ id: "b", kinds: ["서핑·보드", "카약"], dong: "구좌읍" }),
    mk({ id: "c", kinds: ["카약"], dong: "구좌읍" }),
  ];
  it("전체 · 갈래 · 지역", () => {
    expect(filterVillage(list, "전체", "전체")).toHaveLength(3);
    expect(filterVillage(list, "카약", "전체").map((p) => p.id)).toEqual(["b", "c"]);
    expect(filterVillage(list, "카약", "구좌읍").map((p) => p.id)).toEqual(["b", "c"]);
    expect(filterVillage(list, "서핑·보드", "구좌읍").map((p) => p.id)).toEqual(["b"]);
    expect(filterVillage(list, "보트·제트", "전체")).toEqual([]);
  });
  it("읍면동은 많은 곳부터, 갈래 수는 겹치면 각각 센다", () => {
    expect(dongOptions(list)).toEqual([{ dong: "구좌읍", count: 2 }, { dong: "애월읍", count: 1 }]);
    expect(kindCounts(list)["카약"]).toBe(2);
    expect(kindCounts(list)["서핑·보드"]).toBe(2);
  });
});

describe("거리", () => {
  it("같은 곳은 0m, 위도 0.01도는 약 1.1km", () => {
    expect(metersBetween({ lat: 33.4, lon: 126.3 }, { lat: 33.4, lon: 126.3 })).toBe(0);
    const d = metersBetween({ lat: 33.4, lon: 126.3 }, { lat: 33.41, lon: 126.3 });
    expect(d).toBeGreaterThan(1050);
    expect(d).toBeLessThan(1180);
  });
  it("반경 안만 가까운 순서로", () => {
    const list = [mk({ id: "far", lat: 33.5 }), mk({ id: "near2", lat: 33.4015 }), mk({ id: "near1", lat: 33.4005 })];
    expect(villageNear({ lat: 33.4, lon: 126.3 }, 2000, list).map((x) => x.place.id)).toEqual(["near1", "near2"]);
  });
  it("월정리 해변 둘레에는 해양레저 체험장이 있고, 모르는 장소는 0", () => {
    expect(villageCountNear("woljeong")).toBeGreaterThan(0);
    expect(villageCountNear("없는곳")).toBe(0);
  });
});

describe("링크", () => {
  it("전화번호는 숫자만 남긴다", () => {
    expect(telHref("0507-1332-3769")).toBe("tel:050713323769");
  });
  it("지도 링크에 좌표가 들어간다", () => {
    expect(mapLink({ lat: 33.5, lon: 126.7 })).toContain("mlat=33.5&mlon=126.7");
  });
});
