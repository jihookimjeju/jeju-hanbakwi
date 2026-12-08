// 바당마당 3D 에서 해변마다 다르게 보이게 하는 '모습' 데이터: 물빛 · 모래색 · 풍경 요소.
// 실제 모습을 세밀하게 옮긴 것이 아니라, 그 해변 하면 떠오르는 특징을 단순하게 골랐어요. (학습용)

export type Feature =
  | "서우봉" // 함덕 오른쪽 바닷가 오름
  | "비양도" // 협재 · 금능 앞바다의 작은 섬
  | "현무암 해안" // 검은 바위가 물가에 많이 깔린 곳
  | "이끼 바위" // 광치기: 물이 빠지면 드러나는 초록 이끼 바위
  | "성산일출봉" // 멀리 보이는 분화구 모양 오름
  | "산방산 · 형제섬" // 사계: 종 모양 산과 바다 위 두 바위섬
  | "말 등대" // 이호테우: 빨간 · 하얀 말 모양 등대
  | "테우" // 통나무 뗏목
  | "카페 거리" // 월정리: 바닷가의 알록달록한 낮은 건물
  | "파라솔" // 넓은 백사장의 파라솔
  | "주상절리" // 중문: 육각 돌기둥 절벽
  | "계곡" // 쇠소깍: 양옆 절벽 사이 물길과 숲
  | "방파제 · 빨간 등대" // 포구
  | "고깃배"
  | "무지개 해안도로" // 도두: 알록달록 해안 방호벽
  | "도두봉" // 도두 뒤 작은 오름
  | "곶 · 하얀 등대" // 섭지코지: 바다로 뻗은 언덕 위 등대
  | "용천수 노천탕" // 곽지: 돌담 두른 용천수
  | "용천수 물칸" // 삼양 · 조천: 칸을 나눈 옛 용천수 물통
  | "산방산" // 화순금모래: 해변 뒤로 솟은 큰 산
  | "몽돌 해안" // 알작지: 둥근 자갈이 깔린 물가
  | "해변 숲" // 하모: 모래밭 뒤 초록 나무
  | "물놀이 터" // 논짓물: 바닷가 돌계단 물놀이 터
  | "방파제" // 등대 없이 길게 뻗은 둑 (종달 · 김녕항 · 애월항 · 보목)
  | "여객선" // 성산포항 · 모슬포항의 큰 배
  | "새연교" // 서귀포항: 새섬으로 이어지는 흰 돛 모양 다리
  | "박수기정 절벽" // 대평포구 옆 높은 절벽
  | "연북정" // 조천포구 옆 정자
  | "차귀도" // 자구내포구 앞바다의 바위섬
  | "지미봉" // 종달항 가까운 오름
  | "범섬" // 법환포구 앞바다의 섬
  | "섶섬" // 보목포구 앞바다의 작은 섬
  | "한라산"; // 위미항 멀리 보이는 큰 산

/** 새로 더한 해안 장소(처음 16곳 이후)의 모습. 장소마다 사진을 눈으로 보고 눈에 띄는 것만 골랐어요. */
export interface BeachLook {
  deep: string; // 먼바다 색
  shallow: string; // 물가 얕은 물 색
  sand: string; // 모래 · 바닥 색
  features: Feature[];
  note: string; // 화면에 보여 줄 한 줄 특징
  variant?: number; // 같은 풍경 부품을 좌우 · 방파제 길이 · 배 수와 색으로 다르게 배치하는 구도 번호
  generic?: boolean; // 그 장소의 사진 · 자료가 없어 장소 종류에 맞춰 둔 기본 풍경인가
}

const DEFAULT_LOOK: BeachLook = {
  deep: "#1a8fb0",
  shallow: "#86dcd6",
  sand: "#efe3c8",
  features: [],
  note: "제주 바닷가",
};

// 장소 사진 · 자료가 없어 따로 꾸미지 못한 곳은 지어내지 않고 장소 종류에 맞는 기본 풍경을 쓰고, 그렇다고 알려 줍니다(generic).
const DEFAULT_PORT_LOOK: BeachLook = {
  deep: "#1b7ea6",
  shallow: "#5ab4c8",
  sand: "#5a5a5e",
  features: ["방파제", "고깃배"],
  note: "이 포구는 사진 자료가 없어 포구 기본 모습(방파제 · 고깃배)으로 보여 줘요",
  generic: true,
};

export const BEACH_LOOKS: Record<string, BeachLook> = {
  hamdeok: { deep: "#1b9aaa", shallow: "#7fe3cf", sand: "#f3ead6", features: ["서우봉", "현무암 해안"], note: "옥빛 얕은 물 · 오른쪽 서우봉" },
  gimnyeong: { deep: "#1a8fb0", shallow: "#9be8e2", sand: "#f7f3e6", features: ["현무암 해안"], note: "흰 모래와 검은 현무암이 맞닿은 물가" },
  woljeong: { deep: "#1c9fc0", shallow: "#a8eee6", sand: "#f1e6cc", features: ["카페 거리"], note: "투명한 물빛 · 바닷가 카페 거리" },
  gwangchigi: { deep: "#1a7f9c", shallow: "#5fb9a8", sand: "#a89c80", features: ["이끼 바위", "성산일출봉"], note: "초록 이끼 바위 · 멀리 성산일출봉" },
  pyoseon: { deep: "#2a9fbd", shallow: "#bdf1ea", sand: "#f6efdc", features: ["파라솔"], note: "둥글고 넓은 백사장 · 아주 얕은 물" },
  soesokkak: { deep: "#1f6f6a", shallow: "#3f9a86", sand: "#4a4a4c", features: ["계곡", "테우"], note: "민물과 바다가 만나는 검은 자갈 · 계곡" },
  jungmun: { deep: "#1677a8", shallow: "#6cc9d6", sand: "#e9dcc0", features: ["주상절리", "파라솔"], note: "짙은 파란 바다 · 주상절리 절벽" },
  sagye: { deep: "#1a86a6", shallow: "#6fd0cc", sand: "#c9b89a", features: ["산방산 · 형제섬", "현무암 해안"], note: "산방산과 바다 위 형제섬" },
  sindo: { deep: "#1a6e9a", shallow: "#5fb7c4", sand: "#3b3b40", features: ["방파제 · 빨간 등대", "고깃배", "현무암 해안"], note: "검은 바위 해안 · 작은 포구" },
  hyeopjae: { deep: "#13a6a6", shallow: "#8ff2d8", sand: "#fbf6ea", features: ["비양도"], note: "에메랄드빛 물 · 앞바다 비양도" },
  gwakji: { deep: "#1997b0", shallow: "#9be6dc", sand: "#f2e8d2", features: ["용천수 노천탕"], note: "해변의 돌담 용천수 노천탕" },
  iho: { deep: "#1c8db0", shallow: "#8adbd8", sand: "#8a8070", features: ["말 등대", "테우"], note: "빨간 · 하얀 말 등대 · 회색빛 모래" },
  dodu: { deep: "#1b7ea6", shallow: "#5ab4c8", sand: "#5a5a5e", features: ["방파제 · 빨간 등대", "고깃배", "무지개 해안도로", "도두봉"], note: "포구 · 무지개 해안도로 · 도두봉" },
  samyang: { deep: "#1a86aa", shallow: "#6cc8cc", sand: "#3a3634", features: ["현무암 해안", "용천수 물칸"], note: "검은 모래 해변 · 돌담 용천수 물칸" },
  seopjikoji: { deep: "#1a7fa8", shallow: "#62c2c8", sand: "#6b6256", features: ["곶 · 하얀 등대", "현무암 해안", "성산일출봉"], note: "바다로 뻗은 언덕과 하얀 등대" },
  geumneung: { deep: "#18a8a2", shallow: "#9af2dc", sand: "#fbf5e6", features: ["비양도", "파라솔"], note: "얕고 잔잔한 물빛 · 앞바다 비양도" },
  // ↓ 2026-12-08 더한 해변 9곳 — 각 장소 사진(public/coast)을 보고 정함. 사진에 안 보이는 것은 넣지 않았어요.
  sinyang: { deep: "#3f8aa8", shallow: "#8fb7c4", sand: "#cdb892", features: ["현무암 해안"], note: "잿빛 도는 얕은 물과 갈색 모래, 해안 풀숲" },
  hwasun: { deep: "#1a86a6", shallow: "#6fc3cf", sand: "#c8a06a", features: ["산방산"], note: "황금빛 모래 뒤로 솟은 산방산" },
  sehwa: { deep: "#1a9ac0", shallow: "#7fe6d8", sand: "#f1e8d4", features: ["현무암 해안"], note: "옥빛 물과 검은 현무암" },
  hado: { deep: "#1c8fa8", shallow: "#7fd6c6", sand: "#e6d8b8", features: ["현무암 해안"], note: "잔잔하고 얕은 옥빛 물" },
  "udo-seobin": { deep: "#2a9fb8", shallow: "#8fe3dc", sand: "#ddd0b4", features: [], note: "연한 모래 위로 부서지는 옥빛 파도" },
  naedo: { deep: "#3d7f9a", shallow: "#7fb2c2", sand: "#6b6a68", features: ["몽돌 해안", "현무암 해안"], note: "둥근 몽돌이 깔린 회색 물가" },
  nonjimul: { deep: "#26708f", shallow: "#5ea9b8", sand: "#8a8d8e", features: ["물놀이 터"], note: "바닷가 돌계단으로 내려가는 물놀이 터" },
  hwangwoochi: { deep: "#1e7aa8", shallow: "#5fb5c6", sand: "#4a4a4e", features: ["현무암 해안"], note: "검고 납작한 바위가 깔린 물가" },
  hamo: { deep: "#3a8fa8", shallow: "#8cc9c4", sand: "#d9b06f", features: ["해변 숲"], note: "누런 모래밭 뒤로 초록 나무가 이어진 해변" },
  // ↓ 2026-12-08 더한 포구 15곳 — 각 포구 사진을 보고 정함. 사진에 안 보이는 것은 넣지 않았어요.
  seongsanpo: { deep: "#2a87a8", shallow: "#6fb0c8", sand: "#8a8a8a", variant: 0, features: ["고깃배", "여객선", "성산일출봉"], note: "고깃배가 빽빽이 선 항구 · 큰 배" },
  jongdal: { deep: "#1a96b0", shallow: "#7fdcc8", sand: "#6a6a66", variant: 1, features: ["방파제", "고깃배", "지미봉"], note: "맑은 물 · 방파제 사이 작은 항구" },
  "gimnyeong-port": { deep: "#2a86b8", shallow: "#78b5d8", sand: "#5c5a58", variant: 2, features: ["방파제"], note: "잔잔한 물에 하늘이 비치는 마을 포구" },
  jocheon: { deep: "#3a8ab0", shallow: "#8abcd0", sand: "#6e6a52", variant: 3, features: ["연북정", "용천수 물칸"], note: "돌담과 풀밭 옆 정자 · 옛 포구 · 돌담 용천수 물칸" },
  hwabuk: { deep: "#2a82b0", shallow: "#7ab4d4", sand: "#8e8a84", variant: 4, features: ["방파제 · 빨간 등대"], note: "넓은 방파제 끝의 빨간 등대" },
  "aewol-port": { deep: "#1d5fa0", shallow: "#4f8fc4", sand: "#5a5a5e", variant: 5, features: ["방파제", "고깃배"], note: "짙푸른 물 · 작은 배가 선 항구" },
  "hallim-port": { deep: "#3a7aa0", shallow: "#8aa8c0", sand: "#5a5a5e", variant: 6, features: ["방파제 · 빨간 등대", "비양도"], note: "해 질 녘 방파제 끝의 빨간 등대" },
  "chagwido-port": { deep: "#2c6e8f", shallow: "#8fb0b8", sand: "#4a4642", variant: 7, features: ["차귀도"], note: "앞바다에 바위섬이 늘어선 노을 포구" },
  moseulpo: { deep: "#3a7fa6", shallow: "#8cb8d4", sand: "#7a7a7c", variant: 8, features: ["여객선", "방파제"], note: "큰 배가 대는 부두" },
  "hwasun-port": { deep: "#1a78b0", shallow: "#6fb4dc", sand: "#8a8a86", variant: 9, features: ["방파제 · 빨간 등대", "산방산"], note: "테트라포드 위 빨간 등대" },
  daepyeong: { deep: "#3a6a90", shallow: "#8a9ab0", sand: "#4e4a4c", variant: 10, features: ["박수기정 절벽"], note: "바다 곁에 병풍처럼 선 높은 절벽" },
  beophwan: { deep: "#2a8ab8", shallow: "#7ac0e0", sand: "#9a9690", variant: 11, features: ["고깃배", "범섬"], note: "알록달록한 고깃배가 줄지어 선 포구" },
  "seogwipo-port": { deep: "#2a7a98", shallow: "#7aa8b8", sand: "#5a5a52", variant: 12, features: ["새연교", "고깃배"], note: "숲 사이 항구 · 멀리 흰 돛 모양 다리" },
  bomok: { deep: "#1a6fa8", shallow: "#5fa6d0", sand: "#706c66", variant: 13, features: ["고깃배", "방파제", "섶섬"], note: "좁은 물길에 고깃배가 모인 포구" },
  wimi: { deep: "#2a8cc0", shallow: "#78bce0", sand: "#8a8680", variant: 14, features: ["고깃배", "한라산"], note: "부두를 따라 고깃배가 줄지은 어항" },
};

// 3D 풍경을 누르면 보여 줄 설명. 운항 시간 · 요금 · 개방 여부처럼 바뀌는 것은 적지 않았어요.
export interface FeatureInfo {
  name: string;
  jeju?: string; // 바다 생물 이름표와 모양을 맞추려고 둔 칸 (풍경에는 비워 둠)
  emoji: string;
  what: string;
  tip: string;
}

export const FEATURE_INFO: Record<Feature, FeatureInfo> = {
  서우봉: { name: "서우봉", emoji: "⛰️", what: "함덕해수욕장 동쪽 바닷가에 솟은 오름이에요. 둘레를 따라 걷는 길이 있고, 위에서 함덕의 옥빛 바다가 내려다보여요.", tip: "해변에서 이어지는 산책길로 올라가 바다를 내려다봐요." },
  도두봉: { name: "도두봉", emoji: "⛰️", what: "도두동 바닷가의 작은 오름이에요. 꼭대기에서 바다와 제주공항을 뜨고 내리는 비행기가 함께 보여요.", tip: "오르는 길이 짧아 가볍게 올라 볼 만해요." },
  비양도: { name: "비양도", emoji: "🏝️", what: "협재 · 금능 앞바다에 떠 있는 작은 섬이에요. 고려 시대에 화산 활동이 있었다는 기록이 남아 있는 섬으로 알려져 있어요.", tip: "한림항에서 배로 들어가요. 배 시간과 요금은 공식 안내로 확인해요." },
  "현무암 해안": { name: "현무암 해안", emoji: "🪨", what: "화산에서 흘러나온 용암이 식어 굳은 검은 돌이에요. 굳을 때 빠져나간 가스 때문에 구멍이 숭숭 나 있어요.", tip: "젖은 바위는 미끄럽고 날카로워요. 아쿠아슈즈를 신고 천천히 걸어요." },
  "이끼 바위": { name: "광치기 이끼 바위", emoji: "🟢", what: "물이 빠지면 드러나는 용암 바위에 초록 해조류가 덮여 초록 들판처럼 보여요. 광치기해변의 대표 풍경이에요.", tip: "물때(밀물 · 썰물)에 따라 보이는 정도가 달라요. 바다누리에서 물때를 확인해요." },
  성산일출봉: { name: "성산일출봉", emoji: "🌋", what: "바다에서 솟아오른 분화구 모양의 오름이에요. 유네스코 세계자연유산이고, 꼭대기에서 해 뜨는 모습을 보는 곳으로 유명해요.", tip: "섭지코지 · 광치기해변에서 바다 건너로 잘 보여요. 오르는 시간은 공식 안내로 확인해요." },
  "산방산 · 형제섬": { name: "산방산 · 형제섬", emoji: "⛰️", what: "산방산은 종을 엎어 놓은 모양의 큰 산이에요. 사계 앞바다의 형제섬은 크고 작은 바위섬 둘이 나란히 있어, 그 사이로 해가 뜨는 사진 명소예요.", tip: "사계 해안에서 두 풍경을 한 번에 볼 수 있어요." },
  "말 등대": { name: "말 등대", emoji: "🐴", what: "이호테우해변 방파제에 선 빨간 말과 하얀 말 모양의 등대예요. 제주 조랑말을 본떠 만들었어요.", tip: "방파제는 파도가 높은 날 위험해요. 해변에서 바라보며 사진을 찍어요." },
  테우: { name: "테우", emoji: "🛶", what: "통나무를 엮어 만든 제주의 옛 뗏목이에요. 가까운 바다에서 자리돔을 잡거나 해초를 거둘 때 썼어요.", tip: "이호테우축제처럼 옛 테우를 재현하는 행사에서 볼 수 있어요." },
  "카페 거리": { name: "월정리 카페 거리", emoji: "☕", what: "월정리해변 앞을 따라 카페와 가게가 늘어선 거리예요. 창가에 앉아 투명한 바다를 바라보는 곳으로 알려져 있어요.", tip: "가게 이름 · 여는 시간은 바뀌기 쉬워요. 가기 전에 확인해요." },
  파라솔: { name: "해수욕장 파라솔", emoji: "⛱️", what: "넓은 백사장에 펼친 그늘막이에요. 해수욕장을 여는 기간에 빌려 쓸 수 있는 곳이 많아요.", tip: "대여 기간 · 요금은 해수욕장마다 달라요. 현장과 공식 안내로 확인해요." },
  주상절리: { name: "중문 주상절리", emoji: "🧱", what: "뜨거운 용암이 바다를 만나 빠르게 식으면서 육각형 돌기둥으로 갈라진 절벽이에요. 중문 해안의 주상절리대는 천연기념물이에요.", tip: "절벽 가까이 가지 말고 정해진 전망대에서 봐요." },
  계곡: { name: "쇠소깍 계곡", emoji: "🏞️", what: "효돈천의 민물이 바다와 만나며 만든 깊은 물길이에요. 양옆으로 기암절벽과 소나무 숲이 이어져요.", tip: "물이 깊어요. 물놀이 체험은 정해진 곳에서 안내를 따라 해요." },
  "방파제 · 빨간 등대": { name: "포구 방파제와 등대", emoji: "🗼", what: "파도를 막아 배를 지키는 방파제 끝에 빨간 등대와 하얀 등대가 서 있어요. 등대 색은 배가 드나드는 길을 알려 줘요.", tip: "테트라포드(삼발이) 위로 올라가지 않아요. 틈에 빠지면 위험해요." },
  고깃배: { name: "고깃배", emoji: "🚤", what: "포구에 매어 둔 작은 고깃배예요. 철마다 갈치 · 옥돔 · 한치 같은 고기를 잡으러 나가요.", tip: "포구는 배가 드나드는 일터예요. 줄 · 그물을 밟지 않아요." },
  "무지개 해안도로": { name: "무지개 해안도로", emoji: "🌈", what: "도두 바닷가 도로의 방호벽을 무지개색으로 칠해 놓은 곳이에요. 바다와 함께 사진을 찍는 명소예요.", tip: "차가 다니는 길이에요. 사진은 인도에서 안전하게 찍어요." },
  "곶 · 하얀 등대": { name: "섭지코지와 등대", emoji: "🗼", what: "바다 쪽으로 길게 뻗은 땅(곶)이에요. 언덕 위 하얀 등대에 오르면 바다 건너 성산일출봉이 보여요.", tip: "바닷가 바위 끝은 바람이 세요. 산책로를 따라 걸어요." },
  "용천수 노천탕": { name: "곽지 용천수 노천탕", emoji: "💧", what: "한라산에 내린 빗물이 땅속을 흘러 바닷가에서 솟아나는 물(용천수)을 돌담으로 둘러 만든 노천탕이에요. 여름에도 물이 차가워요.", tip: "여는 기간 · 이용 방법은 현장 안내를 따라요." },
  "용천수 물칸": { name: "용천수 물칸", emoji: "💧", what: "옛 사람들은 용천수 물통을 식수 · 채소 씻는 곳 · 남녀 목욕 공간으로 칸을 나눠 썼어요. 돌담으로 두른 물통에서 차가운 물이 솟아요. (3D 는 모양을 단순하게 옮긴 것이고, 칸의 모양과 수는 곳마다 달라요.)", tip: "물통 안에 들어가거나 물을 더럽히지 않아요. 마셔도 되는지 · 이용 방법은 현장 안내를 따라요." },
  산방산: { name: "산방산", emoji: "⛰️", what: "종을 엎어 놓은 모양의 큰 산이에요. 화순 · 사계 바닷가 어디서든 눈에 띄는 제주 남서쪽의 상징이에요.", tip: "해변에서 바라보기만 해요. 오르는 길 · 시간은 공식 안내로 확인해요." },
  "몽돌 해안": { name: "몽돌 해안", emoji: "🪨", what: "파도에 오래 닳아 둥글어진 돌(몽돌)이 깔린 물가예요. 파도가 밀려갈 때 돌 구르는 소리가 나요.", tip: "몽돌은 해변의 일부라 가져가지 않아요. 젖은 돌은 미끄러워요." },
  "해변 숲": { name: "해변 숲", emoji: "🌲", what: "모래밭 뒤로 초록 나무가 줄지어 서 있어요. 바닷바람과 모래를 막아 주는 숲으로 쓰이는 곳이 많아요.", tip: "숲과 풀은 모래를 붙잡아 줘요. 들어가 밟지 않아요." },
  "물놀이 터": { name: "바닷가 물놀이 터", emoji: "💧", what: "바닷가의 돌계단을 따라 물로 내려가는 물놀이 터예요. 땅에서 솟는 용천수가 바다와 만나는 곳이라고 알려져 있어요.", tip: "계단과 바위는 미끄러워요. 어린이는 어른과 함께, 이용 방법은 현장 안내를 따라요." },
  방파제: { name: "방파제", emoji: "🧱", what: "파도를 막아 배를 지키는 길쭉한 둑이에요. 바깥쪽에는 큰 콘크리트 덩어리(테트라포드)를 쌓아 두기도 해요.", tip: "파도가 높은 날 방파제 위로 올라가지 않아요. 테트라포드 위는 더 위험해요." },
  여객선: { name: "여객선", emoji: "🚢", what: "섬으로 사람을 태워 나르는 큰 배예요. 항구마다 가는 섬과 배 시간이 달라요.", tip: "배 시간 · 요금은 바뀌어요. 공식 안내에서 확인해요." },
  새연교: { name: "새연교", emoji: "🌉", what: "서귀포항 앞 새섬으로 이어지는 다리예요. 돛을 닮은 높은 흰 탑이 서 있는 모습이 눈에 띄어요.", tip: "다리 위는 바닷바람이 세요. 사진은 안전한 자리에서 찍어요." },
  "박수기정 절벽": { name: "박수기정", emoji: "🏔️", what: "대평포구 옆에 병풍처럼 서 있는 높은 절벽이에요. '박수'는 샘물, '기정'은 절벽을 뜻하는 제주어로 알려져 있어요.", tip: "절벽 아래는 돌이 떨어질 수 있어요. 정해진 길로 걸어요." },
  연북정: { name: "연북정", emoji: "🏯", what: "조천포구 옆 바닷가에 서 있는 정자예요. 붉은 기둥과 기와지붕이 돌담 옆에서 눈에 띄어요.", tip: "옛 건물이라 올라가는 규칙은 현장 안내를 따라요." },
  지미봉: { name: "지미봉", emoji: "⛰️", what: "종달리 바닷가에 솟은 작은 오름이에요. 종달항 가까이에서 올려다보여요.", tip: "오르는 길 · 개방 여부는 공식 안내로 확인해요." },
  범섬: { name: "범섬", emoji: "🏝️", what: "법환포구 앞바다에 떠 있는 섬이에요. 포구에서 마주 보여요.", tip: "섬에 들어가는 배 · 허용 여부는 공식 안내로 확인해요." },
  섶섬: { name: "섶섬", emoji: "🏝️", what: "보목포구 앞바다에 마주 보이는 작은 섬이에요. 초록 숲이 덮여 있어요.", tip: "포구에서 바라보기만 해요. 들어가는 방법은 공식 안내로 확인해요." },
  한라산: { name: "한라산", emoji: "🏔️", what: "제주 한가운데 솟은 가장 높은 산이에요. 바닷가 어디서나 멀리 보이는 곳이 많아요.", tip: "맑은 날 바다 건너 멀리 바라봐요. 오르는 길은 공식 안내로 확인해요." },
  차귀도: { name: "차귀도", emoji: "🏝️", what: "자구내포구 앞바다에 떠 있는 무인도예요. 바위섬 몇 개가 나란히 이어진 모습이에요.", tip: "섬에 들어가는 배 · 허용 여부는 공식 안내로 확인해요." },
};

/** 3D 에서 풍경을 누르면 오는 id("scene:비양도")로 설명을 찾습니다 */
export const sceneId = (f: Feature) => `scene:${f}`;
export function featureInfoById(id: string): FeatureInfo | null {
  if (!id.startsWith("scene:")) return null;
  return FEATURE_INFO[id.slice("scene:".length) as Feature] ?? null;
}

/** 장소 id 의 모습. 모르는 장소는 종류에 맞는 기본 모습(포구는 방파제 · 고깃배), 그 밖에는 빈 바닷가 */
export function lookFor(spotId: string, kind?: string): BeachLook {
  return BEACH_LOOKS[spotId] ?? (kind === "포구" ? DEFAULT_PORT_LOOK : DEFAULT_LOOK);
}

/** 물가(z = 0)에서 먼바다로 갈수록 얕은 물 색 → 깊은 물 색. 0(물가) ~ 1(깊음) 사이 비율 */
export function depthMix(z: number, shoreWidth = 18): number {
  const t = Math.min(Math.max(-z / shoreWidth, 0), 1);
  return t * t * (3 - 2 * t); // 부드럽게(smoothstep)
}
