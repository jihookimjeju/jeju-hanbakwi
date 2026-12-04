// '바다 이야기' 화면의 제주 바다 생물 도감과 한치배 밤바다 이야기. (학습용 샘플)
// 생물 수 · 잡는 철 · 금지 기간처럼 바뀌거나 확인이 필요한 숫자는 적지 않았습니다.

export type LifeGroup = "물고기" | "바다 동물" | "바닥 생물" | "해조류 · 산호";
export const LIFE_GROUPS: LifeGroup[] = ["물고기", "바다 동물", "바닥 생물", "해조류 · 산호"];

export interface SeaLife {
  id: string;
  name: string;
  jeju?: string; // 제주어 이름 (확실한 것만)
  emoji: string;
  group: LifeGroup;
  what: string;
  tip: string; // 만나면 이렇게
}

export const SEA_LIFE: SeaLife[] = [
  { id: "dolphin", name: "남방큰돌고래", emoji: "🐬", group: "바다 동물", what: "제주 바닷가 가까이에 무리 지어 사는 돌고래예요. 해양보호생물로 정해져 있어요. 대정읍 신도리 바닷가(노을해안로)와 김녕 앞바다에서 자주 보인다고 알려져 있어요.", tip: "배로 쫓아가거나 가까이 다가가지 말고, 해안에서 멀리 바라봐요. 해안 지도의 '돌고래 보이는 곳'을 참고하세요." },
  { id: "turtle", name: "바다거북", emoji: "🐢", group: "바다 동물", what: "제주 바다에서 가끔 만날 수 있는 거북이에요. 해양보호생물이에요.", tip: "만지거나 따라가지 말고, 다쳤거나 그물에 걸렸다면 122(해양경찰)에 알려요." },
  { id: "squid", name: "한치", emoji: "🦑", group: "바다 동물", what: "여름밤 불을 밝힌 배로 잡는 오징어 무리예요. 다리가 '한 치'만큼 짧아 붙은 이름이라는 이야기가 있어요.", tip: "수평선의 환한 불빛이 바로 한치잡이 배예요. 밤바다를 바라보며 찾아보세요." },
  { id: "jari", name: "자리돔", emoji: "🐟", group: "물고기", what: "제주 바다에 떼 지어 사는 손바닥만 한 물고기. 여름에 자리물회로 먹어요.", tip: "스노쿨링할 때 바위 둘레에서 떼로 만날 수 있어요." },
  { id: "okdom", name: "옥돔", emoji: "🐠", group: "물고기", what: "제주를 대표하는 분홍빛 생선이에요. 말려서 구워 먹어요.", tip: "포구 시장에서 말린 옥돔을 볼 수 있어요." },
  { id: "wrasse", name: "용치놀래기", emoji: "🐠", group: "물고기", what: "몸이 길쭉하고 알록달록한 물고기예요. 제주의 얕은 바위 바다에서 흔히 보이고, 밤에는 모래 속에 들어가 쉰다고 알려져 있어요.", tip: "쫓아가지 말고 바위 둘레를 오가는 모습을 지켜봐요." },
  { id: "bluedamsel", name: "파랑돔", emoji: "🔵", group: "물고기", what: "파란 몸에 노란 배를 가진 작은 물고기예요. 따뜻한 바다에 살아 서귀포 쪽 남쪽 바다에서 자주 보인다고 알려져 있어요.", tip: "바위 둘레를 맴도는 파란 점을 찾아봐요." },
  { id: "galchi", name: "갈치", emoji: "🗡️", group: "물고기", what: "은빛으로 길게 빛나는 생선이에요. 제주 은갈치로 알려져 있어요.", tip: "밤바다에 불을 켠 고깃배는 갈치를 잡는 배일 때도 있어요." },
  { id: "urchin", name: "성게", jeju: "구살", emoji: "🟣", group: "바닥 생물", what: "가시투성이 껍데기 속에 노란 알이 들어 있어요.", tip: "맨손 · 맨발로 밟으면 다쳐요. 아쿠아슈즈를 신어요." },
  { id: "conch", name: "소라", jeju: "구쟁기", emoji: "🐚", group: "바닥 생물", what: "뿔 달린 단단한 껍데기. 해녀가 많이 잡는 것 가운데 하나예요.", tip: "마을어장의 소라는 해녀의 몫이라 따지 않아요." },
  { id: "abalone", name: "전복", jeju: "점복", emoji: "🦪", group: "바닥 생물", what: "바위에 붙어 사는 조개. 해녀는 빗창으로 떼어 내요.", tip: "보기만 하고 바위에서 떼지 않아요." },
  { id: "starfish", name: "불가사리", emoji: "⭐", group: "바닥 생물", what: "팔 다섯 개로 바닥을 천천히 기어요. 조개 · 소라를 먹어요.", tip: "뒤집거나 물 밖으로 꺼내지 않아요." },
  { id: "seacucumber", name: "해삼", emoji: "🥒", group: "바닥 생물", what: "모래 바닥을 천천히 기며 모래 속 찌꺼기를 먹어요.", tip: "마을어장의 해삼은 해녀의 몫이라 따지 않아요." },
  { id: "octopus", name: "문어", jeju: "뭉게", emoji: "🐙", group: "바닥 생물", what: "바위 틈에 숨어 사는 영리한 바다 친구예요.", tip: "틈에 손을 넣지 말고 멀리서 봐요." },
  { id: "jellyfish", name: "해파리", emoji: "🪼", group: "바다 동물", what: "따뜻한 철에 늘어나는 바다 생물. 쏘이면 아파요.", tip: "만지지 말고 물 밖으로 나와 안전요원에게 알려요." },
  { id: "coral", name: "연산호", emoji: "🪸", group: "해조류 · 산호", what: "말랑한 산호. 서귀포 문섬 · 범섬 둘레의 연산호 군락은 천연기념물이에요.", tip: "만지거나 오리발로 차지 않게 거리를 둬요." },
  { id: "seaweed", name: "감태 숲", emoji: "🌿", group: "해조류 · 산호", what: "바다속 숲을 이루는 갈색 해조류. 물고기의 집이에요.", tip: "숲 사이로 헤엄칠 때 잎을 뜯지 않아요." },
];

export function lifeByGroup(group: LifeGroup | "전체", list: SeaLife[] = SEA_LIFE) {
  return group === "전체" ? list : list.filter((l) => l.group === group);
}

export function lifeById(id: string) {
  return SEA_LIFE.find((l) => l.id === id) ?? null;
}

// 한치배 밤바다 (바다 이야기 화면 · 바당마당 밤하늘)
export const NIGHT_SQUID = {
  title: "한치배가 밝히는 제주 밤바다",
  body: [
    "여름밤 제주 바닷가에 서면 수평선을 따라 하얗게 빛나는 불빛이 줄지어 보여요.",
    "한치나 갈치를 잡는 배들이 '집어등'이라는 밝은 등을 켜고 고기를 모으는 모습이에요.",
    "바닷가 카페나 해안도로에서 바라보는 밤 풍경으로 사랑받아요.",
  ],
  note: "배가 나가는 철과 날은 날씨 · 물때에 따라 달라요. 밤바다에서는 갯바위 · 방파제에 가까이 가지 않아요.",
};
