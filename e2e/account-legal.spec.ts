import { test, expect } from "@playwright/test";
test("legal notices are public and account settings require sign-in", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "Privacy at STAKA" })).toBeVisible();
  await expect(page.getByText(/staka_aid/)).toBeVisible();
  await page.getByRole("link", { name: "Terms", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Using STAKA" })).toBeVisible();
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login\?next=%2Faccount/);
});
