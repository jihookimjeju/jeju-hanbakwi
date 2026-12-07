import { describe, expect, it } from "vitest";
import { adminErrorFrom, appendPage, applySummary, bodyFromForm, describeFields, showValue, changedFields, emptyForm, formFromSpot, searchQuery, validateForm, type SpotForm } from "./admin";
import type { CoastSpotDto } from "./coast-place";

const SPOT: CoastSpotDto = {
  id: "bomok", num: 9, name: "보목포구", kind: "포구", area: "남쪽", sido_nm: "제주", gugun_nm: "서귀포시", beach_knd: "포구",
  beach_wid: null, beach_len: null, lat: 33.246, lng: 126.6, one_liner: "섶섬이 보이는 포구", plogging: false,
  view_only: "일터예요", story: null, dolphin: null, link_addr: "https://www.visitjeju.net", link_nm: "비짓제주",
  image_url: null, image_credit: null, image_source_url: null, image_is_example: false, source: "sample",
};

const good = (): SpotForm => ({ ...emptyForm(), id: "gimnyeong", num: "3", name: "김녕해수욕장", lat: "33.557", lng: "126.759" });

describe("formFromSpot", () => {
  it("null 은 빈칸, 숫자는 글자로", () => {
    const f = formFromSpot(SPOT);
    expect(f).toMatchObject({ num: "9", lat: "33.246", story: "", image_url: "", view_only: "일터예요" });
  });
});

describe("validateForm", () => {
  it("바른 값이면 오류가 없다", () => {
    expect(validateForm(good(), true)).toEqual({});
  });

  it("서버와 같은 규칙으로 틀린 칸을 알려 준다", () => {
    const e = validateForm({ ...good(), id: "Gim Nyeong", num: "0", name: " ", lat: "37.5", lng: "", link_addr: "javascript:alert(1)", image_url: "http://x/a.jpg" }, true);
    expect(Object.keys(e).sort()).toEqual(["id", "image_url", "lat", "link_addr", "lng", "name", "num"]);
  });

  it("고칠 때는 id 를 검사하지 않는다(못 바꾸니까)", () => {
    expect(validateForm({ ...formFromSpot(SPOT), id: "" }, false)).toEqual({});
  });
});

describe("bodyFromForm · changedFields", () => {
  it("숫자 칸은 숫자로, 글자는 앞뒤 빈칸 없이", () => {
    const body = bodyFromForm({ ...good(), name: "  김녕  " });
    expect(body).toMatchObject({ num: 3, lat: 33.557, lng: 126.759, name: "김녕", plogging: false });
  });

  it("바뀐 칸만 고르고 id 는 빼며, 지운 칸은 빈칸으로 보낸다", () => {
    const before = formFromSpot(SPOT);
    const after = { ...before, id: "other", one_liner: "새 소개", view_only: "", plogging: true };
    expect(changedFields(before, after)).toEqual({ one_liner: "새 소개", view_only: "", plogging: true });
    expect(changedFields(before, { ...before, lat: "33.2460" })).toEqual({}); // 같은 숫자면 안 바뀐 것
  });
});

describe("searchQuery", () => {
  it("빈 조건은 빼고 주소 글자로 만든다", () => {
    expect(searchQuery("", "", "")).toBe("");
    expect(searchQuery(" 함덕 ", "북쪽", "")).toBe("?q=%ED%95%A8%EB%8D%95&area=%EB%B6%81%EC%AA%BD");
  });
});

describe("커서 페이징", () => {
  it("커서 · 개수를 주소 글자에 넣는다", () => {
    expect(searchQuery("", "", "", "2:9:bomok", 10)).toBe("?cursor=2%3A9%3Abomok&size=10");
  });

  it("더 받은 묶음을 뒤에 붙이고, 같은 id 는 한 번만 둔다", () => {
    const a = { ...SPOT, id: "a" };
    const b = { ...SPOT, id: "b" };
    const c = { ...SPOT, id: "c" };
    expect(appendPage([a, b], [b, c]).map((s) => s.id)).toEqual(["a", "b", "c"]);
  });
});

describe("adminErrorFrom", () => {
  it("서버의 detail 글자를 쓰고, 없으면 상태별 쉬운 말", () => {
    expect(adminErrorFrom(409, { detail: "같은 id 의 장소가 이미 있습니다." }).message).toContain("같은 id");
    expect(adminErrorFrom(403, null)).toMatchObject({ status: 403, message: "관리자만 쓸 수 있어요." });
    expect(adminErrorFrom(422, { detail: [{ loc: ["body", "lat"] }] }).message).toContain("받지 않는");
  });
});

describe("AI 미리 보기 글", () => {
  it("칸 이름을 화면 말로, 값은 예/아니요 · (비움)으로", () => {
    expect(describeFields({ one_liner: "옥빛 바다", plogging: true, view_only: "", weird: 3 })).toEqual([
      "한 줄 소개: 옥빛 바다",
      "줍깅: 예",
      "보기만 할 까닭: (비움)",
      "weird: 3",
    ]);
    expect(showValue(false)).toBe("아니요");
  });

  it("반영 결과를 한 줄로 줄인다", () => {
    const ok = { action: "update", id: "a", ok: true, error: null };
    const bad = { action: "delete", id: "b", ok: false, error: "없는 장소예요" };
    expect(applySummary([ok, ok])).toBe("2개 반영했어요");
    expect(applySummary([ok, bad])).toBe("1개 반영 · 1개 실패");
  });
});
