import { test, expect } from "@playwright/test";

const favorites = [
  {
    university_code: "141",
    gop_code: "B016",
    year: 2026,
    universityName: "АБУ",
    gopName: "Психология",
    minScore: 108,
  },
  {
    university_code: "142",
    gop_code: "B018",
    year: 2026,
    universityName: "КазНУ",
    gopName: "Право",
    minScore: 95,
  },
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript((items) => {
    window.localStorage.setItem("abiturient-kz:favorites:v1", JSON.stringify(items));
    window.localStorage.setItem(
      "abiturient-kz:compare:v1",
      JSON.stringify(items.map((item) => `${item.university_code}:${item.gop_code}`)),
    );
  }, favorites);
});

test("favourites and comparison render saved programmes", async ({ page }) => {
  await page.goto("/favorites");
  await expect(page.getByText("Психология")).toBeVisible();
  await expect(page.getByText("Право")).toBeVisible();

  await page.getByRole("link", { name: "Сравнить выбранные" }).click();
  await expect(page).toHaveURL(/\/compare/);
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByRole("cell", { name: "108" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "95" })).toBeVisible();
});
