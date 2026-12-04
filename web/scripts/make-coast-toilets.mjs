// 해안 장소 근처(1km 안) 공중화장실만 골라 src/lib/coast-toilets.json 을 만듭니다.
// 왜 스크립트로 남기나: 화장실 위치는 바뀌므로, 나중에 같은 방법으로 다시 만들 수 있게 하려고.
//
// 1) OpenStreetMap 자료 받기 (Overpass API, 제주 범위의 amenity=toilets)
//    curl -s --data-urlencode 'data=[out:json][timeout:60];nwr["amenity"="toilets"](33.18,126.12,33.6,127.0);out center tags;' https://overpass-api.de/api/interpreter -o toilets.json
// 2) 이 스크립트 실행 (web 폴더에서)
//    node scripts/make-coast-toilets.mjs toilets.json
//
// 자료 출처: © OpenStreetMap 기여자, ODbL. 화면에 출처를 표시합니다.
import { readFileSync, writeFileSync } from "node:fs";

const RADIUS_M = 1000;
const raw = JSON.parse(readFileSync(process.argv[2], "utf8"));

// coast-data.ts 에서 id · 위치만 읽어 옵니다(타입스크립트를 실행하지 않으려고 정규식으로).
const src = readFileSync(new URL("../src/lib/coast-data.ts", import.meta.url), "utf8");
const spots = [...src.matchAll(/id: "([a-z]+)".*?lon: ([\d.]+), lat: ([\d.]+)/g)].map((m) => ({
  id: m[1],
  lon: Number(m[2]),
  lat: Number(m[3]),
}));

function meters(a, b) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const toilets = [];
for (const el of raw.elements) {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null) continue;
  let near = null;
  for (const s of spots) {
    const d = meters(s, { lat, lon });
    if (d <= RADIUS_M && (!near || d < near.d)) near = { id: s.id, d };
  }
  if (!near) continue;
  const t = el.tags ?? {};
  toilets.push({
    id: `${el.type[0]}${el.id}`,
    lat: Math.round(lat * 1e6) / 1e6,
    lon: Math.round(lon * 1e6) / 1e6,
    name: t["name:ko"] ?? t.name ?? "공중화장실",
    spot: near.id,
    meters: Math.round(near.d),
    wheelchair: t.wheelchair === "yes",
  });
}
toilets.sort((a, b) => a.spot.localeCompare(b.spot) || a.meters - b.meters);

writeFileSync(
  new URL("../src/lib/coast-toilets.json", import.meta.url),
  JSON.stringify({ source: "© OpenStreetMap 기여자 (ODbL)", radiusMeters: RADIUS_M, fetched: new Date().toISOString().slice(0, 10), toilets }, null, 1) + "\n",
);
console.log(`화장실 ${toilets.length}곳`, Object.fromEntries(spots.map((s) => [s.id, toilets.filter((t) => t.spot === s.id).length])));
