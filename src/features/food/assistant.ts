import type { DietTag, EquipmentOption, StoreMode } from "./types";

export type AssistantRequest = {
  people?: number;
  days?: number;
  mealsPerDay?: number;
  budgetKzt?: string;
  dietTags: DietTag[];
  equipment: EquipmentOption[];
  exclusions: string[];
  mode?: StoreMode;
  recognized: boolean;
};

const DIET_MATCHES: { tag: DietTag; patterns: RegExp[] }[] = [
  { tag: "без мяса", patterns: [/без мяса/, /без мясн/] },
  { tag: "вегетарианское", patterns: [/вегетариан/] },
  { tag: "без молочного", patterns: [/без молочн/, /без молока/] },
  { tag: "халяль", patterns: [/халяль/, /халал/] },
];

const EQUIPMENT_MATCHES: { tool: EquipmentOption; pattern: RegExp }[] = [
  { tool: "плита", pattern: /плит/ },
  { tool: "чайник", pattern: /чайник/ },
  { tool: "микроволновка", pattern: /микроволнов/ },
];

const EXCLUSION_STOP_WORDS = new Set(["мяса", "молочного", "молока", "мясо"]);

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function parseAssistantRequest(raw: string): AssistantRequest {
  const text = raw.trim().toLowerCase();
  const result: AssistantRequest = {
    dietTags: [],
    equipment: [],
    exclusions: [],
    recognized: false,
  };
  if (text.length === 0) return result;

  const peopleWord = text.match(/на\s+(двоих|троих|четверых|пятерых)/);
  const peopleNumber = text.match(/на\s+(\d{1,2})\s*(?:человек|людей|человека|персон)/);
  const wordPeople: Record<string, number> = {
    двоих: 2,
    троих: 3,
    четверых: 4,
    пятерых: 5,
  };
  if (peopleNumber) {
    result.people = clamp(Number(peopleNumber[1]), 1, 10);
  } else if (peopleWord && peopleWord[1]) {
    result.people = wordPeople[peopleWord[1]] ?? 2;
  }

  const daysNumber = text.match(/на\s+(\d{1,2})\s*(?:день|дня|дней|дн\.?)/);
  if (daysNumber) result.days = clamp(Number(daysNumber[1]), 1, 31);
  else if (/на\s+неделю/.test(text)) result.days = 7;
  else if (/на\s+месяц/.test(text)) result.days = 31;

  const mealsMatch = text.match(/(\d)\s*раза?\s*(?:в|на)\s*день/);
  if (mealsMatch) result.mealsPerDay = clamp(Number(mealsMatch[1]), 2, 4);

  const budgetWithCurrency = text.match(/([\d][\d\s]*)\s*(?:тг|₸|тенге)/);
  const budgetWithWord = text.match(/(?:бюджет|до|максимум|не больше|не дороже)\s*([\d][\d\s]*)/);
  const budgetRaw = budgetWithCurrency?.[1] ?? budgetWithWord?.[1];
  if (budgetRaw) {
    const value = Number(budgetRaw.replace(/\s/g, ""));
    if (value > 0) result.budgetKzt = String(value);
  }

  for (const { tag, patterns } of DIET_MATCHES) {
    if (patterns.some((pattern) => pattern.test(text))) result.dietTags.push(tag);
  }
  for (const { tool, pattern } of EQUIPMENT_MATCHES) {
    if (pattern.test(text)) result.equipment.push(tool);
  }

  if (/один магазин/.test(text)) result.mode = "one-store";
  else if (/до\s*3|несколько магазинов|разные магазины|три магазина/.test(text)) {
    result.mode = "up-to-3-stores";
  }

  for (const match of text.matchAll(/(?:не люблю|исключить|убрать)\s+([а-яёa-z]+)/g)) {
    const word = match[1];
    if (word && !EXCLUSION_STOP_WORDS.has(word)) result.exclusions.push(word);
  }

  result.recognized =
    result.people !== undefined ||
    result.days !== undefined ||
    result.mealsPerDay !== undefined ||
    result.budgetKzt !== undefined ||
    result.dietTags.length > 0 ||
    result.equipment.length > 0 ||
    result.exclusions.length > 0 ||
    result.mode !== undefined;

  return result;
}
