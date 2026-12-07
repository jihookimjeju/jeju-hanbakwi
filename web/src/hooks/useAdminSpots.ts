"use client";

// 관리자 화면의 상태: 들어올 수 있는지 확인 → 해안 장소 검색 → 추가 · 고치기 · 지우기.
// 관리자인지는 서버(GET /admin/me)가 정합니다. 여기서 막는 것은 화면 편의일 뿐이에요.
import { useCallback, useEffect, useState } from "react";
import { createAdminSpot, deleteAdminSpot, fetchAdminMe, friendlyError, searchAdminSpots, updateAdminSpot } from "@/lib/api";
import { AdminApiError } from "@/lib/admin";
import type { CoastSpotDto } from "@/lib/coast-place";

/** checking: 확인 중 · signed-out: 로그인 안 함 · denied: 관리자 아님 · ok: 들어옴 · error: 서버에 닿지 못함 */
export type AdminAccess = "checking" | "signed-out" | "denied" | "ok" | "error";

export function useAdminSpots(token: string | null, authLoading: boolean) {
  // 서버의 답은 '어느 로그인 · 몇 번째 시도의 것인지'와 함께 둡니다. 로그인이 바뀌면 저절로 '확인 중'이 돼요.
  const [rec, setRec] = useState<{ key: string; access: AdminAccess; error: string | null } | null>(null);
  const [items, setItems] = useState<CoastSpotDto[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [filter, setFilter] = useState({ q: "", area: "", kind: "" });
  const [tries, setTries] = useState(0); // 바뀌면 관리자인지 다시 확인
  const [listTries, setListTries] = useState(0); // 바뀌면 목록만 다시 불러옴(저장 · 지운 뒤)
  const key = `${token}:${tries}`;
  const access: AdminAccess = authLoading ? "checking" : !token ? "signed-out" : rec?.key === key ? rec.access : "checking";
  const accessError = rec?.key === key ? rec.error : null;

  // 들어올 수 있는지 서버에 묻습니다
  useEffect(() => {
    if (authLoading || !token) return;
    let cancelled = false;
    const k = `${token}:${tries}`;
    fetchAdminMe(token)
      .then((me) => !cancelled && setRec({ key: k, access: me.admin ? "ok" : "denied", error: null }))
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof AdminApiError && err.status === 401) setRec({ key: k, access: "signed-out", error: null });
        else setRec({ key: k, access: "error", error: friendlyError(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [token, authLoading, tries]);

  // 검색 조건이 바뀌면 다시 불러옵니다. 글자를 칠 때마다 부르지 않게 0.3초 기다려요.
  useEffect(() => {
    if (access !== "ok" || !token) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setListLoading(true);
      setListError(null);
      searchAdminSpots(token, filter.q, filter.area, filter.kind)
        .then((body) => !cancelled && setItems(body.items))
        .catch((err: unknown) => !cancelled && setListError(friendlyError(err)))
        .finally(() => !cancelled && setListLoading(false));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [access, token, filter, listTries]);

  const reload = useCallback(() => setTries((n) => n + 1), []);
  const reloadList = useCallback(() => setListTries((n) => n + 1), []);

  /** 추가(id 가 null) 또는 고치기. 성공하면 null, 실패하면 오류 문구. */
  const save = useCallback(
    async (id: string | null, body: Record<string, unknown>): Promise<string | null> => {
      if (!token) return "로그인이 필요해요.";
      try {
        if (id === null) await createAdminSpot(token, body);
        else await updateAdminSpot(token, id, body);
        reloadList();
        return null;
      } catch (err) {
        return friendlyError(err);
      }
    },
    [token, reloadList],
  );

  const remove = useCallback(
    async (id: string): Promise<string | null> => {
      if (!token) return "로그인이 필요해요.";
      try {
        await deleteAdminSpot(token, id);
        reloadList();
        return null;
      } catch (err) {
        return friendlyError(err);
      }
    },
    [token, reloadList],
  );

  return { access, accessError, items, listLoading, listError, filter, setFilter, reload, reloadList, save, remove };
}
