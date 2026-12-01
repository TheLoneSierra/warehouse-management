
import { test, expect, type Page } from "@playwright/test";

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

const users = {
  admin: {
    username: process.env.EVAL_ADMIN_USERNAME!,
    password: process.env.EVAL_ADMIN_PASSWORD!,
  },
  auditor: {
    username: process.env.EVAL_AUDITOR_USERNAME!,
    password: process.env.EVAL_AUDITOR_PASSWORD!,
  },
  technician: {
    username: process.env.EVAL_TECHNICIAN_USERNAME!,
    password: process.env.EVAL_TECHNICIAN_PASSWORD!,
  },
};

async function loginAs(
  page: Page,
  credentials: { username: string; password: string }
) {
  if (!credentials.username || !credentials.password) {
    throw new Error("Set the EVAL demo-user credentials before running role tests.");
  }

  await page.goto("/login");

  const inputs = page.locator("input");

  await inputs.nth(0).fill(credentials.username);
  await page.locator('input[type="password"]').fill(credentials.password);

  await page.getByRole("button", { name: /sign in|login/i }).click();

  await expect(page).not.toHaveURL(/login/, { timeout: 10000 });
}

test.describe("Warehouse Management - Role-based access", () => {
  test("TC-04: Admin can access all protected routes", async ({ page }) => {
    await loginAs(page, users.admin);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/dashboard/);

    await page.goto("/warehouse");
    await expect(page).toHaveURL(/warehouse/);

    await page.goto("/shuttle");
    await expect(page).toHaveURL(/shuttle/);

    await page.goto("/users");
    await expect(page).toHaveURL(/users/);
  });

  test("TC-05: Auditor cannot access user management", async ({ page }) => {
    await loginAs(page, users.auditor);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/dashboard/);

    await page.goto("/warehouse");
    await expect(page).toHaveURL(/warehouse/);

    await page.goto("/shuttle");
    await expect(page).toHaveURL(/shuttle/);

    await page.goto("/users");
    await expect(page).toHaveURL(/dashboard/);
  });

  test("TC-06: Technician is restricted to warehouse and shuttle", async ({ page }) => {
    await loginAs(page, users.technician);

    await page.goto("/warehouse");
    await expect(page).toHaveURL(/warehouse/);

    await page.goto("/shuttle");
    await expect(page).toHaveURL(/shuttle/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/warehouse/);

    await page.goto("/users");
    await expect(page).toHaveURL(/warehouse/);
  });
});
