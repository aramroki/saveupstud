import { test, expect } from "@playwright/test";

test("cities page shows an honest empty state", async ({ page }) => {
  await page.goto("/cities");
  await expect(page.getByRole("heading", { name: "Сравнение городов", level: 1 })).toBeVisible();
  await expect(page.getByText("Города с данными пока не загружены.")).toBeVisible();
});

test("legal pages render the contact", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("link", { name: "aramrokofficial@gmail.com" })).toBeVisible();
  await page.goto("/disclaimer");
  await expect(page.getByRole("link", { name: "aramrokofficial@gmail.com" })).toBeVisible();
});
