"use client";

// 바당마당의 상태: 지금 동작 · 하늘 · 줍깅 점수 · 분리배출 문제 · 숨비소리 횟수 · 물멍 시간
// · 해녀 · 바다 지킴이와 대화 · 스노쿨에서 찾은 생물
// 계산(어느 수거함인지, 점수, 숨쉬기 단계)은 lib/coast.ts 의 순수 함수를 씁니다.
import { useEffect, useState } from "react";
import type { Mode } from "@/components/sea/avatar";
import type { Npc } from "@/components/sea/NpcTalk";
import type { Sky } from "@/components/sea/SeaScene";
import { binFor, ploggingScore, type Bin, type TrashKind } from "@/lib/coast";

const SKIES: Sky[] = ["낮", "노을", "밤"];
const TRASH_PER_ROUND = 8;

export function useSeaPlay(initialMode: Mode, initialSky: Sky = "낮") {
  const [mode, setModeState] = useState<Mode>(initialMode);
  const [sky, setSky] = useState<Sky>(initialSky);
  const [pending, setPending] = useState<TrashKind | null>(null); // 지금 나눠 버려야 할 쓰레기
  const [feedback, setFeedback] = useState<string | null>(null);
  const [picked, setPicked] = useState(0);
  const [sortedRight, setSortedRight] = useState(0);
  const [trashRound, setTrashRound] = useState(0);
  const [pickedThisRound, setPickedThisRound] = useState(0);
  const [sumbi, setSumbi] = useState(0);
  const [sumbiFlash, setSumbiFlash] = useState(false);
  const [calmSeconds, setCalmSeconds] = useState(0);
  const [talkWith, setTalkWith] = useState<Npc | null>(null); // 지금 이야기하는 캐릭터
  const [talkIndex, setTalkIndex] = useState<number | null>(null); // 고른 질문 (null 이면 인사만)
  const [creature, setCreature] = useState<string | null>(null); // 지금 보고 있는 바다속 생물
  const [found, setFound] = useState<string[]>([]); // 스노쿨에서 찾은 생물 id 들

  // 물멍 중에만 1초씩 시간을 셉니다
  useEffect(() => {
    if (mode !== "물멍") return;
    const id = setInterval(() => setCalmSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [mode]);

  // 숨비소리 말풍선은 잠깐만 보여 줍니다
  useEffect(() => {
    if (!sumbiFlash) return;
    const id = setTimeout(() => setSumbiFlash(false), 1800);
    return () => clearTimeout(id);
  }, [sumbiFlash]);

  return {
    mode,
    sky,
    pending,
    feedback,
    picked,
    sortedRight,
    score: ploggingScore(picked, sortedRight),
    trashLeft: TRASH_PER_ROUND - pickedThisRound,
    trashRound,
    sumbi,
    sumbiFlash,
    calmSeconds,
    talkWith,
    talkIndex,
    creature,
    found,
    openTalk(who: Npc) {
      setTalkWith(who);
      setTalkIndex(null);
    },
    closeTalk() {
      setTalkWith(null);
    },
    ask(index: number) {
      setTalkIndex(index);
    },
    showCreature(id: string) {
      setCreature(id);
      setFound((list) => (list.includes(id) ? list : [...list, id]));
    },
    hideCreature() {
      setCreature(null);
    },
    setMode(m: Mode) {
      setModeState(m);
      setCreature(null);
      setPending(null);
      setFeedback(null);
      if (m === "물멍") setCalmSeconds(0);
    },
    nextSky() {
      setSky((s) => SKIES[(SKIES.indexOf(s) + 1) % SKIES.length]);
    },
    pickTrash(kind: TrashKind) {
      setPicked((n) => n + 1);
      setPickedThisRound((n) => n + 1);
      setPending(kind);
      setFeedback(null);
    },
    sortInto(bin: Bin) {
      if (!pending) return;
      const answer = binFor(pending);
      if (answer === bin) {
        setSortedRight((n) => n + 1);
        setFeedback(`딩동! ${pending}은(는) ${answer} 수거함이 맞아요.`);
      } else {
        setFeedback(`아쉬워요. ${pending}은(는) ${answer} 수거함에 버려요.`);
      }
      setPending(null);
    },
    spreadAgain() {
      setTrashRound((r) => r + 1);
      setPickedThisRound(0);
      setFeedback(null);
    },
    surfaced() {
      setSumbi((n) => n + 1);
      setSumbiFlash(true);
    },
  };
}
