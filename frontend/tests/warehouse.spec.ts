
import { test, expect } from "@playwright/test";

test.describe("Warehouse Management - Authentication", () => {
  test("TC-01: Unauthenticated user should be redirected to login", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/login/);
  });

  test("TC-02: Login page should display required fields", async ({ page }) => {
    await page.goto("/login");

    await expect(
      page.getByRole("button", { name: /sign in|login/i })
    ).toBeVisible();

    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("TC-03: Invalid credentials should show an error", async ({ page }) => {
    await page.goto("/login");

    const inputs = page.locator("input");

    await inputs.nth(0).fill("invalid_user");
    await page.locator('input[type="password"]').fill("WrongPassword123!");

    await page.getByRole("button", { name: /sign in|login/i }).click();

    await expect(
      page.getByText(/invalid|failed|incorrect|error/i)
    ).toBeVisible({
      timeout: 10000,
    });
  });
});
