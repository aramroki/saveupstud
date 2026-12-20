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

test("results with match labels have no serious accessibility violations", async ({ page }) => {
  await page.goto(
    "/abiturient/results?history=20&mathLiteracy=10&readingLiteracy=10&profileA=50&profileB=50",
  );
  const near = page.getByText("Близко", { exact: true }).first();
  const empty = page.getByText("Данные не загружены", { exact: false });
  await expect(near.or(empty).first()).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const serious = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(serious.map((item) => item.id)).toEqual([]);
});

test("unknown programme and university pages are not indexable", async ({ page }) => {
  for (const path of ["/program/ZZZ", "/universities/001"]) {
    const response = await page.goto(path);
    const noDb = page.getByText("Данные не загружены", { exact: false });
    if (await noDb.isVisible().catch(() => false)) {
      test.skip(true, "No database in this environment");
    }
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Страница не найдена" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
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
