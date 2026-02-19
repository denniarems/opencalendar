import { test, expect } from "@playwright/test";

test.describe("Auth Flow", () => {
  test("should load the sign in page", async ({ page }) => {
    await page.goto("/auth/sign-in");
    await expect(page.getByText("Welcome Back")).toBeVisible();
  });

  test("should show validation errors for empty form submission", async ({ page }) => {
    await page.goto("/auth/sign-in");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.getByText(/invalid email/i)).toBeVisible();
  });

  test("should navigate to sign up page", async ({ page }) => {
    await page.goto("/auth/sign-in");
    await page.getByRole("link", { name: /sign up/i }).click();
    await expect(page).toHaveURL(/sign-up/);
  });
});

test.describe("Dashboard", () => {
  test("should require authentication to access dashboard", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/sign-in/);
  });
});

test.describe("Public Booking Page", () => {
  test("should show 404 for non-existent user", async ({ page }) => {
    await page.goto("/nonexistent-user");
    await expect(page.getByText(/not found/i)).toBeVisible();
  });
});
