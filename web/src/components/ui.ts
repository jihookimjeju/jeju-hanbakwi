// 여러 화면에서 반복해서 쓰는 Tailwind 클래스 묶음. 버튼·칩 모양을 바꾸려면 여기만 고치세요.

const base =
  "inline-flex items-center justify-center gap-2 rounded-pill px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const btnPrimary = `${base} bg-primary text-white hover:bg-primary-dark`;
export const btnOutline = `${base} border border-line bg-surface text-ink hover:bg-mist`;

/** 칩(테마·필터 선택). selected 면 바다색으로 채워집니다.
 *  알약 모양 · 주황 채움은 앱 버튼처럼 보여서, 웹사이트 필터처럼 모서리가 덜 둥근 모양으로 바꿨습니다. */
export function chip(selected: boolean) {
  return `inline-flex shrink-0 items-center rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
    selected
      ? "border-secondary bg-secondary text-white"
      : "border-line bg-surface text-ink hover:border-secondary"
  }`;
}

export const card = "rounded-card border border-line bg-surface";
export const inputClass =
  "w-full rounded-pill border border-line bg-surface px-4 py-2.5 text-sm placeholder:text-muted";
