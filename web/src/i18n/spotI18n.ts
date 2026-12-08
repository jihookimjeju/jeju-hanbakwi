import type { Lang } from "@/lib/i18n";
import type { CoastPlace } from "@/lib/coast-place";

export interface SpotTranslation {
  name?: string;
  oneLine?: string;
  story?: string;
}

const AREA_LABELS: Record<string, Record<Lang, string>> = {
  북쪽: { ko: "북쪽", en: "North", ja: "北部", zh: "北部" },
  동쪽: { ko: "동쪽", en: "East", ja: "東部", zh: "东部" },
  남쪽: { ko: "남쪽", en: "South", ja: "南部", zh: "南部" },
  서쪽: { ko: "서쪽", en: "West", ja: "西部", zh: "西部" },
};

const KIND_LABELS: Record<string, Record<Lang, string>> = {
  해변: { ko: "해변", en: "Beach", ja: "ビーチ", zh: "海滩" },
  포구: { ko: "포구", en: "Port", ja: "港", zh: "渔港" },
  명소: { ko: "명소", en: "Spot", ja: "名所", zh: "景点" },
};

const TAB_LABELS: Record<string, Record<Lang, string>> = {
  전체: { ko: "전체", en: "All", ja: "すべて", zh: "全部" },
  해수욕장: { ko: "지정 해수욕장", en: "Beaches", ja: "海水浴場", zh: "指定海水浴场" },
  플로깅: { ko: "줍깅(플로깅)", en: "Plogging", ja: "プロギング", zh: "净滩慢跑" },
  포구: { ko: "포구", en: "Ports", ja: "港", zh: "渔港" },
  돌고래: { ko: "돌고래 보이는 곳", en: "Dolphin Spots", ja: "イルカスポット", zh: "可见海豚处" },
};

const SPOT_TRANSLATIONS: Record<string, Partial<Record<Lang, SpotTranslation>>> = {
  함덕해수욕장: {
    en: {
      name: "Hamdeok Beach",
      oneLine: "A beach with shallow jade-green water and a view of Seoubong Peak.",
    },
    ja: {
      name: "咸徳海水浴場",
      oneLine: "エメラルド色の遠浅の海とソウボン（犀牛峰）が一緒に見えるビーチ。",
    },
    zh: {
      name: "咸德海水浴场",
      oneLine: "浅水呈翡翠色、可同时眺望犀牛峰的海边。",
    },
  },
  "김녕 성세기해변": {
    en: {
      name: "Gimnyeong Seongsegi Beach",
      oneLine: "A beach where dark basalt meets white sand.",
    },
    ja: {
      name: "金寧ソンセギビーチ",
      oneLine: "黒い玄武岩と白い砂浜が出会うビーチ。",
    },
    zh: {
      name: "金宁圣世基海滩",
      oneLine: "黑色玄武岩与白色沙滩相接的海边。",
    },
  },
  이호테우해변: {
    en: {
      name: "Iho Tewoo Beach",
      oneLine: "A beach featuring two distinctive horse-shaped lighthouses.",
    },
    ja: {
      name: "梨湖テウ海水浴場",
      oneLine: "馬の形をした2つの灯台が立つビーチ。",
    },
    zh: {
      name: "梨湖泰晤海滩",
      oneLine: "矗立着两座独特马形灯塔的海边。",
    },
  },
  도두항: {
    en: {
      name: "Dodu Port",
      oneLine: "A fishing port next to the Dodu-bong rainbow coastal road.",
    },
    ja: {
      name: "道頭港",
      oneLine: "トドゥボンのふもと、虹の海岸道路そばの港。",
    },
    zh: {
      name: "道头港",
      oneLine: "位于道头峰旁、彩虹海岸公路附近的渔港。",
    },
  },
  삼양해수욕장: {
    en: {
      name: "Samyang Beach",
      oneLine: "An eastern Jeju beach in Jeju City known for its black sand.",
    },
    ja: {
      name: "三陽海水浴場",
      oneLine: "黒い砂浜で知られる済州市東側のビーチ。",
    },
    zh: {
      name: "三阳海水浴场",
      oneLine: "以黑沙滩闻名的济州市东侧海边。",
    },
  },
  "내도 알작지": {
    en: {
      name: "Naedo Aljakji",
      oneLine: "A pebble shore where you can hear waves rolling round stones.",
    },
    ja: {
      name: "内道アルジャクジ",
      oneLine: "丸い小石が敷き詰められ、波に石が転がる音が聞こえる海岸。",
    },
    zh: {
      name: "内道卵石滩",
      oneLine: "铺满圆润鹅卵石、能听见海浪冲刷石子声响的海岸。",
    },
  },
  김녕항: {
    en: {
      name: "Gimnyeong Port",
      oneLine: "A village fishing port close to Gimnyeong Seongsegi Beach.",
    },
    ja: {
      name: "金寧港",
      oneLine: "金寧ソンセギビーチに近い村の漁港。",
    },
    zh: {
      name: "金宁港",
      oneLine: "靠近金宁圣世基海滩的村庄渔港。",
    },
  },
};

export function translateArea(area: string, lang: Lang): string {
  return AREA_LABELS[area]?.[lang] ?? area;
}

export function translateKind(kind: string, lang: Lang): string {
  return KIND_LABELS[kind]?.[lang] ?? kind;
}

export function translateTab(tab: string, lang: Lang): string {
  return TAB_LABELS[tab]?.[lang] ?? tab;
}

export function formatCoastSectionTitle(area: string, lang: Lang): string {
  const translatedArea = translateArea(area, lang);
  if (lang === "en") return `${translatedArea} Coast`;
  if (lang === "ja") return `${translatedArea}海岸`;
  if (lang === "zh") return `${translatedArea}海岸`;
  return `${translatedArea} 해안`;
}

export function formatSpotCount(count: number, lang: Lang): string {
  if (lang === "en") return `${count} ${count === 1 ? "spot" : "spots"}`;
  if (lang === "ja") return `${count}件`;
  if (lang === "zh") return `${count}处`;
  return `${count}곳`;
}

export function localizePlace(place: CoastPlace, lang: Lang): CoastPlace {
  if (lang === "ko") return place;

  const entry = SPOT_TRANSLATIONS[place.id] ?? SPOT_TRANSLATIONS[place.name];
  const tr = entry?.[lang];

  return {
    ...place,
    name: tr?.name ?? place.name,
    oneLine: tr?.oneLine ?? place.oneLine,
    story: tr?.story ?? place.story,
  };
}
