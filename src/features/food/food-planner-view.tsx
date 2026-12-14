"use client";

import * as Checkbox from "@radix-ui/react-checkbox";
import * as Label from "@radix-ui/react-label";
import { useEffect, useState } from "react";
import { useMessages } from "@/lib/i18n-client";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatKzt } from "@/features/budget/money";
import { readCityId, writeCityId } from "@/features/budget/storage";
import type { CityView, PriceView } from "@/features/budget/types";
import { parseAssistantRequest } from "./assistant";
import { DIET_TAGS, EQUIPMENT_OPTIONS } from "./config";

import type {
  DietTag,
  EquipmentOption,
  PlanResult,
  PlannerInput,
  Recipe,
  StoreMode,
} from "./types";

const DIET_LABEL_KEYS = {
  "без мяса": "noMeat",
  вегетарианское: "vegetarian",
  "без молочного": "dairyFree",
  халяль: "halal",
} as const;

const EQUIPMENT_LABEL_KEYS = {
  плита: "stove",
  чайник: "kettle",
  микроволновка: "microwave",
} as const;

type Form = {
  people: string;
  days: string;
  mealsPerDay: string;
  budgetKzt: string;
  maxPrepMinutes: string;
  exclusions: string;
  seed: string;
  mode: StoreMode;
};

const initialForm: Form = {
  people: "2",
  days: "7",
  mealsPerDay: "3",
  budgetKzt: "",
  maxPrepMinutes: "",
  exclusions: "",
  seed: "1",
  mode: "one-store",
};

export function FoodPlannerView({
  recipes,
  prices,
  cities,
}: {
  recipes: Recipe[];
  prices: PriceView[];
  cities: CityView[];
}) {
  const messages = useMessages();
  const m = messages.food;
  const [form, setForm] = useState<Form>(initialForm);
  const [dietTags, setDietTags] = useState<DietTag[]>([]);
  const [equipment, setEquipment] = useState<EquipmentOption[]>([]);
  const [cityId, setCityId] = useState<number | null>(null);
  const [plan, setPlan] = useState<PlanResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [assistantText, setAssistantText] = useState("");
  const [assistantAnswer, setAssistantAnswer] = useState<string | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- localStorage and URL are external stores; hydrate after mount. */
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("city");
    const parsed = fromUrl === null ? readCityId() : Number(fromUrl);
    setCityId(Number.isFinite(parsed) ? parsed : null);
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!loaded) return <p>{messages.common.loading}</p>;

  const cityPrices = prices.filter((price) => price.storeCityId === cityId);
  const hasData = recipes.length > 0 && cityPrices.length > 0;
  const input: PlannerInput = {
    people: Number(form.people) || 1,
    days: Number(form.days) || 1,
    mealsPerDay: Number(form.mealsPerDay) || 2,
    budgetKzt: form.budgetKzt,
    dietTags,
    equipment,
    maxPrepMinutes: form.maxPrepMinutes.trim() === "" ? null : Number(form.maxPrepMinutes),
    exclusions: form.exclusions
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
    mode: form.mode,
    seed: Number(form.seed) || 1,
    cityId,
  };

  function toggle<T>(current: T[], value: T): T[] {
    return current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
  }

  function changeCity(id: number) {
    setCityId(id);
    writeCityId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("city", String(id));
    window.history.replaceState({}, "", url.toString());
    setPlan(null);
  }

  async function askSeivi() {
    const parsed = parseAssistantRequest(assistantText);
    if (!parsed.recognized) {
      setAssistantAnswer(m.assistant.help);
      return;
    }
    const nextForm: Form = {
      ...form,
      people: parsed.people !== undefined ? String(parsed.people) : form.people,
      days: parsed.days !== undefined ? String(parsed.days) : form.days,
      mealsPerDay: parsed.mealsPerDay !== undefined ? String(parsed.mealsPerDay) : form.mealsPerDay,
      budgetKzt: parsed.budgetKzt ?? form.budgetKzt,
      exclusions:
        parsed.exclusions.length > 0
          ? [
              ...form.exclusions
                .split(",")
                .map((v) => v.trim())
                .filter(Boolean),
              ...parsed.exclusions,
            ].join(", ")
          : form.exclusions,
      mode: parsed.mode ?? form.mode,
    };
    const nextDiet = parsed.dietTags.length > 0 ? parsed.dietTags : dietTags;
    const nextEquipment = parsed.equipment.length > 0 ? parsed.equipment : equipment;
    setForm(nextForm);
    setDietTags(nextDiet);
    setEquipment(nextEquipment);

    if (!hasData) {
      setPlan(null);
      setAssistantAnswer(m.assistant.noData);
      return;
    }

    const nextInput: PlannerInput = {
      people: Number(nextForm.people) || 1,
      days: Number(nextForm.days) || 1,
      mealsPerDay: Number(nextForm.mealsPerDay) || 2,
      budgetKzt: nextForm.budgetKzt,
      dietTags: nextDiet,
      equipment: nextEquipment,
      maxPrepMinutes:
        nextForm.maxPrepMinutes.trim() === "" ? null : Number(nextForm.maxPrepMinutes),
      exclusions: nextForm.exclusions
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      mode: nextForm.mode,
      seed: Number(nextForm.seed) || 1,
      cityId,
    };
    const { generatePlan } = await import("./planner");
    const nextPlan = generatePlan(nextInput, recipes, cityPrices);
    setPlan(nextPlan);
    const stores = [...new Set(nextPlan.meals.flatMap((meal) => meal.storeNames))].length;
    const summary = m.assistant.summary
      .replace("{total}", formatKzt(nextPlan.totalTiyn))
      .replace("{people}", String(nextInput.people))
      .replace("{days}", String(nextInput.days))
      .replace("{stores}", String(stores));
    const budgetLine =
      nextPlan.budgetTiyn === null || nextPlan.budgetTiyn === 0
        ? ""
        : nextPlan.withinBudget
          ? ` ${m.assistant.within}`
          : ` ${m.assistant.over}`;
    setAssistantAnswer(`${m.assistant.understood} ${summary}${budgetLine}`);
  }

  function text(): string {
    if (!plan) return "";
    const lines = [
      m.shopping,
      ...plan.shopping.map(
        (line) =>
          `${line.storeName}: ${line.itemName} — ${line.quantity} ${line.unit} — ${formatKzt(line.costTiyn)}`,
      ),
      `${m.total}: ${formatKzt(plan.totalTiyn)}`,
    ];
    return lines.join("\n");
  }

  return (
    <div className="flex flex-col gap-8">
      <section
        aria-label={m.assistant.title}
        className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 flex-col gap-3">
          <Label.Root htmlFor="assistant-question" className="text-sm font-medium">
            {m.assistant.title}
          </Label.Root>
          <div className="flex flex-wrap gap-2">
            <input
              id="assistant-question"
              value={assistantText}
              placeholder={m.assistant.placeholder}
              onChange={(event) => setAssistantText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") askSeivi();
              }}
              className="min-h-11 min-w-64 flex-1 rounded-md border border-line bg-bg px-3 py-2 text-base"
            />
            <Button onClick={askSeivi}>{m.assistant.ask}</Button>
          </div>
          {assistantAnswer && (
            <p className="text-sm text-muted" role="status">
              {assistantAnswer}
            </p>
          )}
        </div>
      </section>
      <div className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="food-city" className="text-sm font-medium">
              {m.city}
            </Label.Root>
            <select
              id="food-city"
              value={cityId ?? ""}
              onChange={(event) => changeCity(Number(event.target.value))}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            >
              <option value="">—</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="people" className="text-sm font-medium">
              {m.people}
            </Label.Root>
            <input
              id="people"
              type="number"
              min={1}
              max={10}
              value={form.people}
              onChange={(event) => setForm({ ...form, people: event.target.value })}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="days" className="text-sm font-medium">
              {m.days}
            </Label.Root>
            <input
              id="days"
              type="number"
              min={1}
              max={31}
              value={form.days}
              onChange={(event) => setForm({ ...form, days: event.target.value })}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="meals" className="text-sm font-medium">
              {m.meals}
            </Label.Root>
            <input
              id="meals"
              type="number"
              min={2}
              max={4}
              value={form.mealsPerDay}
              onChange={(event) => setForm({ ...form, mealsPerDay: event.target.value })}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="budget" className="text-sm font-medium">
              {m.budget}
            </Label.Root>
            <input
              id="budget"
              type="number"
              min={0}
              value={form.budgetKzt}
              onChange={(event) => setForm({ ...form, budgetKzt: event.target.value })}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="prep" className="text-sm font-medium">
              {m.maxPrep}
            </Label.Root>
            <input
              id="prep"
              type="number"
              min={1}
              value={form.maxPrepMinutes}
              onChange={(event) => setForm({ ...form, maxPrepMinutes: event.target.value })}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="exclusions" className="text-sm font-medium">
              {m.exclusions}
            </Label.Root>
            <input
              id="exclusions"
              value={form.exclusions}
              onChange={(event) => setForm({ ...form, exclusions: event.target.value })}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="seed" className="text-sm font-medium">
              {m.seed}
            </Label.Root>
            <input
              id="seed"
              type="number"
              min={1}
              value={form.seed}
              onChange={(event) => setForm({ ...form, seed: event.target.value })}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label.Root htmlFor="mode" className="text-sm font-medium">
              {m.mode}
            </Label.Root>
            <select
              id="mode"
              value={form.mode}
              onChange={(event) => setForm({ ...form, mode: event.target.value as StoreMode })}
              className="min-h-11 rounded-md border border-line bg-bg px-3"
            >
              <option value="one-store">{m.oneStore}</option>
              <option value="up-to-3-stores">{m.upTo3}</option>
            </select>
          </div>
        </div>

        <fieldset className="flex flex-wrap gap-4">
          <legend className="text-sm font-medium">{m.dietTags}</legend>
          {DIET_TAGS.map((tag) => {
            const id = `diet-${tag}`;
            return (
              <span key={tag} className="flex items-center gap-2">
                <Checkbox.Root
                  id={id}
                  checked={dietTags.includes(tag)}
                  onCheckedChange={() => setDietTags((current) => toggle(current, tag))}
                  className="flex size-6 items-center justify-center rounded-sm border border-line data-[state=checked]:bg-accent"
                >
                  <Checkbox.Indicator aria-hidden="true" className="text-accent-contrast">
                    ✓
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <Label.Root htmlFor={id} className="text-sm">
                  {messages.food.dietLabels[DIET_LABEL_KEYS[tag]]}
                </Label.Root>
              </span>
            );
          })}
        </fieldset>

        <fieldset className="flex flex-wrap gap-4">
          <legend className="text-sm font-medium">{m.equipment}</legend>
          {EQUIPMENT_OPTIONS.map((tool) => {
            const id = `equipment-${tool}`;
            return (
              <span key={tool} className="flex items-center gap-2">
                <Checkbox.Root
                  id={id}
                  checked={equipment.includes(tool)}
                  onCheckedChange={() => setEquipment((current) => toggle(current, tool))}
                  className="flex size-6 items-center justify-center rounded-sm border border-line data-[state=checked]:bg-accent"
                >
                  <Checkbox.Indicator aria-hidden="true" className="text-accent-contrast">
                    ✓
                  </Checkbox.Indicator>
                </Checkbox.Root>
                <Label.Root htmlFor={id} className="text-sm">
                  {messages.food.equipmentLabels[EQUIPMENT_LABEL_KEYS[tool]]}
                </Label.Root>
              </span>
            );
          })}
        </fieldset>

        <Button
          onClick={async () => {
            const { generatePlan } = await import("./planner");
            setPlan(generatePlan(input, recipes, cityPrices));
          }}
        >
          {m.generate}
        </Button>
      </div>

      {!hasData ? (
        <EmptyState title={m.title} description={m.empty} />
      ) : (
        plan && (
          <div className="flex flex-col gap-6">
            {plan.missing.length > 0 && (
              <p className="rounded-md border border-line bg-surface p-3 text-sm text-muted">
                {m.missing.replace("{items}", plan.missing.join(", "))}
              </p>
            )}
            <section>
              <h2 className="text-lg font-semibold">{m.menu}</h2>
              <ol className="mt-3 flex flex-col gap-4">
                {plan.meals.map((meal, index) => (
                  <li
                    key={`${meal.day}-${meal.mealType}-${index}`}
                    className="rounded-md border border-line bg-surface p-4"
                  >
                    <p className="text-sm font-medium">
                      {m.day} {meal.day + 1} · {m.mealTypes[meal.mealType]}
                    </p>
                    <p className="mt-1 text-sm">{meal.recipeName}</p>
                    <p className="mt-1 text-xs text-muted">
                      {formatKzt(meal.servingCostTiyn)} · {meal.storeNames.join(", ")}
                    </p>
                    <div className="mt-2">
                      <Button
                        variant="secondary"
                        onClick={async () => {
                          const { replaceMeal } = await import("./planner");
                          const next = replaceMeal(plan, index, input, recipes, cityPrices);
                          setPlan(next);
                        }}
                      >
                        {m.replace}
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-4">
                <Button
                  variant="secondary"
                  onClick={async () => {
                    const { generatePlan } = await import("./planner");
                    const nextSeed = Number(form.seed) + 1;
                    setForm({ ...form, seed: String(nextSeed) });
                    setPlan(generatePlan({ ...input, seed: nextSeed }, recipes, cityPrices));
                  }}
                >
                  {m.rebuild}
                </Button>
              </div>
            </section>

            <section className="rounded-lg border border-line bg-surface p-5">
              <h2 className="text-lg font-semibold">{m.shopping}</h2>
              <p className="mt-1 text-sm text-muted">{m.packNote}</p>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {plan.shopping.map((line) => (
                  <li key={`${line.itemName}-${line.storeName}`}>
                    {line.storeName}: {line.itemName} — {line.quantity} {line.unit} —{" "}
                    {formatKzt(line.costTiyn)}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(text());
                      setStatus(m.copy);
                    } catch {
                      setStatus(messages.common.error);
                    }
                  }}
                >
                  {m.copy}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    const blob = new Blob([text()], { type: "text/plain;charset=utf-8" });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = "food-shopping.txt";
                    link.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  {m.download}
                </Button>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted">{m.total}</p>
                <p className="text-lg font-semibold">{formatKzt(plan.totalTiyn)}</p>
              </div>
              <div>
                <p className="text-sm text-muted">{m.perPerson}</p>
                <p className="text-lg font-semibold">{formatKzt(plan.perPersonTiyn)}</p>
              </div>
              <div>
                <p className="text-sm text-muted">{m.perDay}</p>
                <p className="text-lg font-semibold">{formatKzt(plan.perDayTiyn)}</p>
              </div>
            </section>
            {plan.budgetTiyn !== null && (
              <p className="text-sm">
                {m.budgetCompare}: {formatKzt(plan.budgetTiyn)} —{" "}
                {plan.withinBudget ? m.within : m.over}
              </p>
            )}
            {status && (
              <p className="text-sm text-muted" role="status">
                {status}
              </p>
            )}
            <p className="text-sm text-muted">{m.disclaimer}</p>
          </div>
        )
      )}
    </div>
  );
}
