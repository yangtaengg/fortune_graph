const CITY_TIMEZONE_MAP: Record<string, string> = {
  seoul: "Asia/Seoul",
  busan: "Asia/Seoul",
  incheon: "Asia/Seoul",
  daegu: "Asia/Seoul",
  tokyo: "Asia/Tokyo",
  osaka: "Asia/Tokyo",
  beijing: "Asia/Shanghai",
  shanghai: "Asia/Shanghai",
  hongkong: "Asia/Hong_Kong",
  singapore: "Asia/Singapore",
  bangkok: "Asia/Bangkok",
  taipei: "Asia/Taipei",
  london: "Europe/London",
  paris: "Europe/Paris",
  berlin: "Europe/Berlin",
  newyork: "America/New_York",
  losangeles: "America/Los_Angeles",
  toronto: "America/Toronto",
  sydney: "Australia/Sydney",
  auckland: "Pacific/Auckland",
};

const COUNTRY_TIMEZONE_MAP: Record<string, string> = {
  korea: "Asia/Seoul",
  southkorea: "Asia/Seoul",
  japan: "Asia/Tokyo",
  china: "Asia/Shanghai",
  taiwan: "Asia/Taipei",
  thailand: "Asia/Bangkok",
  singapore: "Asia/Singapore",
  uk: "Europe/London",
  unitedkingdom: "Europe/London",
  france: "Europe/Paris",
  germany: "Europe/Berlin",
  usa: "America/New_York",
  unitedstates: "America/New_York",
  canada: "America/Toronto",
  australia: "Australia/Sydney",
  newzealand: "Pacific/Auckland",
};

function normalizeToken(input: string): string {
  return input.toLowerCase().replace(/[^a-z]/g, "");
}

export function inferTimezoneFromBirthplace(birthplace: string): string | null {
  if (!birthplace) {
    return null;
  }
  const tokens = birthplace
    .split(/[\s,/()-]+/)
    .map(normalizeToken)
    .filter(Boolean);

  for (const token of tokens) {
    if (CITY_TIMEZONE_MAP[token]) {
      return CITY_TIMEZONE_MAP[token];
    }
  }
  for (const token of tokens) {
    if (COUNTRY_TIMEZONE_MAP[token]) {
      return COUNTRY_TIMEZONE_MAP[token];
    }
  }
  return null;
}

export function resolveTimezone(explicit: string | undefined, birthplace: string): string {
  const candidate = explicit?.trim();
  if (candidate) {
    return candidate;
  }
  return inferTimezoneFromBirthplace(birthplace) ?? "Asia/Seoul";
}
