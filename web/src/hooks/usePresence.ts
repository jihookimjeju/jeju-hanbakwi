"use client";

// 같은 해변의 바당마당에 지금 접속한 다른 방문자를 실시간으로 주고받습니다. (Supabase Realtime Presence)
// - 표(DB)를 쓰지 않고, 연결된 동안만 '나 여기 있어요' 상태를 주고받습니다. 창을 닫으면 사라져요.
// - 보내는 것: 임의 id · 임의 별명 · 동작 · 위치(x, z). 이름 · 이메일 같은 개인 정보는 보내지 않습니다.
// - 설정이 없거나 연결에 실패해도 화면은 '혼자 보기'로 계속 동작합니다.
import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import type { Mode } from "@/components/sea/avatar";
import { makeNickname, othersFrom, roomFor, shouldSend, type Visitor } from "@/lib/presence";
import { getSupabase } from "@/lib/supabase";

export type PresenceStatus = "off" | "connecting" | "live" | "error";

export function usePresence(spotId: string, mode: Mode) {
  const [me] = useState(() => ({ id: crypto.randomUUID(), name: makeNickname(Math.random) }));
  const [status, setStatus] = useState<PresenceStatus>(() => (getSupabase() ? "connecting" : "off"));
  const [others, setOthers] = useState<Visitor[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pos = useRef({ x: 0, z: 0 }); // 내 마지막 위치
  const lastSent = useRef<{ x: number; z: number; at: number } | null>(null);
  const modeRef = useRef(mode);

  const send = () => {
    const ch = channelRef.current;
    if (!ch) return;
    lastSent.current = { ...pos.current, at: Date.now() };
    void ch.track({ id: me.id, name: me.name, mode: modeRef.current, x: pos.current.x, z: pos.current.z });
  };

  // 해변(방)이 바뀌면 그 방에 새로 들어갑니다
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    const channel = supabase.channel(roomFor(spotId), { config: { presence: { key: me.id } } });
    channelRef.current = channel;
    channel
      .on("presence", { event: "sync" }, () => {
        setOthers(othersFrom(channel.presenceState() as Record<string, unknown[]>, me.id));
      })
      .subscribe((s) => {
        if (s === "SUBSCRIBED") {
          setStatus("live");
          lastSent.current = null;
          send();
        } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") {
          setStatus("error");
        }
      });
    return () => {
      channelRef.current = null;
      setOthers([]);
      void channel.untrack();
      void supabase.removeChannel(channel);
    };
    // send 는 ref 만 쓰므로 의존성에서 뺍니다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spotId, me.id]);

  // 동작이 바뀌면 바로 알립니다
  useEffect(() => {
    modeRef.current = mode;
    send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  return {
    me,
    status,
    others,
    /** 3D 장면이 내 위치를 알려 줄 때 부릅니다. 충분히 움직였을 때만 보냅니다. */
    report(x: number, z: number) {
      pos.current = { x, z };
      if (shouldSend(lastSent.current, { x, z, at: Date.now() })) send();
    },
  };
}
