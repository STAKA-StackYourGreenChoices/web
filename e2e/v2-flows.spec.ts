import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const API = "http://127.0.0.1:7171";
const brandId = "20000000-0000-4000-8000-000000000001";
test.describe.configure({ mode: "default" });
test.skip(!process.env.CONTRACT_TESTS, "Run with the isolated contract API fixture.");
async function signIn(context: BrowserContext, admin = false) {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const token = `${encode({ alg: "HS256" })}.${encode({ sub: admin ? "10000000-0000-4000-8000-000000000002" : "10000000-0000-4000-8000-000000000001", role: admin ? "ADMIN" : "USER", exp: Math.floor(Date.now() / 1000) + 3600 })}.fixture`;
  await context.addCookies([{ name: "staka_at", value: token, domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" }]);
}
async function checkA11y(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(result.violations.filter(item => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]);
}
test.beforeEach(async ({ request }) => { await request.post(`${API}/__reset`); });
test("account profile, export, preferences and password deletion", async ({ context, page }) => {
  await signIn(context); await page.goto("/account");
  await page.getByLabel("Your name", { exact: true }).fill("Maya Updated");
  await page.getByRole("button", { name: "Save name", exact: true }).click();
  await expect(page.getByText("Your name is saved.")).toBeVisible();
  const download = page.waitForEvent("download"); await page.getByRole("button", { name: "Download my data" }).click();
  expect((await download).suggestedFilename()).toBe("staka-data.json");
  await page.getByLabel("Email notifications", { exact: true }).uncheck();
  await page.getByRole("button", { name: "Save notification preferences" }).click();
  await expect(page.getByText("Notification preferences saved.")).toBeVisible();
  await checkA11y(page);
  await page.getByRole("button", { name: "Delete my account", exact: true }).click();
  const form = page.locator("form").filter({ has: page.getByLabel("Type DELETE to confirm") });
  await form.getByLabel("Current password").fill("Password123!");
  await form.getByLabel("Type DELETE to confirm").fill("DELETE");
  await form.getByRole("button", { name: "Permanently delete account" }).click();
  await expect(page).toHaveURL(/\/goodbye$/); expect((await context.cookies()).some(cookie => cookie.name === "staka_at")).toBe(false);
});
test("phone signup handles wrong codes, paste, name and resend countdown", async ({ page }) => {
  await page.goto("/login?next=/account"); await page.getByLabel("Phone number").fill("+919876543211");
  await page.getByRole("button", { name: "Send code", exact: true }).click();
  await expect(page.getByRole("button", { name: /Resend in/ })).toBeDisabled();
  for (let index = 1; index <= 6; index++) await page.getByLabel(`Code digit ${index}`, { exact: true }).fill("0");
  await page.getByRole("button", { name: "Verify code" }).click(); await expect(page.getByRole("alert").filter({ hasText: "Incorrect" })).toBeVisible();
  await page.getByLabel("Code digit 1", { exact: true }).fill("123456");
  await page.getByRole("button", { name: "Verify code" }).click();
  await page.getByLabel("Your name", { exact: true }).fill("Phone Shopper");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page).toHaveURL(/\/account$/); await expect(page.getByRole("button", { name: "Add an email" })).toBeVisible();
  await expect(page.getByText("Verify your email", { exact: true })).toHaveCount(0);
});
test("account deletion with a phone code", async ({ context, page }) => {
  await signIn(context); await page.goto("/account"); await page.getByRole("button", { name: "Delete my account", exact: true }).click();
  await page.getByRole("radio", { name: "Phone code" }).check(); await page.getByRole("button", { name: "Send deletion code" }).click();
  await page.getByLabel("Deletion code", { exact: true }).fill("123456"); await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await page.getByRole("button", { name: "Permanently delete account" }).click(); await expect(page).toHaveURL(/\/goodbye$/);
});
test("brand application, review, team invitations and isolation", async ({ context, page, request }) => {
  await signIn(context); await page.goto("/brand/apply");
  await page.getByLabel("Brand name", { exact: true }).fill("New Threads"); await page.getByLabel("Contact name").fill("Maya"); await page.getByLabel("Contact email").fill("maya@example.test");
  await page.getByLabel("Brand logo", { exact: true }).setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from([137,80,78,71]) });
  await page.getByLabel("Business document", { exact: true }).setInputFiles({ name: "proof.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 fixture") });
  await page.getByRole("button", { name: "Submit application" }).click(); await expect(page).toHaveURL(/\/brand\/status$/); await expect(page.getByText("Status: pending")).toBeVisible();
  await signIn(context, true); await page.goto(`/admin/brands/${brandId}`); await page.getByLabel("Reason for this decision").fill("Business details checked"); await page.getByRole("button", { name: "Save decision" }).click(); await expect(page.getByText("Review saved.")).toBeVisible();
  await signIn(context); await page.goto(`/brand/${brandId}/team`); await page.getByLabel("Teammate email").fill("member@example.test"); await page.getByRole("button", { name: "Create invitation" }).click(); await expect(page.getByLabel("Private invitation link")).toHaveValue(/\/brand\/invite\?token=/);
  await page.goto(`/brand/invite?token=${"a".repeat(64)}`); await page.getByRole("button", { name: "Accept invitation" }).click(); await expect(page).toHaveURL(/\/brand\/status$/);
  await page.goto("/brand/20000000-0000-4000-8000-000000000099"); await expect(page.getByText("404", { exact: true })).toBeVisible();
  await request.post(`${API}/__brand`, { data: { status: "SUSPENDED", reviewReason: "Review required" } }); await page.goto(`/brand/${brandId}/settings`); await expect(page.getByRole("button", { name: "Save brand settings" })).toHaveCount(0);
});
test("inbox, points and admin controls", async ({ context, page, request }) => {
  await signIn(context); await page.goto("/notifications"); await expect(page.getByText("Your piece is verified")).toBeVisible(); await page.getByRole("button", { name: "Mark all as read" }).click(); await expect(page.getByText("Unread", { exact: true })).toHaveCount(0);
  await page.goto("/rewards/history"); await expect(page.getByText("10 points", { exact: true })).toBeVisible(); await checkA11y(page);
  await signIn(context, true); await page.goto("/admin/rewards/rules"); await page.getByLabel("Points per action").fill("15"); await page.getByRole("button", { name: "Save rule", exact: true }).click(); await expect(page.getByText("Reward rule saved.")).toBeVisible();
  await page.goto("/admin/users?q=Maya"); await page.getByRole("button", { name: "Adjust points for Maya" }).click(); await page.getByLabel("Points to add or subtract").fill("5"); await page.getByLabel("Reason", { exact: true }).fill("Support correction"); await page.getByRole("button", { name: "Confirm adjustment" }).click(); await expect(page.getByText("Points adjustment saved and audited.")).toBeVisible();
  const state = await (await request.get(`${API}/__state`)).json(); expect(state.adjustments).toHaveLength(1);
  await page.getByRole("button", { name: "Close", exact: true }).click(); await page.getByRole("button", { name: "Adjust points for Maya" }).click(); await expect(page.getByLabel("Points to add or subtract")).toBeVisible();
});
test("new pages are accessible on phone and desktop", async ({ context, page }) => {
  await signIn(context);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/account", "/activity", "/notifications", "/rewards/history", "/brand/apply", `/brand/${brandId}/team`, `/brand/${brandId}/settings`, `/brand/${brandId}/analytics`]) {
      await page.goto(route); await checkA11y(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await page.screenshot({ path: `test-results/v2-${width}-${route.replaceAll("/", "-")}.png`, fullPage: true });
    }
  }
});
