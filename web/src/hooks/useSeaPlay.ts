"use client";

// 바당마당의 상태: 지금 동작 · 하늘 · 줍깅 점수 · 분리배출 문제 · 숨비소리 횟수 · 물멍 시간
// · 해녀 · 바다 지킴이와 대화 · 스노쿨에서 찾은 생물
// 계산(어느 수거함인지, 점수, 숨쉬기 단계)은 lib/coast.ts 의 순수 함수를 씁니다.
import { useEffect, useState } from "react";
import type { Mode } from "@/components/sea/avatar";
import type { Npc } from "@/components/sea/NpcTalk";
import type { Sky } from "@/components/sea/SeaScene";
import { judgeFind, rollFind, type BeachFind } from "@/lib/beachcombing";
import { ploggingScore, trashInfo, type Bin, type TrashKind } from "@/lib/coast";
import { craftById, make, MATERIAL_EMOJI, materialFromTrash, NO_MATERIALS, type Materials } from "@/lib/upcycle";
import { waveMessage, type WaveEvent } from "@/lib/waves";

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
  // 서핑: '일어서기' 누른 횟수(3D 에 알리는 신호) · 점수 · 가장 길게 탄 거리 · 탄 횟수 · 지금 띄울 말
  const [surfTry, setSurfTry] = useState(0);
  const [surfScore, setSurfScore] = useState(0);
  const [bestRide, setBestRide] = useState(0);
  const [rides, setRides] = useState(0);
  const [waveReady, setWaveReady] = useState(false); // 지금 일어서면 탈 수 있는 때
  const [waveMsg, setWaveMsg] = useState<string | null>(null);
  // 비치코밍 이벤트: 쓰레기를 주울 때 가끔 정해 두었다가(nextFind), 분리배출을 마치면 모래 위에 반짝이며 나타나고(eventFind),
  // 그것을 누르면 가져갈지 둘지 고르는 창이 떠요(pendingFind). 두고 간 것은 모래 위에 남아요(leftFinds).
  const [nextFind, setNextFind] = useState<BeachFind | null>(null);
  const [eventFind, setEventFind] = useState<BeachFind | null>(null);
  const [pendingFind, setPendingFind] = useState<BeachFind | null>(null);
  const [leftFinds, setLeftFinds] = useState<string[]>([]);
  const [metFinds, setMetFinds] = useState<string[]>([]); // 만나 본 것 id
  const [bag, setBag] = useState<string[]>([]); // 주머니에 넣은 것 (가져가도 되는 것만)
  const [goodChoices, setGoodChoices] = useState(0); // 가져갈지 둘지 바르게 고른 수
  // 새활용 공방: 모은 재료(바다유리 · 밧줄 · 병뚜껑)와 만든 작품
  const [materials, setMaterials] = useState<Materials>(NO_MATERIALS);
  const [crafts, setCrafts] = useState<string[]>([]);
  const [workshopOpen, setWorkshopOpen] = useState(false);
  const [viewingCraft, setViewingCraft] = useState<string | null>(null); // 크게 보고 있는 작품
  const [wearingNecklace, setWearingNecklace] = useState(false); // 만든 목걸이를 아바타 목에 걸었는지
  const addMaterial = (m: keyof Materials) => setMaterials((s) => ({ ...s, [m]: s[m] + 1 }));
  // 요트: 다음 부표 번호(0부터) · 돈 바퀴 수
  const [nextBuoy, setNextBuoy] = useState(0);
  const [laps, setLaps] = useState(0);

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

  // 파도 소식 말풍선도 잠깐만
  useEffect(() => {
    if (!waveMsg) return;
    const id = setTimeout(() => {
      setWaveMsg(null);
      setWaveReady(false);
    }, 2200);
    return () => clearTimeout(id);
  }, [waveMsg]);

  return {
    mode,
    sky,
    surfTry,
    surfScore,
    bestRide,
    rides,
    waveReady,
    waveMsg,
    nextBuoy,
    laps,
    pendingFind,
    eventFind,
    leftFinds,
    metFinds,
    materials,
    crafts,
    workshopOpen,
    openWorkshop() {
      setWorkshopOpen(true);
    },
    closeWorkshop() {
      setWorkshopOpen(false);
    },
    /** 새활용 공방에서 작품 만들기 (재료가 모자라면 아무 일도 없음) */
    makeCraft(id: string) {
      const craft = craftById(id);
      if (!craft) return;
      const left = make(craft, materials);
      if (!left) return;
      setMaterials(left);
      setCrafts((c) => [...c, id]);
      if (id === "necklace") {
        setWearingNecklace(true); // 목걸이는 다 만들면 바로 목에 걸어요
        setWaveMsg(`${craft.emoji} ${craft.name} 완성! 목에 걸었어요`);
      } else {
        setWaveMsg(`${craft.emoji} ${craft.name} 완성! 공방 탁자에 놓았어요`);
      }
      setViewingCraft(id); // 다 만들면 바로 크게 보여 줘요
    },
    viewingCraft,
    wearingNecklace,
    /** 목걸이 걸기 · 빼기 (만든 목걸이가 있을 때만) */
    toggleNecklace() {
      if (!crafts.includes("necklace")) return;
      setWearingNecklace((w) => !w);
    },
    viewCraft(id: string) {
      setViewingCraft(id);
    },
    closeCraftView() {
      setViewingCraft(null);
    },
    /** 모래 위에서 반짝이는 발견물을 눌렀을 때 */
    openFind(id: string) {
      if (eventFind?.id === id) setPendingFind(eventFind);
    },
    bag,
    goodChoices,
    /** 비치코밍: 가져갈지(takeIt) 둘지 고르기 */
    chooseFind(takeIt: boolean) {
      if (!pendingFind) return;
      const { right, message } = judgeFind(pendingFind, takeIt);
      if (right) setGoodChoices((n) => n + 1);
      const id = pendingFind.id;
      // 가져가도 되는 것을 가져가면 주머니에, 그 밖에는(두고 가라고 알려 준 것 포함) 모래 위에 그대로 남겨요
      if (right && takeIt) {
        setBag((b) => (b.includes(id) ? b : [...b, id]));
        if (id === "seaglass") addMaterial("바다유리"); // 새활용 공방 재료
      } else setLeftFinds((l) => (l.includes(id) ? l : [...l, id]));
      setMetFinds((m) => (m.includes(id) ? m : [...m, id]));
      setEventFind(null);
      setFeedback(right && takeIt && id === "seaglass" ? `${message} ♻️ 💎 바다유리 1개를 새활용 재료로 챙겼어요!` : message);
      setPendingFind(null);
    },
    standUp() {
      setSurfTry((n) => n + 1);
    },
    wave(e: WaveEvent) {
      setWaveMsg(waveMessage(e));
      setWaveReady(e.kind === "ready");
      if (e.kind === "ride-end") {
        setSurfScore((s) => s + e.score);
        setBestRide((b) => Math.max(b, Math.round(e.meters)));
        setRides((n) => n + 1);
      }
    },
    buoy(next: number, lapDone: boolean) {
      setNextBuoy(next);
      if (lapDone) setLaps((n) => n + 1);
      setWaveMsg(lapDone ? "⛵ 부표 세 개를 다 돌았어요! 한 바퀴 완주" : `⛵ 부표 통과! 다음은 부표 ${next + 1}`);
    },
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
      setNextFind(null);
      setPendingFind(null);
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
      // 가끔 쓰레기 옆에서 뜻밖의 것을 만나요 (이미 반짝이는 것이 있으면 그것부터)
      if (!eventFind) setNextFind(rollFind([...metFinds, ...leftFinds, ...bag]));
    },
    sortInto(bin: Bin) {
      if (!pending) return;
      const info = trashInfo(pending);
      const answer = info.bin;
      // 떠밀려 온 해양쓰레기면 어디서 왔는지도 함께 알려 줍니다
      const origin = info.drift ? ` 🌊 바다에서 떠밀려 온 쓰레기 — ${info.from}.` : "";
      if (answer === bin) {
        setSortedRight((n) => n + 1);
        // 바르게 나눈 밧줄 · 페트병은 씻어서 새활용 재료로
        const material = materialFromTrash(pending);
        if (material) addMaterial(material);
        const gained = material ? ` ♻️ ${MATERIAL_EMOJI[material]} ${material} 1개를 새활용 재료로 챙겼어요!` : "";
        setFeedback(`딩동! ${pending}은(는) ${answer} 수거함이 맞아요.${gained}${origin}`);
      } else {
        setFeedback(`아쉬워요. ${pending}은(는) ${answer} 수거함에 버려요.${origin}`);
      }
      setPending(null);
      if (nextFind) {
        // 이벤트! 내 곁 모래 위에 반짝이며 나타나요 (3D 장면이 eventFind 를 보고 그려 줌)
        setEventFind(nextFind);
        setNextFind(null);
        setWaveMsg("✨ 모래 위에서 뭔가 반짝여요! 반짝이는 곳을 눌러 보세요");
      }
    },
    spreadAgain() {
      setTrashRound((r) => r + 1);
      setPickedThisRound(0);
      setFeedback(null);
    },
    /** 다른 해변으로 옮겼을 때: 그 해변의 쓰레기를 새로 뿌리고, 앞 해변의 발견물은 치웁니다.
     *  모은 재료와 만든 작품은 그대로 가지고 다녀요. */
    newBeach() {
      setTrashRound((r) => r + 1);
      setPickedThisRound(0);
      setPending(null);
      setFeedback(null);
      setNextFind(null);
      setEventFind(null);
      setPendingFind(null);
      setLeftFinds([]);
    },
    surfaced() {
      setSumbi((n) => n + 1);
      setSumbiFlash(true);
    },
  };
}
