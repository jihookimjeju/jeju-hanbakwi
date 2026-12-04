import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONSENT_CHECKS, CONSENT_SUMMARY, POLICY_SECTIONS, PRIVACY_CONTACT_URL, PRIVACY_VERSION } from "./privacy";

describe("개인정보 처리방침 글", () => {
  it("버전이 docs/privacy-policy.md 와 같다 (한쪽만 고치면 실패)", () => {
    const doc = readFileSync(new URL("../../../docs/privacy-policy.md", import.meta.url), "utf-8");
    expect(doc).toContain(`**버전**: ${PRIVACY_VERSION}`);
  });

  it("필수 항목 둘이 있고, 요약에 모으는 것 · 쓰는 곳 · 보관 · 동의하지 않으면이 있다", () => {
    expect(Object.keys(CONSENT_CHECKS)).toEqual(["privacy", "age14"]);
    expect(CONSENT_SUMMARY.map((r) => r.label)).toEqual(["모으는 것", "쓰는 곳", "보관", "동의하지 않으면"]);
  });

  it("넘어가는 곳(Google · Supabase · Vercel)과 권리 · 문의가 빠지지 않았다", () => {
    const all = JSON.stringify(POLICY_SECTIONS);
    for (const word of ["Google (Gemini)", "Supabase", "Vercel", "해시", "동의 철회", "만 14세"]) expect(all).toContain(word);
    expect(PRIVACY_CONTACT_URL.startsWith("https://")).toBe(true);
  });

  it("묻는 글 · 키는 저장하지 않는다고 적혀 있다 (실제 서버 동작과 맞춤)", () => {
    expect(JSON.stringify(POLICY_SECTIONS)).toContain("묻는 글 · 답은 저장하지 않아요");
  });
});
