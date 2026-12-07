import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_PHOTOS, photoFor } from "./coast-photos";
import { MAP_BOUNDS } from "./coast";
import { meters, SAMPLE_BEACHES, sampleBeachFor } from "./sample-beaches";

describe("샘플 데이터 40곳", () => {
  it("40곳이고, 번호 · 장소 id 가 겹치지 않는다", () => {
    expect(SAMPLE_BEACHES).toHaveLength(40);
    expect(new Set(SAMPLE_BEACHES.map((b) => b.spotId)).size).toBe(40);
    expect(SAMPLE_BEACHES.map((b) => b.num)).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
  });

  it("공공데이터(해수욕장정보 서비스)와 같은 항목 이름을 모두 가진다", () => {
    const keys = ["num", "sidoNm", "gugunNm", "staNm", "beachWid", "beachLen", "beachKnd", "linkAddr", "linkNm", "beachImg", "linkTel", "lat", "lon"];
    for (const b of SAMPLE_BEACHES) for (const k of keys) expect(b).toHaveProperty(k);
  });

  it("모두 제주, 구군은 제주시 또는 서귀포시, 위치는 제주 범위 안", () => {
    for (const b of SAMPLE_BEACHES) {
      expect(b.sidoNm).toBe("제주");
      expect(["제주시", "서귀포시"]).toContain(b.gugunNm);
      expect(b.lon).toBeGreaterThan(MAP_BOUNDS.west);
      expect(b.lon).toBeLessThan(MAP_BOUNDS.east);
      expect(b.lat).toBeGreaterThan(MAP_BOUNDS.south);
      expect(b.lat).toBeLessThan(MAP_BOUNDS.north);
    }
  });

  it("확인할 수 없는 숫자(해변폭 · 길이 · 연락처)는 지어내지 않고 비워 둔다", () => {
    for (const b of SAMPLE_BEACHES) {
      expect(b.beachWid).toBeNull();
      expect(b.beachLen).toBeNull();
      expect(b.linkTel).toBeNull();
    }
    expect(meters(null)).toBe("공공데이터 연결 후");
    expect(meters(1200)).toBe("1,200m");
  });

  it("장소 id 로 찾기", () => {
    expect(sampleBeachFor("hamdeok")?.gugunNm).toBe("제주시");
    expect(sampleBeachFor("sindo")?.gugunNm).toBe("서귀포시");
    expect(sampleBeachFor("없음")).toBeNull();
  });
});

describe("사진과 출처", () => {
  it("모든 사진에 찍은 사람 · 라이선스 · 원본 링크가 있고, 파일이 public 폴더에 있다", () => {
    for (const p of ALL_PHOTOS) {
      expect(p.author).not.toBe("");
      // 위키미디어 공용(CC) 또는 한국관광공사(공공누리) 사진만 씁니다
      expect(p.license).toMatch(/^(CC0|퍼블릭 도메인|CC BY(-SA)? \d\.\d|공공누리 제[1-4]유형|이용 조건 미확인\(제주콘텐츠진흥원 협의 필요\))$/);
      expect(p.source).toMatch(/^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|conlab\.visitkorea\.or\.kr\/|www\.ofjeju\.kr\/bussiness\/location\/)/);
      if (p.license.startsWith("이용 조건 미확인")) expect(p.author).toBe("ⓒ제주콘텐츠진흥원"); // 출처 표기
      if (p.license.startsWith("공공누리")) expect(p.author).toBe("ⓒ한국관광공사"); // 공공누리는 출처 표기 필수
      expect(existsSync(join(process.cwd(), "public", p.file))).toBe(true);
    }
  });

  it("40곳 모두 그 장소의 실제 사진 (예시 사진은 쓰지 않음)", () => {
    expect(photoFor("hamdeok")?.example).toBe(false);
    expect(photoFor("samyang")).toMatchObject({ example: false, file: "/coast/samyang.jpg" });
    expect(photoFor("gwangchigi")).toMatchObject({ example: false, file: "/coast/gwangchigi.jpg", license: "공공누리 제3유형" }); // 변경 금지 → 받은 그대로
    expect(photoFor("sindo")).toMatchObject({ file: "/coast/sindo.jpg", author: "ⓒ한국관광공사" }); // 신도포구 그 자리 사진
    expect(photoFor("moseulpo")).toMatchObject({ example: false, file: "/coast/moseulpo.jpg" }); // 2026-12-07 실제 사진으로
    expect(photoFor("bomok")).toMatchObject({ example: false, author: "Cultureolleh" });
    expect(photoFor("hado")).toMatchObject({ file: "/coast/hado.jpg", author: "ⓒ한국관광공사" });
    expect(photoFor("naedo")).toMatchObject({ file: "/coast/naedo.jpg", license: "공공누리 제1유형", author: "ⓒ한국관광공사" });
    expect(photoFor("hwasun")).toMatchObject({ license: "공공누리 제3유형" }); // 변경 금지 → 받은 그대로
    expect(photoFor("hamo")).toMatchObject({ file: "/coast/hamo.jpg", license: "공공누리 제3유형" });
    expect(photoFor("aewol-port")).toMatchObject({ file: "/coast/aewol-port.jpg", author: "ⓒ제주콘텐츠진흥원" }); // 제주콘텐츠진흥원 로케이션 · 이용 조건 미확인(⏳)
    expect(photoFor("없는곳")).toBeNull();
    expect(SAMPLE_BEACHES.filter((b) => b.imageIsExample)).toEqual([]);
    expect(SAMPLE_BEACHES.filter((b) => b.beachImg === "")).toHaveLength(0);
    expect(ALL_PHOTOS.filter((p) => p.example || p.file.includes("example"))).toEqual([]);
  });
});
