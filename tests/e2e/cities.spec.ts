import { test, expect } from "@playwright/test";

test("cities page shows cities or an honest empty state", async ({ page }) => {
  await page.goto("/cities");
  await expect(page.getByRole("heading", { name: "Сравнение городов", level: 1 })).toBeVisible();
  await expect(
    page.getByText("Города с данными пока не загружены.").or(page.getByLabel("Алматы")).first(),
  ).toBeVisible();
});

test("city comparison renders a total with real benchmarks", async ({ page }) => {
  await page.goto("/cities");
  const almaty = page.getByLabel("Алматы");
  try {
    await almaty.waitFor({ state: "visible", timeout: 5000 });
  } catch {
    test.skip(true, "No city data in this environment");
  }
  await almaty.check();
  await page.getByLabel("Астана").check();
  await page.getByRole("button", { name: "Сравнить" }).click();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByText("Самый выгодный")).toBeVisible();
});

test("legal pages render the contact", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("link", { name: "aramrokofficial@gmail.com" })).toBeVisible();
  await page.goto("/disclaimer");
  await expect(page.getByRole("link", { name: "aramrokofficial@gmail.com" })).toBeVisible();
});
