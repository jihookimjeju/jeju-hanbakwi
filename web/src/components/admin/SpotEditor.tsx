"use client";

// 해안 장소 한 곳을 추가하거나 고치는 입력 창. 검사 · 바뀐 칸 고르기는 lib/admin.ts 의 순수 함수가 합니다.
import { useEffect, useRef, useState } from "react";
import { ADMIN_AREAS, ADMIN_GUGUN, ADMIN_KINDS, bodyFromForm, changedFields, validateForm, type FormErrors, type SpotForm } from "@/lib/admin";
import { btnOutline, btnPrimary, card } from "../ui";

const field = "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm";

type Props = {
  initial: SpotForm;
  isNew: boolean;
  onSave: (body: Record<string, unknown>) => Promise<string | null>; // 성공하면 null
  onCancel: () => void;
};

export function SpotEditor({ initial, isNew, onSave, onCancel }: Props) {
  const [form, setForm] = useState<SpotForm>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // 목록 아래쪽에서 '고치기'를 눌러도 창이 보이게, 열릴 때 창 쪽으로 옮겨 갑니다(휴대폰에서 특히).
  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const set = <K extends keyof SpotForm>(key: K, value: SpotForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validateForm(form, isNew);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const body = isNew ? bodyFromForm(form) : changedFields(initial, form);
    if (!isNew && Object.keys(body).length === 0) return onCancel(); // 바뀐 것이 없으면 그냥 닫기
    setBusy(true);
    setServerError(null);
    const err = await onSave(body);
    setBusy(false);
    if (err) setServerError(err);
  }

  // 글자 칸 하나: 이름표 + 칸 + 틀렸을 때 까닭
  const text = (key: keyof SpotForm, label: string, opts: { area?: boolean; placeholder?: string; disabled?: boolean } = {}) => (
    <label className="block space-y-1 text-sm">
      <span className="font-semibold">{label}</span>
      {opts.area ? (
        <textarea className={`${field} min-h-20`} value={form[key] as string} placeholder={opts.placeholder} onChange={(e) => set(key, e.target.value)} />
      ) : (
        <input className={field} value={form[key] as string} placeholder={opts.placeholder} disabled={opts.disabled} onChange={(e) => set(key, e.target.value)} />
      )}
      {errors[key] && <span className="block text-xs text-primary-dark">{errors[key]}</span>}
    </label>
  );

  const select = (key: "kind" | "area" | "gugun_nm", label: string, choices: readonly string[]) => (
    <label className="block space-y-1 text-sm">
      <span className="font-semibold">{label}</span>
      <select className={field} value={form[key]} onChange={(e) => set(key, e.target.value)}>
        {choices.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
    </label>
  );

  const check = (key: "plogging" | "image_is_example", label: string) => (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={form[key]} onChange={(e) => set(key, e.target.checked)} />
      {label}
    </label>
  );

  return (
    <form ref={formRef} onSubmit={submit} className={`${card} scroll-mt-20 space-y-4 p-4`} aria-label={isNew ? "새 해안 장소" : `${initial.name} 고치기`}>
      <h2 className="text-lg font-bold">{isNew ? "새 해안 장소 추가" : `고치기 — ${initial.name}`}</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {text("id", "id (지도 주소에 쓰여요)", { placeholder: "gimnyeong", disabled: !isNew })}
        {text("num", "섬 한 바퀴 순서 번호", { placeholder: "3" })}
        {text("name", "이름", { placeholder: "김녕해수욕장" })}
        {select("kind", "종류", ADMIN_KINDS)}
        {select("area", "지역", ADMIN_AREAS)}
        {select("gugun_nm", "시", ADMIN_GUGUN)}
        {text("lat", "위도", { placeholder: "33.557" })}
        {text("lng", "경도", { placeholder: "126.759" })}
        {text("beach_knd", "특징 (모래 · 암반 등)")}
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-bold text-secondary">소개 · 줍깅 · 안전</legend>
        {text("one_liner", "한 줄 소개")}
        {check("plogging", "줍깅하기 좋은 곳")}
        {text("view_only", "보기만 해야 하는 까닭 (비우면 없음)", { area: true })}
        {text("dolphin", "돌고래 안내 (비우면 없음)", { area: true })}
        {text("story", "엮은 제주 이야기 (비우면 없음)", { area: true })}
      </fieldset>

      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-bold text-secondary">공식 링크 · 사진 출처</legend>
        {text("link_nm", "링크 이름", { placeholder: "비짓제주" })}
        {text("link_addr", "링크 주소", { placeholder: "https://…" })}
        {text("image_url", "사진 경로", { placeholder: "/coast/free/… 또는 https://…" })}
        {text("image_credit", "찍은 사람 · 라이선스")}
        {text("image_source_url", "사진 원본 주소", { placeholder: "https://…" })}
        <div className="flex items-end pb-2">{check("image_is_example", "그 장소가 아닌 예시 사진")}</div>
      </fieldset>

      {/* 틀린 칸이 위쪽에 있어도 버튼 옆에서 알 수 있게 (휴대폰에서는 화면 밖일 때가 많아서) */}
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-sm text-primary-dark">
          고칠 칸이 {Object.keys(errors).length}개 있어요. 칸 아래 빨간 글자를 확인해 주세요.
        </p>
      )}
      {serverError && (
        <p role="alert" className="rounded-xl bg-mist p-3 text-sm text-primary-dark">
          저장하지 못했어요: {serverError}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={btnPrimary} disabled={busy}>
          {busy ? "저장 중…" : isNew ? "추가하기" : "저장하기"}
        </button>
        <button type="button" className={btnOutline} onClick={onCancel} disabled={busy}>
          닫기
        </button>
      </div>
    </form>
  );
}
