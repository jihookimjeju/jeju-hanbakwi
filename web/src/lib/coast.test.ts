import { describe, expect, it } from "vitest";
import { SORT_GUIDE } from "./cleanup";
import { COAST_SPOTS } from "./coast-data";
import {
  MARKER_EMOJI,
  BINS,
  binFor,
  DRIFT_KINDS,
  pickTrashRound,
  TRASH_INFO,
  breathAt,
  clock,
  filterSpots,
  groupByArea,
  outlinePoints,
  ploggingScore,
  project,
  projectAround,
  sampleColors,
  TRASH_KINDS,
} from "./coast";

describe("project", () => {
  it("범위의 북서쪽 끝은 (0,0), 남동쪽 끝은 (가로,세로)", () => {
    expect(project(126.12, 33.6, 100, 50)).toEqual({ x: 0, y: 0 });
    expect(project(127.0, 33.17, 100, 50)).toEqual({ x: 100, y: 50 });
  });

  it("모든 해안 장소가 지도 안에 들어온다", () => {
    for (const s of COAST_SPOTS) {
      const p = project(s.lon, s.lat, 800, 400);
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(800);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(400);
    }
  });

  it("해안선 문자열은 점마다 'x,y' 꼴", () => {
    expect(outlinePoints(800, 400).split(" ").every((p) => /^[\d.]+,[\d.]+$/.test(p))).toBe(true);
  });
});

describe("filterSpots / groupByArea", () => {
  it("해수욕장 탭은 제주 지정 해수욕장 12곳 (신양섭지 · 화순금모래 포함)", () => {
    const list = filterSpots(COAST_SPOTS, "해수욕장", "전체");
    expect(list.map((s) => s.name).sort()).toEqual(
      ["곽지해수욕장", "금능해수욕장", "김녕 성세기해변", "삼양해수욕장", "신양섭지해수욕장", "월정리해변", "이호테우해변",
        "중문색달해변", "표선해수욕장", "함덕해수욕장", "협재해수욕장", "화순금모래해수욕장"].sort(),
    );
  });

  it("장소 id 는 겹치지 않고, 포구는 15곳 넘게 있다", () => {
    expect(new Set(COAST_SPOTS.map((s) => s.id)).size).toBe(COAST_SPOTS.length);
    expect(filterSpots(COAST_SPOTS, "포구", "전체").length).toBeGreaterThanOrEqual(15);
  });

  it("플로깅 탭은 플로깅 가능한 곳만", () => {
    const list = filterSpots(COAST_SPOTS, "플로깅", "전체");
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((s) => s.plogging)).toBe(true);
  });

  it("돌고래 탭은 돌고래 안내가 있는 곳만 (신도포구 · 김녕)", () => {
    const list = filterSpots(COAST_SPOTS, "돌고래", "전체");
    expect(list.map((s) => s.id).sort()).toEqual(["gimnyeong", "sindo"]);
    expect(list.every((s) => s.dolphin)).toBe(true);
  });

  it("지역과 탭을 함께 거른다", () => {
    const list = filterSpots(COAST_SPOTS, "포구", "서쪽");
    expect(list.map((s) => s.id)).toEqual(["sindo", "aewol-port", "hallim-port", "chagwido-port", "moseulpo"]);
  });

  it("북 → 동 → 남 → 서 순서로 묶고 빈 묶음은 뺀다", () => {
    const groups = groupByArea(filterSpots(COAST_SPOTS, "포구", "전체"));
    expect(groups.map((g) => g.area)).toEqual(["북쪽", "동쪽", "남쪽", "서쪽"]); // 포구: 도두 · 성산포 · 보목 · 신도…
    const dolphins = groupByArea(filterSpots(COAST_SPOTS, "돌고래", "전체"));
    expect(dolphins.map((g) => g.area)).toEqual(["북쪽", "서쪽"]); // 동 · 남 묶음은 비어서 빠짐
  });
});

describe("분리배출", () => {
  it("쓰레기마다 알맞은 수거함", () => {
    expect(binFor("페트병")).toBe("플라스틱");
    expect(binFor("음료 캔")).toBe("캔");
    expect(binFor("유리병")).toBe("유리");
    expect(binFor("담배꽁초")).toBe("일반");
  });

  it("모든 쓰레기 종류에 수거함이 있다", () => {
    expect(TRASH_KINDS.every((k) => binFor(k))).toBe(true);
  });

  it("떠밀려 온 해양쓰레기: 부표는 스티로폼, 그물 · 밧줄 · 낚싯줄은 어구", () => {
    expect(binFor("스티로폼 부표")).toBe("스티로폼");
    expect(binFor("그물 조각")).toBe("어구");
    expect(binFor("밧줄")).toBe("어구");
    expect(binFor("낚싯줄")).toBe("어구");
    expect(binFor("외국 글자 페트병")).toBe("플라스틱");
    expect(DRIFT_KINDS).toHaveLength(5);
    expect(TRASH_INFO.every((t) => t.from && t.tip && BINS.includes(t.bin))).toBe(true);
  });

  it("한 판 쓰레기는 해양쓰레기와 여행자 쓰레기가 번갈아 섞인다", () => {
    const round = pickTrashRound(8, () => 0.5);
    expect(round).toHaveLength(8);
    expect(round.filter((k) => DRIFT_KINDS.includes(k))).toHaveLength(4);
  });

  it("한 판에 새활용 재료(밧줄 · 페트병)가 두 개 이상씩 있다", () => {
    for (const r of [0, 0.3, 0.5, 0.7, 0.99]) {
      const round = pickTrashRound(8, () => r);
      expect(round).toHaveLength(8);
      expect(round.filter((k) => k === "밧줄").length).toBeGreaterThanOrEqual(2);
      expect(round.filter((k) => k === "페트병" || k === "외국 글자 페트병").length).toBeGreaterThanOrEqual(2);
    }
  });

  it("수거함 이름은 '나눠 담기' 표와 같다", () => {
    const guide = SORT_GUIDE.map((s) => s.bin as string);
    for (const b of BINS) expect(guide.some((g) => g.startsWith(b))).toBe(true);
  });

  it("맞게 나누면 점수가 두 배", () => {
    expect(ploggingScore(3, 0)).toBe(30);
    expect(ploggingScore(3, 3)).toBe(60);
  });
});

describe("숨쉬기와 시계", () => {
  it("4초 들이쉬기 → 4초 멈추기 → 6초 내쉬기를 되풀이", () => {
    expect(breathAt(0)).toEqual({ label: "들이쉬기", left: 4 });
    expect(breathAt(4.5).label).toBe("멈추기");
    expect(breathAt(9)).toEqual({ label: "호오이~ 내쉬기", left: 5 });
    expect(breathAt(14).label).toBe("들이쉬기"); // 한 바퀴(14초) 뒤 처음으로
  });

  it("초를 분:초로", () => {
    expect(clock(0)).toBe("0:00");
    expect(clock(185)).toBe("3:05");
  });
});

describe("projectAround", () => {
  const c = { lat: 33.5, lon: 126.5 };
  it("가운데 장소는 정사각형 한가운데", () => {
    expect(projectAround(c, c, 1000, 200)).toEqual({ x: 100, y: 100 });
  });
  it("북쪽 1km 는 맨 위, 동쪽 1km 는 맨 오른쪽", () => {
    expect(projectAround(c, { lat: 33.5 + 1000 / 111320, lon: 126.5 }, 1000, 200)).toEqual({ x: 100, y: 0 });
    const east = projectAround(c, { lat: 33.5, lon: 126.5 + 1000 / (111320 * Math.cos((33.5 * Math.PI) / 180)) }, 1000, 200);
    expect(east).toEqual({ x: 200, y: 100 });
  });
});

describe("sampleColors", () => {
  // 위 절반은 하늘(밝은 하늘색), 아래 절반은 왼쪽 바다(청록) · 오른쪽 모래(베이지)인 4×4 그림
  const sky = [200, 230, 250, 255];
  const sea = [20, 120, 160, 255];
  const sand = [230, 210, 170, 255];
  const rows = [
    [sky, sky, sky, sky],
    [sky, sky, sky, sky],
    [sea, sea, sand, sand],
    [sea, sea, sand, sand],
  ];
  const pixels = rows.flat(2);

  it("아래쪽의 바다색과 모래색을 따로 구한다", () => {
    expect(sampleColors(pixels, 4)).toEqual({ sea: "#1478a0", sand: "#e6d2aa" });
  });

  it("바다도 모래도 없으면 null", () => {
    expect(sampleColors(Array(4 * 4 * 4).fill(0), 4)).toEqual({ sea: null, sand: null });
  });
});

describe("MARKER_EMOJI", () => {
  it("모든 장소 종류에 기호가 있다(빠지면 지도에 빈 핀이 생김)", () => {
    for (const spot of COAST_SPOTS) expect(MARKER_EMOJI[spot.kind]).toBeTruthy();
    expect(MARKER_EMOJI.포구).toBe("⛵");
  });
});
