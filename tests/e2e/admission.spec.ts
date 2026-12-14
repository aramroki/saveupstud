import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("submits ENT scores and shows results or an honest empty state", async ({ page }) => {
  await page.goto("/abiturient");
  await page.getByLabel("История Казахстана (0–20)").fill("20");
  await page.getByLabel("Математическая грамотность (0–10)").fill("10");
  await page.getByLabel("Грамотность чтения (0–10)").fill("10");
  await page.getByLabel("Профильный предмет 1 (0–50)").fill("50");
  await page.getByLabel("Профильный предмет 2 (0–50)").fill("50");
  await page.getByRole("button", { name: "Показать программы" }).click();

  await expect(page).toHaveURL(/\/abiturient\/results\?.*history=20/);
  await expect(
    page.getByText(
      "Ориентир по итогам 2026 года, не гарантия поступления. Правила приёма меняются, вузы могут устанавливать свои пороги.",
    ),
  ).toBeVisible();
  const loaded = page.getByText("Выше", { exact: true }).first();
  const empty = page.getByText("Данные не загружены", { exact: false });
  await expect(loaded.or(empty).first()).toBeVisible();
});

test("key pages have no serious accessibility violations", async ({ page }) => {
  test.setTimeout(120_000);
  for (const path of [
    "/",
    "/abiturient",
    "/abiturient/results",
    "/budget",
    "/budget/food",
    "/food",
    "/cities",
    "/about",
    "/privacy",
    "/disclaimer",
    "/no-such-page",
    "/favorites",
    "/compare",
  ]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    );
    expect(serious, `${path}: ${serious.map((item) => item.id).join(", ")}`).toEqual([]);
  }
});
