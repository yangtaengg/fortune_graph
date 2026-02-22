export const STEMS = [
  "갑",
  "을",
  "병",
  "정",
  "무",
  "기",
  "경",
  "신",
  "임",
  "계",
] as const;

export const BRANCHES = [
  "자",
  "축",
  "인",
  "묘",
  "진",
  "사",
  "오",
  "미",
  "신",
  "유",
  "술",
  "해",
] as const;

export const TEN_GODS = [
  "비견",
  "겁재",
  "식신",
  "상관",
  "편재",
  "정재",
  "편관",
  "정관",
  "편인",
  "정인",
] as const;

export const TWELVE_STATES = [
  "장생",
  "목욕",
  "관대",
  "건록",
  "제왕",
  "쇠",
  "병",
  "사",
  "묘",
  "절",
  "태",
  "양",
] as const;

export const ELEMENTS = ["wood", "fire", "earth", "metal", "water"] as const;

export type Element = (typeof ELEMENTS)[number];

export const STEM_ELEMENT: Record<string, Element> = {
  갑: "wood",
  을: "wood",
  병: "fire",
  정: "fire",
  무: "earth",
  기: "earth",
  경: "metal",
  신: "metal",
  임: "water",
  계: "water",
};

export const STEM_YANG: Record<string, boolean> = {
  갑: true,
  을: false,
  병: true,
  정: false,
  무: true,
  기: false,
  경: true,
  신: false,
  임: true,
  계: false,
};

export const BRANCH_ELEMENT: Record<string, Element> = {
  자: "water",
  축: "earth",
  인: "wood",
  묘: "wood",
  진: "earth",
  사: "fire",
  오: "fire",
  미: "earth",
  신: "metal",
  유: "metal",
  술: "earth",
  해: "water",
};

export const CLASH_PAIRS = new Set([
  "자-오",
  "오-자",
  "축-미",
  "미-축",
  "인-신",
  "신-인",
  "묘-유",
  "유-묘",
  "진-술",
  "술-진",
  "사-해",
  "해-사",
]);

export const COMBINE_PAIRS = new Set([
  "자-축",
  "축-자",
  "인-해",
  "해-인",
  "묘-술",
  "술-묘",
  "진-유",
  "유-진",
  "사-신",
  "신-사",
  "오-미",
  "미-오",
]);
