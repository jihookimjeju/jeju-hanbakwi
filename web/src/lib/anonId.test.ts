import { describe, expect, it } from "vitest";
import { ANON_ID_STORAGE, isAnonIdShape, loadOrCreateAnonId } from "./anonId";

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => void (data[k] = v),
    removeItem: (k: string) => void delete data[k],
  };
}

describe("익명 id (로그인 없이 무료 3번)", () => {
  it("처음이면 만들어 보관하고, 다음에는 같은 id 를 쓴다", () => {
    const store = memory();
    const first = loadOrCreateAnonId(store, () => "11111111-2222-3333-4444-555555555555");
    expect(store.data[ANON_ID_STORAGE]).toBe(first);
    expect(loadOrCreateAnonId(store, () => "다른-id")).toBe(first);
  });

  it("보관된 값의 모양이 틀리면 새로 만든다", () => {
    const store = memory({ [ANON_ID_STORAGE]: "<script>" });
    expect(loadOrCreateAnonId(store, () => "abcdefghijklmnop-1234")).toBe("abcdefghijklmnop-1234");
  });

  it("저장소를 쓸 수 없어도 id 는 돌려준다", () => {
    const broken = {
      getItem: () => {
        throw new Error("막힘");
      },
      setItem: () => {
        throw new Error("막힘");
      },
      removeItem: () => undefined,
    };
    expect(loadOrCreateAnonId(broken, () => "abcdefghijklmnop-1234")).toBe("abcdefghijklmnop-1234");
  });

  it("서버와 같은 모양 검사 (crypto.randomUUID 는 통과)", () => {
    expect(isAnonIdShape(crypto.randomUUID())).toBe(true);
    expect(isAnonIdShape("short")).toBe(false);
    expect(isAnonIdShape("a".repeat(65))).toBe(false);
  });
});
