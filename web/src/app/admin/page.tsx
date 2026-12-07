"use client";

// 관리자 화면: 해안 장소 목록 · 검색 · 추가 · 고치기 · 지우기.
// 관리자만 들어올 수 있게 서버(/admin)가 막습니다(ADMIN_EMAILS). 이 화면은 서버가 답한 대로 보여 주기만 해요.
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { AiAssistant } from "@/components/admin/AiAssistant";
import { SpotEditor } from "@/components/admin/SpotEditor";
import { btnOutline, btnPrimary, card, chip, inputClass } from "@/components/ui";
import { useAdminSpots } from "@/hooks/useAdminSpots";
import { ADMIN_AREAS, ADMIN_KINDS, emptyForm, formFromSpot } from "@/lib/admin";
import { ADMIN } from "@/lib/brand";
import type { CoastSpotDto } from "@/lib/coast-place";

export default function AdminPage() {
  const auth = useAuth();
  const admin = useAdminSpots(auth.token, auth.loading);
  // 열려 있는 입력 창: 없음 · 새 장소 · 고칠 장소
  const [editing, setEditing] = useState<{ spot: CoastSpotDto | null } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function remove(spot: CoastSpotDto) {
    if (!window.confirm(`'${spot.name}'을(를) 지울까요? 되돌릴 수 없어요.`)) return;
    const err = await admin.remove(spot.id);
    setNotice(err ? `지우지 못했어요: ${err}` : `'${spot.name}'을(를) 지웠어요.`);
    if (!err && editing?.spot?.id === spot.id) setEditing(null);
  }

  // 들어오기 전 상태들: 확인 중 · 로그인 필요 · 관리자 아님 · 서버 오류
  if (admin.access !== "ok") {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <h1 className="text-2xl font-extrabold">{ADMIN.title}</h1>
        <div className={`${card} space-y-3 p-4 text-sm`} role="status">
          {admin.access === "checking" && <p>관리자인지 확인하는 중이에요…</p>}
          {admin.access === "signed-out" && (
            <>
              <p>{ADMIN.signedOut}</p>
              {auth.configured ? (
                <button className={btnPrimary} onClick={() => void auth.signInWithGoogle()}>
                  구글로 로그인
                </button>
              ) : (
                <p className="text-muted">이 사이트에는 아직 로그인 설정이 없어요.</p>
              )}
            </>
          )}
          {admin.access === "denied" && <p>{ADMIN.denied}</p>}
          {admin.access === "error" && (
            <>
              <p>서버에 닿지 못했어요: {admin.accessError}</p>
              <button className={btnOutline} onClick={admin.reload}>
                다시 시도
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const { filter, setFilter } = admin;
  return (
    <div className="space-y-5">
      <section className="space-y-1">
        <h1 className="text-2xl font-extrabold md:text-3xl">{ADMIN.title}</h1>
        <p className="text-sm text-muted">{ADMIN.description}</p>
      </section>

      {auth.token && <AiAssistant token={auth.token} onApplied={admin.reloadList} />}

      <section className="space-y-3" aria-label="검색">
        <input
          className={inputClass}
          type="search"
          placeholder="이름 · id · 소개 · 이야기 · 돌고래 안내에서 찾기"
          value={filter.q}
          maxLength={40}
          onChange={(e) => setFilter({ ...filter, q: e.target.value })}
        />
        <div className="flex gap-2 overflow-x-auto pb-1">
          {["", ...ADMIN_AREAS].map((a) => (
            <button key={a || "all"} className={chip(filter.area === a)} onClick={() => setFilter({ ...filter, area: a })}>
              {a || "모든 지역"}
            </button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {["", ...ADMIN_KINDS].map((k) => (
            <button key={k || "all"} className={chip(filter.kind === k)} onClick={() => setFilter({ ...filter, kind: k })}>
              {k || "모든 종류"}
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          {admin.listLoading ? "불러오는 중…" : `${admin.total}곳 중 ${admin.items.length}곳`}
        </p>
        <button className={btnPrimary} onClick={() => setEditing({ spot: null })}>
          + 새 장소
        </button>
      </div>

      {notice && (
        <p role="status" className="rounded-xl bg-mist p-3 text-sm">
          {notice}
        </p>
      )}

      {editing && (
        <SpotEditor
          key={editing.spot?.id ?? "new"}
          initial={editing.spot ? formFromSpot(editing.spot) : emptyForm()}
          isNew={editing.spot === null}
          onCancel={() => setEditing(null)}
          onSave={async (body) => {
            const err = await admin.save(editing.spot?.id ?? null, body);
            if (!err) {
              setNotice(editing.spot ? `'${editing.spot.name}'을(를) 고쳤어요.` : "새 장소를 추가했어요.");
              setEditing(null);
            }
            return err;
          }}
        />
      )}

      {admin.listError ? (
        <div className={`${card} space-y-2 p-4 text-sm`} role="alert">
          <p>목록을 불러오지 못했어요: {admin.listError}</p>
          <button className={btnOutline} onClick={admin.reloadList}>
            다시 시도
          </button>
        </div>
      ) : !admin.listLoading && admin.items.length === 0 ? (
        <p className={`${card} p-4 text-sm text-muted`}>찾는 장소가 없어요. 검색어나 지역을 바꿔 보세요.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {admin.items.map((s) => (
            <li key={s.id} className={`${card} space-y-2 p-4`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold">
                    {s.num}. {s.name}
                  </p>
                  <p className="text-xs text-muted">
                    {s.id} · {s.area} · {s.kind}
                    {s.plogging && " · 줍깅"}
                    {s.dolphin && " · 돌고래"}
                    {s.view_only && " · 보기만"}
                  </p>
                </div>
              </div>
              {s.one_liner && <p className="text-sm">{s.one_liner}</p>}
              <div className="flex flex-wrap gap-2">
                <button className={btnOutline} onClick={() => setEditing({ spot: s })}>
                  고치기
                </button>
                <button className={`${btnOutline} text-primary-dark`} onClick={() => void remove(s)}>
                  지우기
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* 커서 페이징: 서버가 next_cursor 를 줬을 때만 '더 보기' (docs/api.md) */}
      {admin.hasMore && !admin.listLoading && !admin.listError && (
        <div className="flex justify-center">
          <button className={btnOutline} onClick={() => void admin.loadMore()} disabled={admin.moreLoading}>
            {admin.moreLoading ? "불러오는 중…" : `더 보기 (${admin.total - admin.items.length}곳 남음)`}
          </button>
        </div>
      )}
    </div>
  );
}
