// 16곳 해변 모두에서 새활용 공방 좌판이 풍경 · 불턱 · 쓰레기 자리와 겹치지 않는지 확인합니다.
// (도형의 크기만 재므로 브라우저 · WebGL 없이 돌아가요)
import { describe, expect, it } from "vitest";
import { BEACH_LOOKS } from "@/lib/beach-look";
import { overlaps, rectAt } from "@/lib/placement";
import { makeBulteok } from "./haenyeo3d";
import { makeScenery } from "./scenery";
import { chooseWorkshopSpot, TRASH_AREA, WORKSHOP_SIZE, workshopObstacles } from "./workshopSpot";

function setup(spotId: string) {
  const scenery = makeScenery(BEACH_LOOKS[spotId].features, BEACH_LOOKS[spotId].variant ?? 0);
  const bulteok = makeBulteok();
  bulteok.group.position.set(7, 0, 7.5); // SeaScene 과 같은 자리
  return { scenery, bulteok };
}

describe("새활용 공방 좌판 자리", () => {
  for (const spotId of Object.keys(BEACH_LOOKS)) {
    it(`${spotId}: 풍경 · 불턱 · 쓰레기 자리와 겹치지 않는다`, () => {
      const { scenery, bulteok } = setup(spotId);
      const spot = chooseWorkshopSpot(scenery.group, [bulteok.group]);
      const stall = rectAt(spot, WORKSHOP_SIZE, WORKSHOP_SIZE);
      for (const o of [...workshopObstacles(scenery.group, [bulteok.group]), TRASH_AREA]) {
        expect(overlaps(stall, o)).toBe(false);
      }
    });
  }

  it("곽지에서는 용천수 노천탕 자리(-10.5, 6.5 근처)를 피해 다른 자리로 간다", () => {
    const { scenery, bulteok } = setup("gwakji");
    const spot = chooseWorkshopSpot(scenery.group, [bulteok.group]);
    expect(spot).not.toEqual({ x: -10.5, z: 6.5 });
  });
});
