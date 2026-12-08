export type Locale = "ko" | "en" | "ja" | "zh";

export const LOCALE_LABELS: Record<Locale, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  zh: "中文",
};

export const messages = {
  ko: {
    siteName: "제주 한바퀴",
    badangMadang: "바당마당",
    coastSpots: "해안 명소",
    springWater: "용천수 이야기",
    marineLeisure: "마을 해양레저",
    selectLanguage: "언어 선택",
  },
  en: {
    siteName: "Jeju Hanbakwi",
    badangMadang: "Badang Madang",
    coastSpots: "Coastal Spots",
    springWater: "Yongcheonsu Springs",
    marineLeisure: "Marine Leisure",
    selectLanguage: "Select language",
  },
  ja: {
    siteName: "チェジュ一周",
    badangMadang: "パダンマダン",
    coastSpots: "海岸スポット",
    springWater: "湧き水（ヨンチョンス）",
    marineLeisure: "海洋レジャー",
    selectLanguage: "言語を選択",
  },
  zh: {
    siteName: "济州环游",
    badangMadang: "海浪广场",
    coastSpots: "海岸景点",
    springWater: "熔岩涌泉故事",
    marineLeisure: "村落海洋休闲",
    selectLanguage: "选择语言",
  },
} as const;

export type MessageKey = keyof typeof messages.ko;
