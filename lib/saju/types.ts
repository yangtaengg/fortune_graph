export type Gender = "male" | "female" | "other";

export interface CalcInput {
  name: string;
  fullName: string;
  gender: Gender;
  birthDatetime: string;
  birthplace: string;
  timezone?: string;
}

export interface Pillar {
  stem: string;
  branch: string;
}

export interface DaeunItem {
  startAge: number;
  endAge: number;
  ganji: string;
  tenGod: string;
  twelveState: string;
}

export interface SaeunItem {
  year: number;
  ganji: string;
  tenGod: string;
}

export interface ScoreByYear {
  year: number;
  age: number;
  love: number;
  career: number;
  health: number;
  wealth: number;
  benefactor: number;
  base: number;
  overall: number;
  keywords: string[];
}

export interface CalcResult {
  profile: {
    name: string;
    fullName: string;
    gender: Gender;
    birthDatetimeISO: string;
    birthplace: string;
    timezone: string;
  };
  saju: {
    pillars: {
      year: Pillar;
      month: Pillar;
      day: Pillar;
      hour: Pillar;
    };
    tenGods: {
      year: string;
      month: string;
      day: string;
      hour: string;
    };
    twelveStates: {
      year: string;
      month: string;
      day: string;
      hour: string;
    };
    fiveElements: {
      wood: number;
      fire: number;
      earth: number;
      metal: number;
      water: number;
    };
  };
  luck: {
    daeun: DaeunItem[];
    saeun: SaeunItem[];
  };
  scores: {
    categories: [
      "overall",
      "love",
      "career",
      "health",
      "wealth",
      "benefactor"
    ];
    byYear: ScoreByYear[];
  };
  explanations?: Record<
    "overall" | "love" | "career" | "health" | "wealth" | "benefactor",
    Array<{ range: string; text: string }>
  >;
}
