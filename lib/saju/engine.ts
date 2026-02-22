import {
  BRANCH_ELEMENT,
  BRANCHES,
  CLASH_PAIRS,
  COMBINE_PAIRS,
  ELEMENTS,
  STEM_ELEMENT,
  STEM_YANG,
  STEMS,
  TWELVE_STATES,
} from "@/lib/saju/constants";
import type { CalcInput, CalcResult, DaeunItem, Pillar, SaeunItem, ScoreByYear } from "@/lib/saju/types";
import { resolveTimezone } from "@/lib/saju/timezone";

const ELEMENT_INDEX = {
  wood: 0,
  fire: 1,
  earth: 2,
  metal: 3,
  water: 4,
} as const;

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function parseBirthDatetime(input: string): { year: number; month: number; day: number; hour: number; minute: number } {
  const match = input.trim().match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/);
  if (!match) {
    throw new Error("생년월일시 형식이 올바르지 않습니다. YYYY-MM-DD HH:mm 형식으로 입력해 주세요.");
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
    throw new Error("생년월일시 값 범위가 올바르지 않습니다.");
  }
  return { year, month, day, hour, minute };
}

function yearPillar(year: number, month: number, day: number): Pillar {
  const adjustedYear = month < 2 || (month === 2 && day < 4) ? year - 1 : year;
  const stem = STEMS[mod(adjustedYear - 4, 10)];
  const branch = BRANCHES[mod(adjustedYear - 4, 12)];
  return { stem, branch };
}

function monthOrderFromSolarMonth(month: number): number {
  if (month >= 2) {
    return month - 1;
  }
  return 12;
}

function monthPillar(yearStem: string, month: number): Pillar {
  const order = monthOrderFromSolarMonth(month);
  const yearStemIndex = STEMS.indexOf(yearStem as (typeof STEMS)[number]);
  const stemStartAtTiger = mod(yearStemIndex * 2 + 2, 10);
  const stem = STEMS[mod(stemStartAtTiger + order - 1, 10)];
  const branch = BRANCHES[mod(order + 1, 12)];
  return { stem, branch };
}

function daysSinceReference(year: number, month: number, day: number): number {
  const ref = Date.UTC(1984, 1, 2, 0, 0, 0);
  const target = Date.UTC(year, month - 1, day, 0, 0, 0);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((target - ref) / msPerDay);
}

function dayPillar(year: number, month: number, day: number): Pillar {
  const offset = daysSinceReference(year, month, day);
  const stem = STEMS[mod(offset, 10)];
  const branch = BRANCHES[mod(offset, 12)];
  return { stem, branch };
}

function hourPillar(dayStem: string, hour: number): Pillar {
  const branchIndex = mod(Math.floor((hour + 1) / 2), 12);
  const branch = BRANCHES[branchIndex];
  const dayStemIndex = STEMS.indexOf(dayStem as (typeof STEMS)[number]);
  const startStemIndex = mod((dayStemIndex % 5) * 2, 10);
  const stem = STEMS[mod(startStemIndex + branchIndex, 10)];
  return { stem, branch };
}

function generatedBy(element: string): string {
  return ELEMENTS[mod(ELEMENT_INDEX[element as keyof typeof ELEMENT_INDEX] + 4, 5)];
}

function generates(element: string): string {
  return ELEMENTS[mod(ELEMENT_INDEX[element as keyof typeof ELEMENT_INDEX] + 1, 5)];
}

function controls(element: string): string {
  return ELEMENTS[mod(ELEMENT_INDEX[element as keyof typeof ELEMENT_INDEX] + 2, 5)];
}

function controlledBy(element: string): string {
  return ELEMENTS[mod(ELEMENT_INDEX[element as keyof typeof ELEMENT_INDEX] + 3, 5)];
}

function tenGod(dayStem: string, targetStem: string): string {
  if (dayStem === targetStem) {
    return "비견";
  }
  const dmElem = STEM_ELEMENT[dayStem];
  const targetElem = STEM_ELEMENT[targetStem];
  const samePolarity = STEM_YANG[dayStem] === STEM_YANG[targetStem];

  if (targetElem === dmElem) {
    return samePolarity ? "비견" : "겁재";
  }
  if (targetElem === generates(dmElem)) {
    return samePolarity ? "식신" : "상관";
  }
  if (targetElem === controls(dmElem)) {
    return samePolarity ? "편재" : "정재";
  }
  if (targetElem === controlledBy(dmElem)) {
    return samePolarity ? "편관" : "정관";
  }
  if (targetElem === generatedBy(dmElem)) {
    return samePolarity ? "편인" : "정인";
  }
  return "비견";
}

function twelveState(dayStem: string, targetBranch: string): string {
  const dmElem = STEM_ELEMENT[dayStem];
  const startBranchByElement: Record<string, string> = {
    wood: "해",
    fire: "인",
    earth: "인",
    metal: "사",
    water: "신",
  };
  // TODO: Expand with yin/yang-specific twelve-state tables for higher fidelity.
  const startBranch = startBranchByElement[dmElem];
  const startIndex = BRANCHES.indexOf(startBranch as (typeof BRANCHES)[number]);
  const targetIndex = BRANCHES.indexOf(targetBranch as (typeof BRANCHES)[number]);
  return TWELVE_STATES[mod(targetIndex - startIndex, 12)];
}

function countFiveElements(pillars: Pillar[]): CalcResult["saju"]["fiveElements"] {
  const result = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const p of pillars) {
    result[STEM_ELEMENT[p.stem]] += 1;
    result[BRANCH_ELEMENT[p.branch]] += 1;
  }
  return result;
}

function sexagenary(stemIndex: number, branchIndex: number): string {
  return `${STEMS[mod(stemIndex, 10)]}${BRANCHES[mod(branchIndex, 12)]}`;
}

function ganjiForYear(year: number): string {
  return sexagenary(year - 4, year - 4);
}

function parseGanji(ganji: string): { stem: string; branch: string } {
  const chars = [...ganji];
  return { stem: chars[0], branch: chars[1] };
}

function luckStartAge(month: number, gender: "male" | "female" | "other"): number {
  const base = gender === "male" ? 6 : gender === "female" ? 7 : 8;
  return base + (month % 3);
}

function monthPillarIndexIn60(pillar: Pillar): number {
  for (let i = 0; i < 60; i += 1) {
    if (STEMS[i % 10] === pillar.stem && BRANCHES[i % 12] === pillar.branch) {
      return i;
    }
  }
  return 0;
}

function scoreFromTenGod(tg: string): {
  love: number;
  career: number;
  health: number;
  wealth: number;
  benefactor: number;
  base: number;
  keyword: string;
} {
  const table: Record<string, ReturnType<typeof scoreFromTenGod>> = {
    비견: { love: 1, career: 2, health: 1, wealth: -1, benefactor: 0, base: 0, keyword: "자기주도" },
    겁재: { love: -1, career: 1, health: -1, wealth: -3, benefactor: 0, base: -1, keyword: "경쟁" },
    식신: { love: 3, career: 2, health: 2, wealth: 2, benefactor: 1, base: 2, keyword: "성장" },
    상관: { love: 0, career: -1, health: -1, wealth: 1, benefactor: -1, base: -1, keyword: "표현" },
    편재: { love: 2, career: 1, health: -1, wealth: 5, benefactor: 0, base: 1, keyword: "기회" },
    정재: { love: 3, career: 2, health: 1, wealth: 4, benefactor: 1, base: 2, keyword: "안정" },
    편관: { love: -1, career: 3, health: -2, wealth: 0, benefactor: 0, base: -1, keyword: "압박" },
    정관: { love: 2, career: 5, health: 1, wealth: 1, benefactor: 3, base: 2, keyword: "책임" },
    편인: { love: 0, career: 2, health: 2, wealth: -1, benefactor: 4, base: 1, keyword: "직감" },
    정인: { love: 2, career: 3, health: 3, wealth: 0, benefactor: 5, base: 2, keyword: "지원" },
  };
  return table[tg] ?? table["비견"];
}

function twelveStateDelta(state: string): number {
  const table: Record<string, number> = {
    장생: 3,
    목욕: 1,
    관대: 2,
    건록: 4,
    제왕: 5,
    쇠: -1,
    병: -3,
    사: -4,
    묘: -2,
    절: -5,
    태: 0,
    양: 1,
  };
  return table[state] ?? 0;
}

function buildExplanations(byYear: ScoreByYear[], key: keyof ScoreByYear): Array<{ range: string; text: string }> {
  const lines: Array<{ range: string; text: string }> = [];
  for (let i = 0; i < byYear.length; i += 10) {
    const chunk = byYear.slice(i, i + 10);
    const from = chunk[0];
    const to = chunk[chunk.length - 1];
    const avg =
      chunk.reduce((acc, cur) => acc + (typeof cur[key] === "number" ? (cur[key] as number) : 0), 0) /
      chunk.length;
    const tone = avg >= 65 ? "완만한 상승 흐름이 보일 가능성이 있습니다." : avg <= 40 ? "체력/관계/리듬 관리에 주의를 두는 편이 유리합니다." : "큰 무리 없이 균형을 맞추는 접근이 유효해 보입니다.";
    const note = avg >= 60 ? "확장보다는 우선순위를 정해 안정적으로 넓혀 가는 전략이 적합합니다." : "변화 폭이 커질 수 있어 결정은 분할해 진행하는 편이 안전합니다.";
    lines.push({
      range: `${from.age}세-${to.age}세`,
      text: `${tone} ${note}`,
    });
  }
  return lines;
}

export function calculateSaju(input: CalcInput): CalcResult & { explanations: Record<string, Array<{ range: string; text: string }> > } {
  const parsed = parseBirthDatetime(input.birthDatetime);
  const timezone = resolveTimezone(input.timezone, input.birthplace);
  const yP = yearPillar(parsed.year, parsed.month, parsed.day);
  const mP = monthPillar(yP.stem, parsed.month);
  const dP = dayPillar(parsed.year, parsed.month, parsed.day);
  const hP = hourPillar(dP.stem, parsed.hour);

  const pillars = { year: yP, month: mP, day: dP, hour: hP };
  const dayStem = dP.stem;
  const tenGods = {
    year: tenGod(dayStem, yP.stem),
    month: tenGod(dayStem, mP.stem),
    day: "일원",
    hour: tenGod(dayStem, hP.stem),
  };
  const twelveStates = {
    year: twelveState(dayStem, yP.branch),
    month: twelveState(dayStem, mP.branch),
    day: twelveState(dayStem, dP.branch),
    hour: twelveState(dayStem, hP.branch),
  };

  const fiveElements = countFiveElements([yP, mP, dP, hP]);
  const birthYear = parsed.year;
  const startAge = luckStartAge(parsed.month, input.gender);
  const monthIndex60 = monthPillarIndexIn60(mP);
  const daeun: DaeunItem[] = [];

  for (let i = 0; i < 10; i += 1) {
    const idx = monthIndex60 + i + 1;
    const ganji = sexagenary(idx, idx);
    const g = parseGanji(ganji);
    daeun.push({
      startAge: startAge + i * 10,
      endAge: startAge + i * 10 + 9,
      ganji,
      tenGod: tenGod(dayStem, g.stem),
      twelveState: twelveState(dayStem, g.branch),
    });
  }

  const saeun: SaeunItem[] = [];
  const byYear: ScoreByYear[] = [];
  const natalBranches = [yP.branch, mP.branch, dP.branch, hP.branch];
  const elementValues = Object.values(fiveElements);
  const avg = elementValues.reduce((a, b) => a + b, 0) / elementValues.length;
  const imbalance = Math.sqrt(elementValues.reduce((a, b) => a + (b - avg) ** 2, 0) / elementValues.length);

  for (let age = 0; age <= 90; age += 1) {
    const year = birthYear + age;
    const ganji = ganjiForYear(year);
    const y = parseGanji(ganji);
    const yTenGod = tenGod(dayStem, y.stem);
    saeun.push({ year, ganji, tenGod: yTenGod });

    const d = daeun.find((it) => age >= it.startAge && age <= it.endAge) ?? daeun[0];
    const saeunEffect = scoreFromTenGod(yTenGod);
    const daeunEffect = scoreFromTenGod(d.tenGod);
    const clashCount = natalBranches.filter((b) => CLASH_PAIRS.has(`${b}-${y.branch}`)).length;
    const combineCount = natalBranches.filter((b) => COMBINE_PAIRS.has(`${b}-${y.branch}`)).length;
    const twelveDelta = twelveStateDelta(twelveState(dayStem, y.branch));
    const interactionBase = combineCount * 2 - clashCount * 3;
    const imbalancePenalty = imbalance * 2.6;

    const baseRaw =
      50 +
      saeunEffect.base * 0.8 +
      daeunEffect.base * 0.9 +
      interactionBase +
      twelveDelta -
      imbalancePenalty +
      Math.sin(age / 7) * 2;

    const base = clamp(baseRaw, 25, 75);

    const love = clamp(base + saeunEffect.love * 2 + daeunEffect.love * 1.5 + combineCount * 3 - clashCount * 2);
    const career = clamp(base + saeunEffect.career * 2 + daeunEffect.career * 2 + twelveDelta * 1.2 - clashCount * 1.5);
    const health = clamp(base + saeunEffect.health * 2 + daeunEffect.health * 1.2 - imbalancePenalty - clashCount * 2.5);
    const wealth = clamp(base + saeunEffect.wealth * 2.4 + daeunEffect.wealth * 2 + combineCount * 1.2);
    const benefactor = clamp(base + saeunEffect.benefactor * 2 + daeunEffect.benefactor * 2.2 + combineCount * 1.5);
    const overall = clamp((love + career + health + wealth + benefactor + base) / 6);

    const keywords = [saeunEffect.keyword, daeunEffect.keyword, clashCount > 0 ? "변동" : "완급조절"];

    byYear.push({ year, age, love, career, health, wealth, benefactor, base, overall, keywords });
  }

  return {
    profile: {
      name: input.name,
      fullName: input.fullName,
      gender: input.gender,
      birthDatetimeISO: `${parsed.year.toString().padStart(4, "0")}-${parsed.month
        .toString()
        .padStart(2, "0")}-${parsed.day.toString().padStart(2, "0")}T${parsed.hour
        .toString()
        .padStart(2, "0")}:${parsed.minute.toString().padStart(2, "0")}:00`,
      birthplace: input.birthplace,
      timezone,
    },
    saju: {
      pillars,
      tenGods,
      twelveStates,
      fiveElements,
    },
    luck: {
      daeun,
      saeun,
    },
    scores: {
      categories: ["overall", "love", "career", "health", "wealth", "benefactor"],
      byYear,
    },
    explanations: {
      overall: buildExplanations(byYear, "overall"),
      love: buildExplanations(byYear, "love"),
      career: buildExplanations(byYear, "career"),
      health: buildExplanations(byYear, "health"),
      wealth: buildExplanations(byYear, "wealth"),
      benefactor: buildExplanations(byYear, "benefactor"),
    },
  };
}
