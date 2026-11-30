// 바당마당: 주소의 ?spot=장소&mode=동작 을 읽어 놀이터에 넘깁니다. (해안 지도에서 넘어올 때)
import { SeaPlayground } from "@/components/sea/SeaPlayground";
import type { Mode } from "@/components/sea/avatar";

export const metadata = { title: "바당마당" };

const MODES: Mode[] = ["물멍", "줍깅", "물질", "서핑", "요트", "스노쿨"];

export default async function SeaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const spot = typeof query.spot === "string" ? query.spot : "sagye";
  const modeWord = query.mode === "plogging" ? "줍깅" : query.mode;
  const mode = MODES.find((m) => m === modeWord) ?? "물멍";

  return <SeaPlayground spotId={spot} initialMode={mode} />;
}
