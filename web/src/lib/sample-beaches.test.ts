import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_PHOTOS, photoFor } from "./coast-photos";
import { MAP_BOUNDS } from "./coast";
import { meters, SAMPLE_BEACHES, sampleBeachFor } from "./sample-beaches";

describe("샘플 데이터 16곳", () => {
  it("16곳이고, 번호 · 장소 id 가 겹치지 않는다", () => {
    expect(SAMPLE_BEACHES).toHaveLength(16);
    expect(new Set(SAMPLE_BEACHES.map((b) => b.spotId)).size).toBe(16);
    expect(SAMPLE_BEACHES.map((b) => b.num)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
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
      expect(p.license).toMatch(/^(CC0|퍼블릭 도메인|CC BY(-SA)? \d\.\d)$/);
      expect(p.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(existsSync(join(process.cwd(), "public", p.file))).toBe(true);
    }
  });

  it("그 장소 사진을 먼저 쓰고, 없으면 예시 사진(해변은 모래, 그 밖은 바위)이며 예시라고 표시한다", () => {
    expect(photoFor("hamdeok").example).toBe(false);
    expect(photoFor("hyeopjae").example).toBe(false); // 그 장소 사진(CC BY-SA)이 있으면 그것을 먼저
    expect(photoFor("samyang")).toMatchObject({ example: true, file: "/coast/free/example-sand.jpg" }); // 사진을 못 찾은 해변
    expect(photoFor("geumneung").example).toBe(false);
    expect(SAMPLE_BEACHES.filter((b) => b.imageIsExample).map((b) => b.spotId).sort()).toEqual(["gwangchigi", "samyang", "sindo"]);
    for (const b of SAMPLE_BEACHES) expect(b.imageIsExample).toBe(photoFor(b.spotId).example);
  });
});
