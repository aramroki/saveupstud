export type GroceryGroup = {
  item: string;
  unit: string;
  units?: string[];
  category: string;
  terms: string[];
  catalogSlugs: string[];
  test: (nameLower: string) => boolean;
};

const has = (pattern: RegExp, text: string) => pattern.test(text);

const BUNDLE =
  /(набор|комплект|ассорти|подарочн|корзин[аые]|бокс|mix pack|мультипак|\d+\s*[xх×]\s*\d+)/i;

export function isBundleName(nameLower: string): boolean {
  return BUNDLE.test(nameLower);
}

function rejectAny(nameLower: string, needles: string[]): boolean {
  return needles.some((needle) => nameLower.includes(needle));
}

export function parseVolumeMl(nameLower: string): number | null {
  const liter = nameLower.match(/(\d+[.,]?\d*)\s*л(?![а-я])/);
  if (liter?.[1]) return Math.round(Number(liter[1].replace(",", ".")) * 1000);
  const ml = nameLower.match(/(\d+[.,]?\d*)\s*мл/);
  if (ml?.[1]) return Math.round(Number(ml[1].replace(",", ".")));
  return null;
}

export function parseWeightG(nameLower: string): number | null {
  const kg = nameLower.match(/(\d+[.,]?\d*)\s*кг/);
  if (kg?.[1]) return Math.round(Number(kg[1].replace(",", ".")) * 1000);
  const grams = nameLower.match(/(\d+[.,]?\d*)\s*г(?![а-я])/);
  if (grams?.[1]) return Math.round(Number(grams[1].replace(",", ".")));
  return null;
}

function tooSmallVolume(nameLower: string, minMl: number): boolean {
  const volume = parseVolumeMl(nameLower);
  return volume !== null && volume < minMl;
}

function tooSmallWeight(nameLower: string, minG: number): boolean {
  const weight = parseWeightG(nameLower);
  return weight !== null && weight < minG;
}

export const GROCERY_GROUPS: GroceryGroup[] = [
  {
    item: "Хлеб",
    unit: "шт",
    category: "food",
    terms: ["хлеб", "батон"],
    catalogSlugs: ["20118-hleb"],
    test: (n) =>
      (has(/(?<![а-я])хлеб/, n) || has(/(?<![а-я])батон(?![а-я]*чик)/, n)) &&
      !rejectAny(n, [
        "мука",
        "хлебопекар",
        "сухар",
        "крошк",
        "чипс",
        "квас",
        "крупа",
        "пшено",
        "бутерброд",
        "паниров",
        "лаваш",
        "лепеш",
        "багетн",
      ]),
  },
  {
    item: "Молоко",
    unit: "шт",
    category: "food",
    terms: ["молоко"],
    catalogSlugs: ["19986-moloko_slivki"],
    test: (n) =>
      (n.startsWith("молоко") || has(/(?<![а-я])молоко(?![а-я])/, n)) &&
      !rejectAny(n, [
        "сгущ",
        "сухое",
        "кокосов",
        "шоколад",
        "растительн",
        "напиток",
        "сырок",
        "коктейл",
        "сгущен",
        "концентр",
        "детск",
      ]) &&
      !tooSmallVolume(n, 800) &&
      !tooSmallWeight(n, 800) &&
      !n.includes("низколакт"),
  },
  {
    item: "Яйца",
    unit: "шт",
    category: "food",
    terms: ["яйца", "яйцо"],
    catalogSlugs: ["225245-yaica_maslo"],
    test: (n) =>
      (has(/яйц[ао]?/, n) || n.startsWith("яйц")) &&
      !rejectAny(n, [
        "kinder",
        "сюрприз",
        "шоколад",
        "перепел",
        "лапш",
        "майонез",
        "пашот",
        "готовое",
        "варен",
        "жарен",
        "отварн",
      ]),
  },
  {
    item: "Рис",
    unit: "шт",
    category: "food",
    terms: ["рис"],
    catalogSlugs: ["224398-krupy_bobovye"],
    test: (n) =>
      has(/(?<![а-я])рис(?![а-я])/, n) &&
      !rejectAny(n, [
        "рисов",
        "мука",
        "молок",
        "уксус",
        "лапш",
        "бумаг",
        "батончик",
        "хруст",
        "шарик",
      ]),
  },
  {
    item: "Макароны",
    unit: "шт",
    category: "food",
    terms: ["макароны", "макарон"],
    catalogSlugs: ["224399-makarony_i_lapsha"],
    test: (n) =>
      (n.startsWith("макарон") || n.includes("макароны") || n.includes("спагетти")) &&
      !rejectAny(n, [
        "лапш",
        "рамён",
        "рамен",
        "доширак",
        "быстрого",
        "роллтон",
        "приправ",
        "соус",
      ]),
  },
  {
    item: "Мука",
    unit: "шт",
    category: "food",
    terms: ["мука"],
    catalogSlugs: ["225181-muka_i_vs_dlya_vypechki"],
    test: (n) => has(/(?<![а-я])мука/, n) && !rejectAny(n, ["корм", "блинчик"]),
  },
  {
    item: "Масло сливочное",
    unit: "шт",
    category: "food",
    terms: ["масло сливочное"],
    catalogSlugs: ["225245-yaica_maslo"],
    test: (n) =>
      n.includes("масло") &&
      n.includes("сливочн") &&
      n.startsWith("масло") &&
      !rejectAny(n, ["сыр", "шоколад", "крем", "спред", "облегчен"]),
  },
  {
    item: "Масло подсолнечное",
    unit: "шт",
    category: "food",
    terms: ["подсолнечное масло", "масло подсолнечное"],
    catalogSlugs: ["225448-maslo_rastitelnoe"],
    test: (n) => n.includes("подсолнечн") && n.includes("масло") && !n.includes("смесь"),
  },
  {
    item: "Сахар",
    unit: "кг",
    units: ["кг", "шт"],
    category: "food",
    terms: ["сахар"],
    catalogSlugs: ["224402-sahar_sol_specii"],
    test: (n) =>
      (n.includes("сахар-песок") || n.includes("сахар песок") || n.startsWith("сахар")) &&
      !rejectAny(n, [
        "кукуруз",
        "ванил",
        "пудр",
        "сироп",
        "заменител",
        "ват",
        "кубик",
        "рафинад",
        "тростник",
        "нерафин",
        "саше",
        "лимон",
        "кориц",
      ]) &&
      !tooSmallWeight(n, 400),
  },
  {
    item: "Чай",
    unit: "шт",
    category: "food",
    terms: ["чай"],
    catalogSlugs: ["225447-chai"],
    test: (n) =>
      n.includes("чай") &&
      !rejectAny(n, [
        "ice tea",
        "холодный",
        "напиток",
        "гриб",
        "чайник",
        "3в1",
        "3 в 1",
        "2в1",
        "2 в 1",
        "саше",
      ]) &&
      !n.startsWith("холодный") &&
      !tooSmallWeight(n, 20),
  },
  {
    item: "Картофель",
    unit: "кг",
    category: "food",
    terms: ["картофель"],
    catalogSlugs: ["225178-ovoshi"],
    test: (n) =>
      n.includes("картофель") &&
      !rejectAny(n, [
        "фри",
        "запеч",
        "отвар",
        "обжар",
        "пюре",
        "чипс",
        "батат",
        "крахмал",
        "драник",
        "суп",
        "салат",
        "пай",
        "по-деревен",
        "деревенск",
        "очищен",
        "вакуум",
      ]),
  },
  {
    item: "Лук",
    unit: "кг",
    category: "food",
    terms: ["лук"],
    catalogSlugs: ["225178-ovoshi"],
    test: (n) =>
      has(/(?<![а-я])лук(?![а-я])/, n) &&
      !rejectAny(n, [
        "зелён",
        "зелен",
        "порей",
        "сушен",
        "сушён",
        "жарен",
        "мариинован",
        "маринован",
        "очищен",
        "вакуум",
      ]),
  },
  {
    item: "Морковь",
    unit: "кг",
    category: "food",
    terms: ["морковь"],
    catalogSlugs: ["225178-ovoshi"],
    test: (n) =>
      n.includes("морковь") &&
      !rejectAny(n, [
        "морковча",
        "хот дог",
        "корейск",
        "салат",
        "сок",
        "по-корей",
        "очищен",
        "вакуум",
        "мини",
      ]),
  },
  {
    item: "Курица",
    unit: "кг",
    category: "food",
    terms: ["курица", "куриц"],
    catalogSlugs: ["225173-kurica_indeika"],
    test: (n) =>
      (n.includes("куриц") || n.includes("цыпл")) &&
      !rejectAny(n, [
        "приправ",
        "специ",
        "колбас",
        "сосиск",
        "копч",
        "соус",
        "лапш",
        "корм",
        "паштет",
        "наггет",
        "крылышк",
        "шашлык",
        "индейк",
        "плов",
        "суп",
        "готовое",
        "салат",
        "сотэ",
        "соте",
        "бефстроган",
        "желудк",
        "печенк",
        "сердеч",
      ]),
  },
  {
    item: "Говядина",
    unit: "кг",
    units: ["кг", "шт"],
    category: "food",
    terms: ["говядина", "фарш говяжий"],
    catalogSlugs: ["19907-myaso_steiki_farsh"],
    test: (n) =>
      (n.startsWith("говяд") ||
        n.startsWith("фарш") ||
        n.includes("фарш говяж") ||
        n.startsWith("мясо")) &&
      (n.includes("говядин") || n.includes("говяж")) &&
      !rejectAny(n, [
        "ветчин",
        "консерв",
        "тушен",
        "колбас",
        "паштет",
        "корм",
        "пельмен",
        "курица",
        "бульон",
        "лапш",
        "суп",
        "приправ",
        "пюре",
        "фунчоз",
        "детск",
        "ломтик",
        "снек",
        "вялен",
        "сосиск",
        "кошк",
        "собак",
        "whiskas",
        "стери",
        "рубец",
        "требух",
        "тушен",
        "тушён",
        "самса",
        "отварн",
        "тефтел",
        "котлет",
        "гуляш",
        "стейк",
        "карбонад",
        "студен",
        "сардель",
        "жир",
      ]) &&
      !tooSmallWeight(n, 300),
  },
  {
    item: "Сыр",
    unit: "шт",
    category: "food",
    terms: ["сыр"],
    catalogSlugs: ["20160-syr"],
    test: (n) =>
      n.startsWith("сыр") &&
      !rejectAny(n, [
        "лапш",
        "рамён",
        "рамен",
        "доширак",
        "cheese",
        "соус",
        "сырок",
        "творож",
        "чипс",
        "арахис",
        "снек",
        "сухарик",
        "плавлен",
      ]) &&
      !tooSmallWeight(n, 100),
  },
  {
    item: "Творог",
    unit: "шт",
    category: "food",
    terms: ["творог"],
    catalogSlugs: ["225446-kefir_tvorog_smetana"],
    test: (n) =>
      n.startsWith("творог") &&
      !rejectAny(n, ["сыр", "сырок", "запекан", "детск"]) &&
      !tooSmallWeight(n, 180),
  },
  {
    item: "Кефир",
    unit: "шт",
    category: "food",
    terms: ["кефир"],
    catalogSlugs: ["225446-kefir_tvorog_smetana"],
    test: (n) => n.includes("кефир") && !n.includes("биолакт") && !tooSmallVolume(n, 400),
  },
  {
    item: "Сметана",
    unit: "шт",
    category: "food",
    terms: ["сметана"],
    catalogSlugs: ["225446-kefir_tvorog_smetana"],
    test: (n) => n.includes("сметан") && !n.includes("соус"),
  },
  {
    item: "Гречка",
    unit: "шт",
    category: "food",
    terms: ["гречка", "гречневая"],
    catalogSlugs: ["224398-krupy_bobovye"],
    test: (n) =>
      (n.includes("гречк") || n.includes("гречнев")) && !rejectAny(n, ["чай", "мука", "хлебц"]),
  },
  {
    item: "Овсяные хлопья",
    unit: "шт",
    category: "food",
    terms: ["овсяные хлопья", "геркулес"],
    catalogSlugs: ["224398-krupy_bobovye", "224533-suhie_zavtraki"],
    test: (n) =>
      (n.includes("овсян") || n.includes("геркулес")) &&
      !rejectAny(n, [
        "печенье",
        "батончик",
        "печен",
        "мюсли батон",
        "молок",
        "каша",
        "б/п",
        "клубник",
      ]) &&
      !tooSmallWeight(n, 300),
  },
  {
    item: "Соль",
    unit: "шт",
    category: "food",
    terms: ["соль"],
    catalogSlugs: ["224402-sahar_sol_specii"],
    test: (n) =>
      has(/(?<![а-я])соль(?![а-я])/, n) && !rejectAny(n, ["фасол", "солен", "соус", "приправ"]),
  },
  {
    item: "Кофе",
    unit: "шт",
    category: "food",
    terms: ["кофе"],
    catalogSlugs: ["225172-kofe_i_kakao"],
    test: (n) =>
      n.startsWith("кофе") &&
      !rejectAny(n, [
        "шоколад",
        "конфет",
        "морожен",
        "3 в 1",
        "3в1",
        "2 в 1",
        "2в1",
        "напиток",
        "cold brew",
        "готовый",
        "саше",
        "порцион",
      ]) &&
      !tooSmallWeight(n, 50),
  },
  {
    item: "Вода",
    unit: "шт",
    category: "food",
    terms: ["вода"],
    catalogSlugs: ["20697-voda"],
    test: (n) =>
      (n.startsWith("вода") || n.includes("вода питьевая") || n.includes("питьевая вода")) &&
      !has(/(?<!не)газир/, n) &&
      !has(/(?<![а-я])газ(?![а-я])/, n) &&
      !rejectAny(n, [
        "сладк",
        "лимон",
        "минерал газ",
        "детск",
        "агуша",
        "персик",
        "яблок",
        "вкус",
        "аромат",
        "сок",
      ]) &&
      !tooSmallVolume(n, 500),
  },
  {
    item: "Тунец консервированный",
    unit: "шт",
    category: "food",
    terms: ["тунец"],
    catalogSlugs: ["20205-konservy_i_solenya"],
    test: (n) => n.includes("тунец") && !rejectAny(n, ["салат", "паштет", "корм"]),
  },
  {
    item: "Печенье",
    unit: "шт",
    category: "food",
    terms: ["печенье"],
    catalogSlugs: ["225042-pechene_vafli_pryaniki"],
    test: (n) =>
      n.includes("печенье") && !rejectAny(n, ["корм", "для собак"]) && !tooSmallWeight(n, 80),
  },
];

export function isBulkPack(nameLower: string): boolean {
  return has(/(?<![\d.,])([3-9]|\d{2,})([.,]\d+)?\s*кг/, nameLower);
}

export function matchesGroup(group: GroceryGroup, name: string): boolean {
  const nameLower = name.trim().toLowerCase();
  if (!nameLower || isBundleName(nameLower)) return false;
  if (group.unit === "шт" && isBulkPack(nameLower)) return false;
  return group.test(nameLower);
}

export function allowedUnits(group: GroceryGroup): string[] {
  return group.units ?? [group.unit];
}

export function unitCompatible(expected: string, actual: string | null | undefined): boolean {
  if (!actual) return expected === "шт";
  const unit = actual.trim().toLowerCase();
  if (expected === "кг") return unit === "кг" || unit === "kg";
  if (expected === "л") return unit === "л" || unit === "l" || unit === "шт";
  if (expected === "шт") return unit === "шт" || unit === "pcs" || unit === "уп" || unit === "";
  return unit === expected;
}

export function groupUnitCompatible(
  group: GroceryGroup,
  actual: string | null | undefined,
): boolean {
  return allowedUnits(group).some((unit) => unitCompatible(unit, actual));
}

export type ScoredProduct = {
  id: string;
  name: string;
  price: number;
  unit: string;
  available: boolean;
};

export function chooseCheapestMatch<T extends ScoredProduct>(
  products: T[],
  group: GroceryGroup,
): T | null {
  const candidates = products.filter(
    (product) =>
      product.available &&
      product.price > 0 &&
      groupUnitCompatible(group, product.unit) &&
      matchesGroup(group, product.name),
  );
  if (candidates.length === 0) return null;
  return candidates.reduce((best, product) => (product.price < best.price ? product : best));
}
