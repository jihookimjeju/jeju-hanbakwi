// 바당마당: 주소의 ?spot=장소&mode=동작&sky=하늘 을 읽어 놀이터에 넘깁니다. (해안 지도 · 바다 이야기에서 넘어올 때)
import { SeaPlayground } from "@/components/sea/SeaPlayground";
import type { Mode } from "@/components/sea/avatar";
import type { Sky } from "@/components/sea/SeaScene";

export const metadata = { title: "바당마당" };

const MODES: Mode[] = ["물멍", "줍깅", "물질", "서핑", "요트", "스노쿨"];
const SKIES: Record<string, Sky> = { day: "낮", sunset: "노을", night: "밤" };

export default async function SeaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const spot = typeof query.spot === "string" ? query.spot : "sagye";
  const modeWord = query.mode === "plogging" ? "줍깅" : query.mode;
  const mode = MODES.find((m) => m === modeWord) ?? "물멍";

  const sky = typeof query.sky === "string" ? (SKIES[query.sky] ?? "낮") : "낮";

  return <SeaPlayground spotId={spot} initialMode={mode} initialSky={sky} />;
}
