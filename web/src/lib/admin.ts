// 관리자 화면(/admin)의 순수 함수: 서버 자료(CoastSpotDto) ↔ 입력 칸(글자), 값 검사, 바뀐 칸만 고르기.
// 왜 따로? 화면 없이 테스트하려고요. 실제로 막는 일(관리자인지 · 값이 바른지)은 서버가 다시 합니다(docs/api.md 의 /admin).
import type { CoastSpotDto } from "./coast-place";

export const ADMIN_KINDS = ["해변", "명소", "포구"] as const;
export const ADMIN_AREAS = ["북쪽", "동쪽", "남쪽", "서쪽"] as const;
export const ADMIN_GUGUN = ["제주시", "서귀포시"] as const;

/** 입력 칸은 모두 글자(또는 체크)로 다룹니다. 숫자는 보낼 때 바꿉니다. */
export interface SpotForm {
  id: string;
  num: string;
  name: string;
  kind: string;
  area: string;
  gugun_nm: string;
  lat: string;
  lng: string;
  beach_knd: string;
  one_liner: string;
  plogging: boolean;
  view_only: string;
  story: string;
  dolphin: string;
  link_nm: string;
  link_addr: string;
  image_url: string;
  image_credit: string;
  image_source_url: string;
  image_is_example: boolean;
}

export type FormErrors = Partial<Record<keyof SpotForm, string>>;

/** 서버가 401 · 403 · 404 · 409 · 422 를 돌려줬을 때. status 로 화면이 갈 길을 정합니다. */
export class AdminApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** 서버 응답 → 오류 문구. FastAPI 의 detail 이 글자면 그대로, 422 목록이면 쉬운 말로. */
export function adminErrorFrom(status: number, body: unknown): AdminApiError {
  const detail = (body as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return new AdminApiError(status, detail);
  if (status === 401) return new AdminApiError(status, "로그인이 필요해요.");
  if (status === 403) return new AdminApiError(status, "관리자만 쓸 수 있어요.");
  if (status === 422) return new AdminApiError(status, "입력한 값 중 서버가 받지 않는 것이 있어요.");
  return new AdminApiError(status, `서버 응답 ${status}`);
}

export function emptyForm(): SpotForm {
  return {
    id: "", num: "", name: "", kind: "해변", area: "북쪽", gugun_nm: "제주시", lat: "", lng: "",
    beach_knd: "", one_liner: "", plogging: false, view_only: "", story: "", dolphin: "",
    link_nm: "", link_addr: "", image_url: "", image_credit: "", image_source_url: "", image_is_example: false,
  };
}

/** 서버의 한 곳 → 입력 칸 (null 은 빈칸으로) */
export function formFromSpot(s: CoastSpotDto): SpotForm {
  return {
    id: s.id, num: String(s.num), name: s.name, kind: s.kind, area: s.area, gugun_nm: s.gugun_nm,
    lat: String(s.lat), lng: String(s.lng), beach_knd: s.beach_knd, one_liner: s.one_liner, plogging: s.plogging,
    view_only: s.view_only ?? "", story: s.story ?? "", dolphin: s.dolphin ?? "",
    link_nm: s.link_nm, link_addr: s.link_addr, image_url: s.image_url ?? "", image_credit: s.image_credit ?? "",
    image_source_url: s.image_source_url ?? "", image_is_example: s.image_is_example,
  };
}

const HTTPS = /^https:\/\/\S+$/;
const PHOTO = /^(\/|https:\/\/)\S*$/;

/** 서버와 같은 규칙으로 미리 검사합니다(docs/api.md). 틀린 칸만 담아 돌려주고, 다 맞으면 빈 객체. */
export function validateForm(f: SpotForm, isNew: boolean): FormErrors {
  const e: FormErrors = {};
  if (isNew && !/^[a-z0-9-]{2,40}$/.test(f.id.trim())) e.id = "영어 소문자 · 숫자 · - 로 2~40자 (예: gimnyeong)";
  const num = Number(f.num);
  if (!Number.isInteger(num) || num < 1 || num > 999) e.num = "1~999 사이 숫자";
  if (!f.name.trim()) e.name = "이름을 적어 주세요";
  else if (f.name.trim().length > 60) e.name = "60자까지";
  const lat = Number(f.lat);
  if (f.lat.trim() === "" || !(lat >= 33 && lat <= 34)) e.lat = "제주 위도 33.0~34.0";
  const lng = Number(f.lng);
  if (f.lng.trim() === "" || !(lng >= 126 && lng <= 127)) e.lng = "제주 경도 126.0~127.0";
  if (f.one_liner.length > 200) e.one_liner = "200자까지";
  if (f.story.length > 1000) e.story = "1000자까지";
  if (f.link_addr.trim() && !HTTPS.test(f.link_addr.trim())) e.link_addr = "https:// 로 시작하는 주소";
  if (f.image_source_url.trim() && !HTTPS.test(f.image_source_url.trim())) e.image_source_url = "https:// 로 시작하는 주소";
  if (f.image_url.trim() && !PHOTO.test(f.image_url.trim())) e.image_url = "/coast/… 또는 https:// 로 시작";
  return e;
}

/** 입력 칸 → 서버에 보낼 값 (숫자는 숫자로, 글자는 앞뒤 빈칸 없이). 빈칸 → null 은 서버가 합니다. */
export function bodyFromForm(f: SpotForm): Record<string, string | number | boolean> {
  const body: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(f) as [keyof SpotForm, string | boolean][]) {
    body[key] = typeof value === "string" ? value.trim() : value;
  }
  body.num = Number(f.num);
  body.lat = Number(f.lat);
  body.lng = Number(f.lng);
  return body;
}

/** 고칠 때는 바뀐 칸만 보냅니다(다른 관리자가 그사이 고친 칸을 덮지 않게). id 는 못 바꿈. */
export function changedFields(before: SpotForm, after: SpotForm): Record<string, string | number | boolean> {
  const a = bodyFromForm(before);
  const b = bodyFromForm(after);
  const out: Record<string, string | number | boolean> = {};
  for (const key of Object.keys(b)) {
    if (key !== "id" && a[key] !== b[key]) out[key] = b[key];
  }
  return out;
}

/** 관리자 목록 한 묶음 (docs/api.md 의 커서 페이징). next_cursor 가 null 이면 끝. */
export interface AdminSpotPage {
  items: CoastSpotDto[];
  total: number;
  next_cursor: string | null;
}

/** 한 번에 받는 개수. 휴대폰에서 한 화면 남짓. */
export const ADMIN_PAGE_SIZE = 10;

/** '더 보기'로 받은 묶음을 앞 목록 뒤에 붙입니다. 그사이 고쳐져 같은 id 가 또 오면 한 번만 둡니다. */
export function appendPage(before: CoastSpotDto[], next: CoastSpotDto[]): CoastSpotDto[] {
  const seen = new Set(before.map((s) => s.id));
  return [...before, ...next.filter((s) => !seen.has(s.id))];
}

/** 검색 주소의 물음 글자. 빈 조건은 빼서 /admin/coast/spots 처럼 깔끔하게. */
export function searchQuery(q: string, area: string, kind: string, cursor: string | null = null, size: number | null = null): string {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (area) params.set("area", area);
  if (kind) params.set("kind", kind);
  if (cursor) params.set("cursor", cursor);
  if (size) params.set("size", String(size));
  const text = params.toString();
  return text ? `?${text}` : "";
}

// ---------------------------------------------------------------- AI 에게 시키기 (docs/api.md 의 /admin/ai)

export interface AiChange {
  action: "create" | "update" | "delete";
  id: string;
  fields: Record<string, unknown>;
  reason: string;
}

export interface AiPlan {
  summary: string;
  changes: AiChange[];
  dropped: { action: string; id: string; why: string }[];
}

export interface AiApplyResult {
  action: string;
  id: string;
  ok: boolean;
  error: string | null;
}

/** 칸 이름을 화면 말로 (모르는 칸은 그대로) */
export const FIELD_LABEL: Record<string, string> = {
  num: "순서 번호", name: "이름", kind: "종류", area: "지역", gugun_nm: "시", beach_knd: "특징", lat: "위도", lng: "경도",
  one_liner: "한 줄 소개", plogging: "줍깅", view_only: "보기만 할 까닭", story: "이야기", dolphin: "돌고래 안내",
  link_addr: "링크 주소", link_nm: "링크 이름",
};

export const ACTION_LABEL: Record<AiChange["action"], string> = { create: "추가", update: "고치기", delete: "지우기" };

/** 값 하나를 화면 글자로: true/false → 예/아니요, 빈 값 → (비움) */
export function showValue(value: unknown): string {
  if (value === true) return "예";
  if (value === false) return "아니요";
  if (value === null || value === undefined || value === "") return "(비움)";
  return String(value);
}

/** 바꿀 내용 한 줄의 칸들 → ["한 줄 소개: 옥빛 바다", …] (미리 보기에 보여 줄 글) */
export function describeFields(fields: Record<string, unknown>): string[] {
  return Object.entries(fields).map(([k, v]) => `${FIELD_LABEL[k] ?? k}: ${showValue(v)}`);
}

/** 반영 결과 요약: "3개 반영 · 1개 실패" */
export function applySummary(results: AiApplyResult[]): string {
  const ok = results.filter((r) => r.ok).length;
  const failed = results.length - ok;
  return failed ? `${ok}개 반영 · ${failed}개 실패` : `${ok}개 반영했어요`;
}
