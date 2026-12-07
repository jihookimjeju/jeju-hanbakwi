// 제주관광공사 '마을해양레저스포츠'(2022-09-30 기준) CSV 를 src/lib/village-leisure.json 으로 바꿉니다.
// 왜 스크립트로 남기나: 새 기준일의 자료가 나오면 같은 방법으로 다시 만들 수 있게 하려고.
//
// 사용 (web 폴더에서)
//   node scripts/make-village-leisure.mjs "<CSV 경로>"
//
// 하는 일: 글자 앞뒤 공백 정리 · '+' 로 이어 쓴 칸을 목록으로 · 레저 유형을 큰 갈래(kinds)로 묶기
//          · 주소 앞의 '제주특별자치도 ' 줄이기. 요금 · 운영시간은 원래 자료에 없고, 만들어 넣지도 않습니다.
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2];
if (!file) throw new Error("CSV 경로를 알려 주세요.");

/** 따옴표 안의 쉼표 · 줄바꿈을 지키는 작은 CSV 읽기 (자료에 따옴표가 거의 없지만 안전하게) */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// 레저 유형 글을 보고 큰 갈래로 묶습니다. 한 곳이 여러 갈래일 수 있어요.
const KIND_RULES = [
  ["서핑·보드", /서핑|패들/],
  ["다이빙·스노클링", /다이빙|스쿠버|스킨|스노클|스노쿨|씨워킹|해녀/],
  ["카약", /카약/],
  ["낚시·요트", /낚시|요트|테우|돌고래/],
  ["보트·제트", /제트|(?<!패들)보트|스피드|바나나|수상스키|팡팡/],
];

const clean = (v) => (v ?? "").replace(/\s+/g, " ").trim();
const list = (v) => clean(v).split("+").map((s) => s.trim()).filter(Boolean);
const addr = (v) => clean(v).replace(/^제주특별자치도 /, "");

const text = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
const [head, ...body] = parseCsv(text);
const col = Object.fromEntries(head.map((h, i) => [clean(h), i]));
const get = (r, name) => clean(r[col[name]]);

const places = body.map((r, i) => {
  const types = list(r[col["해양레저스포츠유형"]]);
  const kinds = KIND_RULES.filter(([, re]) => re.test(types.join("+"))).map(([k]) => k);
  const parking = Number(get(r, "주차가능수"));
  return {
    id: `v${String(i + 1).padStart(3, "0")}`,
    name: get(r, "사업장명"),
    village: get(r, "마을명"),
    city: get(r, "시군구명"),
    dong: get(r, "읍면동명"),
    ri: get(r, "행정리명"),
    types,
    kinds: kinds.length ? kinds : ["기타"],
    tel: get(r, "소재지전화번호"),
    road: addr(r[col["소재지도로명주소"]]),
    jibun: addr(r[col["소재지지번주소"]]),
    lat: Number(get(r, "위도")),
    lon: Number(get(r, "경도")),
    env: list(r[col["주변환경유형"]]),
    safety: list(r[col["안전시설현황"]]),
    amenity: list(r[col["편익시설현황"]]),
    parking: Number.isFinite(parking) && parking > 0 ? parking : null,
  };
});

const baseDates = [...new Set(body.map((r) => get(r, "데이터기준일자")))];
if (baseDates.length !== 1) throw new Error(`기준일이 하나가 아니에요: ${baseDates}`);

const out = {
  source: "제주관광공사 마을해양레저스포츠",
  baseDate: baseDates[0],
  places,
};
writeFileSync(new URL("../src/lib/village-leisure.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log(`${places.length}곳 → src/lib/village-leisure.json (기준일 ${out.baseDate})`);
