"use client";

// 해안 장소를 서버(GET /coast/spots)에서 불러옵니다.
// - status "loading": 불러오는 중
// - status "live":    서버(도커 DB)의 데이터
// - status "sample":  서버에 닿지 못해 웹에 들어 있는 샘플을 대신 보여 주는 중 (배포 주소처럼 서버가 없을 때도 화면이 죽지 않게)
import { useCallback, useEffect, useState } from "react";
import { fetchCoastPlaces, friendlyError } from "@/lib/api";
import { samplePlaces, type CoastPlace } from "@/lib/coast-place";

export type CoastStatus = "loading" | "live" | "sample";

export function useCoastPlaces() {
  const [places, setPlaces] = useState<CoastPlace[]>([]);
  const [status, setStatus] = useState<CoastStatus>("loading");
  const [reason, setReason] = useState<string | null>(null); // 샘플로 바꾼 까닭
  const [tries, setTries] = useState(0); // 바뀌면 다시 불러옴

  useEffect(() => {
    const ctrl = new AbortController();
    fetchCoastPlaces(ctrl.signal)
      .then((list) => {
        setPlaces(list);
        setStatus("live");
        setReason(null);
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return; // 화면을 떠나 그만둔 것은 오류가 아님
        setPlaces(samplePlaces());
        setStatus("sample");
        setReason(friendlyError(err));
      });
    return () => ctrl.abort();
  }, [tries]);

  const retry = useCallback(() => {
    setStatus("loading");
    setTries((n) => n + 1);
  }, []);

  return { places, status, reason, retry };
}
