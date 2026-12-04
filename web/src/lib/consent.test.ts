import { describe, expect, it } from "vitest";
import { afterLogin, canAgree, clearPending, hasPending, PENDING_KEY, savePending } from "./consent";
import { PRIVACY_VERSION } from "./privacy";

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => void (data[k] = v),
    removeItem: (k: string) => void delete data[k],
  };
}

const status = (agreed: boolean) => ({ version: PRIVACY_VERSION, agreed, agreed_at: agreed ? "2026-12-04T00:00:00+00:00" : null });

describe("개인정보 동의 — 순수 함수", () => {
  it("필수 항목 둘이 모두 체크돼야 동의할 수 있다", () => {
    expect(canAgree(true, true)).toBe(true);
    expect(canAgree(true, false)).toBe(false);
    expect(canAgree(false, true)).toBe(false);
    expect(canAgree(false, false)).toBe(false);
  });

  it("로그인 전에 동의해 둔 것은 지금 버전일 때만 인정한다", () => {
    const store = memory();
    expect(hasPending(store)).toBe(false);
    savePending(store);
    expect(store.data[PENDING_KEY]).toBe(PRIVACY_VERSION);
    expect(hasPending(store)).toBe(true);
    expect(hasPending(memory({ [PENDING_KEY]: "2000-01-01" }))).toBe(false); // 옛 버전은 다시 동의
    clearPending(store);
    expect(hasPending(store)).toBe(false);
  });

  it("저장소를 쓸 수 없어도 오류 없이 동의 창으로 이어진다", () => {
    const broken = {
      getItem: () => {
        throw new Error("막힘");
      },
      setItem: () => {
        throw new Error("막힘");
      },
      removeItem: () => {
        throw new Error("막힘");
      },
    };
    expect(() => savePending(broken)).not.toThrow();
    expect(hasPending(broken)).toBe(false);
    expect(() => clearPending(broken)).not.toThrow();
  });

  it("로그인한 뒤: 동의함 → 그대로 / 미리 동의 → 서버에 기록 / 아니면 동의 창", () => {
    expect(afterLogin(status(true), false)).toBe("ready");
    expect(afterLogin(status(true), true)).toBe("ready");
    expect(afterLogin(status(false), true)).toBe("record");
    expect(afterLogin(status(false), false)).toBe("ask");
  });
});
