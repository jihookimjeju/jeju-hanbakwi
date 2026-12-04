// 바당마당 스노쿨 모드에서 바다마다 다른 '물속 맵'을 그리기 위한 표. (학습용 연출 데이터)
// 그 바다의 알려진 특징(얕은 흰 모래 · 현무암 골짜기 · 용암 너럭바위 · 주상절리 · 민물이 섞이는 곳)을
// 단순하게 옮겼어요. 실제 수심 숫자 · 생물 수 · 스노클링 허가 구역은 적지 않았습니다(바뀌고 확인이 필요해서).
// 생물 id 는 lib/haenyeo.ts 의 CREATURES 와 같습니다.

export type Depth = "얕음" | "보통" | "깊음";
export type Bottom = "흰 모래" | "모래 · 현무암" | "용암 너럭바위" | "검은 자갈" | "검은 모래";
// 맵마다 하나씩 두는 '눈에 띄는 지형'
export type Landmark = "모래 물결" | "현무암 골짜기" | "용암 너럭바위" | "주상절리 기둥" | "민물 물길";

export interface SnorkelMap {
  depth: Depth;
  bottom: Bottom;
  landmark: Landmark;
  water: string; // 물속 배경색
  fog: string; // 먼 곳이 흐려지는 색
  floor: string; // 바닥 색
  rock: string; // 바위 색
  kelp: string; // 해조류 색
  rocks: number; // 흩어진 바위 수
  kelpCount: number; // 해조류 잎 수
  coralCount: number; // 연산호 가지 수
  life: string[]; // 이 바다에서 만나는 생물 id
  note: string; // 한 줄 특징
  sights: string[]; // 볼거리
  cautions: string[]; // 주의할 점
}

const ALL_LIFE = ["jari", "coral", "seaweed", "urchin", "abalone", "conch", "octopus", "turtle", "jellyfish", "okdom", "wrasse", "bluedamsel", "starfish", "seacucumber"];

export const DEFAULT_SNORKEL: SnorkelMap = {
  depth: "보통",
  bottom: "모래 · 현무암",
  landmark: "현무암 골짜기",
  water: "#13809f",
  fog: "#1c94b5",
  floor: "#e8dab2",
  rock: "#2f3138",
  kelp: "#6b7f2a",
  rocks: 14,
  kelpCount: 70,
  coralCount: 26,
  life: ALL_LIFE,
  note: "모래와 현무암, 해조류 숲이 있는 제주 바다속",
  sights: ["바로 앞 바위에 모인 바다 생물"],
  cautions: ["바위 둘레 성게 가시 조심"],
};

export const SNORKEL_MAPS: Record<string, SnorkelMap> = {
  hamdeok: {
    depth: "얕음", bottom: "흰 모래", landmark: "모래 물결",
    water: "#25a7b0", fog: "#46c3c4", floor: "#f1e8d2", rock: "#34363c", kelp: "#7a8a35",
    rocks: 6, kelpCount: 18, coralCount: 0,
    life: ["jari", "wrasse", "starfish", "conch", "seaweed", "jellyfish"],
    note: "허리 높이 옥빛 물 · 흰 모래 물결무늬",
    sights: ["햇빛에 일렁이는 흰 모래 물결무늬", "서우봉 쪽 현무암 둘레에 모인 작은 물고기"],
    cautions: ["여름엔 해파리가 늘어요 — 보이면 물 밖으로", "개장 기간 · 지정 구역 안에서만 물놀이"],
  },
  gimnyeong: {
    depth: "보통", bottom: "모래 · 현무암", landmark: "현무암 골짜기",
    water: "#1b97ad", fog: "#2fb0c0", floor: "#f2ede0", rock: "#24252a", kelp: "#5f7526",
    rocks: 18, kelpCount: 30, coralCount: 4,
    life: ["jari", "wrasse", "bluedamsel", "urchin", "conch", "octopus", "seaweed", "starfish"],
    note: "흰 모래 사이로 현무암 골짜기 · 물고기가 많은 바다",
    sights: ["현무암 골짜기를 떼 지어 다니는 자리돔", "바위 틈에 숨은 문어 · 성게"],
    cautions: ["바위 가장자리는 갑자기 깊어져요", "파도 있는 날은 들어가지 않기"],
  },
  woljeong: {
    depth: "얕음", bottom: "모래 · 현무암", landmark: "모래 물결",
    water: "#2aaec0", fog: "#4cc6cf", floor: "#efe3c6", rock: "#303238", kelp: "#738532",
    rocks: 9, kelpCount: 14, coralCount: 0,
    life: ["jari", "wrasse", "conch", "urchin", "starfish", "seaweed"],
    note: "투명한 얕은 물 · 모래와 낮은 현무암",
    sights: ["물 위 카약 그림자가 비치는 투명한 바닥", "낮은 현무암 둘레의 용치놀래기"],
    cautions: ["투명카약 · SUP 가 다니는 구역은 피하기", "구명조끼 입기"],
  },
  gwangchigi: {
    depth: "얕음", bottom: "용암 너럭바위", landmark: "용암 너럭바위",
    water: "#23867f", fog: "#3a9d92", floor: "#857e6b", rock: "#2a2c29", kelp: "#3f8f3a",
    rocks: 5, kelpCount: 45, coralCount: 0,
    life: ["seaweed", "urchin", "conch", "starfish", "octopus"],
    note: "초록 해조류가 덮인 넓은 용암 바위",
    sights: ["물이 빠지면 드러나는 초록 이끼 바위의 물속 모습", "바위 웅덩이의 불가사리 · 소라"],
    cautions: ["물때에 따라 물이 빨리 들어와요 — 바다누리로 확인", "젖은 바위는 미끄러워요"],
  },
  pyoseon: {
    depth: "얕음", bottom: "흰 모래", landmark: "모래 물결",
    water: "#34b3c4", fog: "#5ccad3", floor: "#f6efdc", rock: "#3a3b40", kelp: "#7d8c3a",
    rocks: 2, kelpCount: 4, coralCount: 0,
    life: ["starfish", "seacucumber", "conch", "jellyfish"],
    note: "넓고 아주 얕은 모래 바다 · 밀물 썰물 차이가 커요",
    sights: ["끝없이 이어지는 둥근 모래 바닥", "모래 위를 천천히 기는 해삼 · 불가사리"],
    cautions: ["밀물 때 물이 빨리 차올라요", "멀리 걸어 나가지 않기"],
  },
  soesokkak: {
    depth: "보통", bottom: "검은 자갈", landmark: "민물 물길",
    water: "#1d6a62", fog: "#2b7c70", floor: "#3d3e3f", rock: "#232524", kelp: "#4d6b2a",
    rocks: 12, kelpCount: 8, coralCount: 0,
    life: ["jari", "seaweed", "starfish"],
    note: "민물과 바닷물이 섞여 차고 초록빛인 물",
    sights: ["둥글게 닳은 검은 자갈 바닥", "민물이 흘러드는 물길(물빛이 층져 보여요)"],
    cautions: ["물이 깊고 차가워요 — 직접 들어가지 말고 정해진 체험으로만", "비 온 뒤 · 만조 때는 체험이 멈출 수 있어요"],
  },
  jungmun: {
    depth: "깊음", bottom: "모래 · 현무암", landmark: "주상절리 기둥",
    water: "#12709c", fog: "#1d86ad", floor: "#e0d2b4", rock: "#2a2b31", kelp: "#5d7428",
    rocks: 12, kelpCount: 14, coralCount: 18,
    life: ["jari", "bluedamsel", "coral", "turtle", "wrasse", "octopus", "seaweed"],
    note: "짙은 파란 물 · 육각 돌기둥 아래 연산호",
    sights: ["물속까지 이어진 육각 돌기둥(연출이에요)", "서귀포 바다의 연산호와 파랑돔"],
    cautions: ["너울이 큰 바다예요 — 서핑 구역에 들어가지 않기", "연산호는 만지거나 오리발로 차지 않기"],
  },
  sagye: {
    depth: "보통", bottom: "용암 너럭바위", landmark: "용암 너럭바위",
    water: "#1a87a2", fog: "#2ea0b4", floor: "#b5a585", rock: "#2c2d31", kelp: "#5a6f22",
    rocks: 10, kelpCount: 60, coralCount: 6,
    life: ["seaweed", "urchin", "abalone", "conch", "octopus", "jari", "bluedamsel"],
    note: "넓은 용암 바위와 감태 숲 · 해녀의 바다",
    sights: ["감태 숲 사이로 헤엄치는 자리돔", "바위에 붙은 전복 · 성게 · 소라"],
    cautions: ["마을어장이에요 — 전복 · 소라 따지 않기", "용머리해안은 물때 · 파도로 통제될 수 있어요"],
  },
  sindo: {
    depth: "깊음", bottom: "용암 너럭바위", landmark: "현무암 골짜기",
    water: "#14678f", fog: "#1e7ca1", floor: "#3b3b41", rock: "#1f2024", kelp: "#4f6620",
    rocks: 20, kelpCount: 30, coralCount: 0,
    life: ["jari", "wrasse", "urchin", "octopus", "seaweed", "turtle"],
    note: "검은 갯바위가 물속까지 · 깊고 짙은 바다",
    sights: ["검은 바위 골짜기의 성게 · 문어", "가끔 지나가는 바다거북"],
    cautions: ["포구 · 갯바위 바다는 물이 깊고 배가 다녀요 — 실제로는 들어가지 않기", "남방큰돌고래를 봐도 쫓아가지 않기"],
  },
  hyeopjae: {
    depth: "얕음", bottom: "흰 모래", landmark: "모래 물결",
    water: "#1fb2a6", fog: "#3fc6b6", floor: "#fbf6ea", rock: "#33353a", kelp: "#7b8c36",
    rocks: 5, kelpCount: 8, coralCount: 0,
    life: ["jari", "wrasse", "starfish", "conch", "jellyfish"],
    note: "조개껍데기 가루 흰 모래 · 에메랄드 물빛",
    sights: ["눈부신 흰 모래 바닥과 물결무늬", "비양도 쪽 현무암 둘레의 물고기"],
    cautions: ["바람 센 날은 물살이 세져요", "개장 기간 · 지정 구역 안에서만 물놀이"],
  },
  geumneung: {
    depth: "얕음", bottom: "모래 · 현무암", landmark: "현무암 골짜기",
    water: "#22b4a4", fog: "#43c8b4", floor: "#faf2e0", rock: "#2e3035", kelp: "#6e8430",
    rocks: 10, kelpCount: 12, coralCount: 0,
    life: ["jari", "wrasse", "starfish", "conch", "seacucumber"],
    note: "잔잔한 얕은 물 · 가장자리 낮은 현무암",
    sights: ["잔잔한 물 아래 흰 모래와 낮은 바위", "바위 틈의 해삼 · 불가사리"],
    cautions: ["바위 위는 미끄러워요 — 아쿠아슈즈", "아이와 함께라면 가까이에서 지켜보기"],
  },
  gwakji: {
    depth: "보통", bottom: "모래 · 현무암", landmark: "민물 물길",
    water: "#1a96ac", fog: "#30aebe", floor: "#eee2c9", rock: "#2f3136", kelp: "#687d2c",
    rocks: 10, kelpCount: 20, coralCount: 0,
    life: ["jari", "wrasse", "conch", "urchin", "seaweed", "starfish"],
    note: "모래 바다에 용천수(민물)가 솟는 곳",
    sights: ["바닷가에서 솟아 흘러드는 차가운 용천수 물길", "현무암 둘레의 자리돔 · 용치놀래기"],
    cautions: ["용천수가 섞이는 곳은 물이 차가워요", "개장 기간 · 지정 구역 안에서만 물놀이"],
  },
  iho: {
    depth: "보통", bottom: "검은 모래", landmark: "모래 물결",
    water: "#1b8aab", fog: "#2fa2bd", floor: "#7a7264", rock: "#2d2e33", kelp: "#5f7226",
    rocks: 6, kelpCount: 10, coralCount: 0,
    life: ["jari", "starfish", "seacucumber", "conch", "jellyfish"],
    note: "회색빛 모래 바닥 · 도시 가까운 바다",
    sights: ["회색 모래 위의 해삼 · 불가사리", "모래 물결 사이로 다니는 작은 물고기"],
    cautions: ["방파제 · 말 등대 쪽은 배가 다니는 길이에요", "개장 기간 · 지정 구역 안에서만 물놀이"],
  },
  dodu: {
    depth: "보통", bottom: "용암 너럭바위", landmark: "현무암 골짜기",
    water: "#18789e", fog: "#258eb0", floor: "#4b4b51", rock: "#232428", kelp: "#556b22",
    rocks: 16, kelpCount: 24, coralCount: 0,
    life: ["jari", "wrasse", "urchin", "octopus", "seaweed", "starfish"],
    note: "포구 앞 검은 바위 바다",
    sights: ["검은 바위 틈의 문어", "바위를 덮은 해조류와 성게"],
    cautions: ["포구는 배가 드나드는 일터예요 — 실제로는 들어가지 않기", "테트라포드(삼발이) 위로 올라가지 않기"],
  },
  samyang: {
    depth: "얕음", bottom: "검은 모래", landmark: "모래 물결",
    water: "#1a84a6", fog: "#2b9cb8", floor: "#35312f", rock: "#2a2a2e", kelp: "#5d7026",
    rocks: 5, kelpCount: 8, coralCount: 0,
    life: ["starfish", "conch", "seacucumber", "jari", "jellyfish"],
    note: "현무암이 부서져 생긴 검은 모래 바닥",
    sights: ["반짝이는 검은 모래 물결무늬", "검은 모래 위에서 더 잘 보이는 불가사리"],
    cautions: ["검은 모래는 햇볕에 뜨거워져요 — 신발 신기", "개장 기간 · 지정 구역 안에서만 물놀이"],
  },
  seopjikoji: {
    depth: "깊음", bottom: "용암 너럭바위", landmark: "현무암 골짜기",
    water: "#15719b", fog: "#2087ad", floor: "#5c554b", rock: "#222327", kelp: "#52691f",
    rocks: 20, kelpCount: 40, coralCount: 2,
    life: ["seaweed", "urchin", "abalone", "conch", "octopus", "jari", "turtle"],
    note: "바다로 뻗은 곶 아래 깊은 현무암 바다",
    sights: ["깊게 갈라진 현무암 골짜기", "감태 숲과 바위에 붙은 전복 · 성게"],
    cautions: ["곶 끝은 물살 · 바람이 세요 — 보기만", "해녀 작업 구역에 들어가지 않기"],
  },
};

export function snorkelMapFor(spotId: string): SnorkelMap {
  return SNORKEL_MAPS[spotId] ?? DEFAULT_SNORKEL;
}

/** 수심에 따라 바닥 높이(3D). 얕을수록 바닥이 수면(0)에 가깝습니다 */
export function floorYFor(depth: Depth): number {
  return depth === "얕음" ? -6.5 : depth === "깊음" ? -12 : -9;
}

/** 얕고 맑을수록 멀리까지 보이게(안개 시작 · 끝) */
export function fogRangeFor(depth: Depth): [number, number] {
  return depth === "얕음" ? [16, 80] : depth === "깊음" ? [9, 55] : [12, 70];
}
