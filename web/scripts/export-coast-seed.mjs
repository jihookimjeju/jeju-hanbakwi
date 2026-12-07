// 웹의 샘플 해안 장소 20곳(src/lib/sample-beaches.ts 등)을 DB 에 넣는 SQL 로 바꿉니다.
// 왜 스크립트로? 웹 샘플과 DB 데이터가 똑같이 유지되도록, 손으로 옮겨 적지 않고 같은 원본에서 만들기 위해서입니다.
//
// 실행 (web 폴더에서):  node scripts/export-coast-seed.mjs
// 결과:               ../supabase/migrations/008_coast_more_spots.sql (칸 추가 + 전체 장소)
//                     ../supabase/seed_coast.sql  (같은 장소 넣기만. 여러 번 실행해도 같은 id 는 덮어씀)
//
// 타입스크립트 파일을 그대로 읽으려고, 설치돼 있는 typescript 로 잠깐 자바스크립트로 바꿔 불러옵니다.
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const LIB = new URL("../src/lib/", import.meta.url);
const FILES = ["coast-data", "coast-photos", "sample-beaches"];

// 1) 세 파일을 임시 폴더에 .mjs 로 옮겨 적기 (import "./x" → "./x.mjs")
const dir = mkdtempSync(join(tmpdir(), "coast-seed-"));
for (const name of FILES) {
  const src = readFileSync(new URL(`${name}.ts`, LIB), "utf8");
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  writeFileSync(join(dir, `${name}.mjs`), js.replace(/from "\.\/([\w-]+)"/g, 'from "./$1.mjs"'));
}
const { COAST_SPOTS } = await import(pathToFileURL(join(dir, "coast-data.mjs")).href);
const { photoFor } = await import(pathToFileURL(join(dir, "coast-photos.mjs")).href);
const { SAMPLE_BEACHES } = await import(pathToFileURL(join(dir, "sample-beaches.mjs")).href);
rmSync(dir, { recursive: true, force: true });

// 2) SQL 값으로 바꾸기 (작은따옴표는 두 번 써서 안전하게)
const q = (v) => (v === null || v === undefined ? "null" : typeof v === "number" ? String(v) : typeof v === "boolean" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);

const rows = SAMPLE_BEACHES.map((b) => {
  const s = COAST_SPOTS.find((x) => x.id === b.spotId);
  const p = photoFor(b.spotId);
  return [
    b.spotId, b.num, s.name, s.kind, s.area, b.sidoNm, b.gugunNm, b.beachKnd, b.beachWid, b.beachLen,
    b.lat, b.lon, s.oneLine, s.plogging, s.viewOnly ?? null, s.story ?? null, s.dolphin ?? null, s.designated ?? false, b.linkAddr, b.linkNm,
    // 그 장소 사진이 없으면 사진 칸을 비움 (예시 사진은 넣지 않음)
    p?.file ?? null, p ? `${p.author} · ${p.license}` : null, p?.source ?? null, false, "sample",
  ];
});

const COLS = "id, num, name, kind, area, sido_nm, gugun_nm, beach_knd, beach_wid, beach_len, lat, lng, one_liner, plogging, view_only, story, dolphin, designated, link_addr, link_nm, image_url, image_credit, image_source_url, image_is_example, source";
const upsert = `insert into public.coast_spots
  (${COLS})
values
${rows.map((r) => `  (${r.map(q).join(", ")})`).join(",\n")}
on conflict (id) do update set
${COLS.split(", ").filter((c) => c !== "id").map((c) => `  ${c} = excluded.${c}`).join(",\n")},
  updated_at = now();
`;

const NOTE = `-- web/scripts/export-coast-seed.mjs 가 웹의 데이터(src/lib/coast-data.ts)에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 실행하세요.
-- 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.
-- 출처: 지정 해수욕장 — 해양수산부_해수욕장정보 서비스(공공데이터포털 15058519) · 제주특별자치도 개장 발표
--       위치(위도 · 경도) — © OpenStreetMap 기여자 (ODbL, https://www.openstreetmap.org/copyright)`;

// 'designated'(지정 해수욕장) 칸은 008 에서 처음 생깁니다
const ADD_COLUMN = `alter table public.coast_spots add column if not exists designated boolean not null default false;`;

const migration = `-- 008_coast_more_spots.sql — 해안 장소 ${rows.length}곳: 지정 해수욕장 12곳 전부 · 알려진 해변 · 주요 포구
-- Supabase 대시보드 > SQL Editor 에서 003 · 004 다음에 실행합니다.
${NOTE}

${ADD_COLUMN}

${upsert}`;
const seed = `-- seed_coast.sql — 제주바당풍덩 해안 장소 ${rows.length}곳
-- 003 · 004 · 008 다음에 실행합니다. (008 에 같은 내용이 들어 있어 008 을 실행했다면 다시 할 필요 없어요)
${NOTE}

${upsert}`;

writeFileSync(new URL("../../supabase/migrations/008_coast_more_spots.sql", import.meta.url), migration);
writeFileSync(new URL("../../supabase/seed_coast.sql", import.meta.url), seed);
console.log(`008_coast_more_spots.sql · seed_coast.sql 에 ${rows.length}곳을 적었습니다.`);
