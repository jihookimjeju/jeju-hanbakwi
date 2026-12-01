// 웹의 샘플 해안 장소 20곳(src/lib/sample-beaches.ts 등)을 DB 에 넣는 SQL 로 바꿉니다.
// 왜 스크립트로? 웹 샘플과 DB 데이터가 똑같이 유지되도록, 손으로 옮겨 적지 않고 같은 원본에서 만들기 위해서입니다.
//
// 실행 (web 폴더에서):  node scripts/export-coast-seed.mjs
// 결과:               ../supabase/seed_coast.sql  (여러 번 실행해도 같은 id 는 덮어씀)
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
    b.lat, b.lon, s.oneLine, s.plogging, s.viewOnly ?? null, s.story ?? null, s.dolphin ?? null, b.linkAddr, b.linkNm,
    p.file, `${p.author} · ${p.license}`, p.source, p.example, "sample",
  ];
});

const COLS = "id, num, name, kind, area, sido_nm, gugun_nm, beach_knd, beach_wid, beach_len, lat, lng, one_liner, plogging, view_only, story, dolphin, link_addr, link_nm, image_url, image_credit, image_source_url, image_is_example, source";
const sql = `-- seed_coast.sql — 제주바당풍덩 해안 장소 ${rows.length}곳 (샘플)
-- web/scripts/export-coast-seed.mjs 가 웹의 샘플 데이터에서 만든 파일입니다. 손으로 고치지 말고 스크립트를 다시 실행하세요.
-- 003_coast.sql · 004_coast_dolphin.sql 다음에 실행합니다. 같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다.

insert into public.coast_spots
  (${COLS})
values
${rows.map((r) => `  (${r.map(q).join(", ")})`).join(",\n")}
on conflict (id) do update set
${COLS.split(", ").filter((c) => c !== "id").map((c) => `  ${c} = excluded.${c}`).join(",\n")},
  updated_at = now();
`;

writeFileSync(new URL("../../supabase/seed_coast.sql", import.meta.url), sql);
console.log(`supabase/seed_coast.sql 에 ${rows.length}곳을 적었습니다.`);
