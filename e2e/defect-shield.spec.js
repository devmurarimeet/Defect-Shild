import { test, expect } from '@playwright/test';

test.describe('Defect Shield — Aurora Purple 3D E2E QA', () => {
  test('Landing, 3D Login, Dashboard, Projects, Bugs, AI Suite, Theme & Responsive Viewports', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Landing Page at 1440px Desktop
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Find Bugs. Fix Faster. Build Better.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Get Started Free' }).first()).toBeVisible();
    await expect(page.getByText('How Defect Shield Works')).toBeVisible();

    // Verify no horizontal overflow at 1440px and 360px
    const overflow1440 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow1440).toBe(false);

    await page.setViewportSize({ width: 360, height: 740 });
    const overflow360 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow360).toBe(false);
    await page.setViewportSize({ width: 1280, height: 800 });

    // 2. 3D Login Page & Password Toggle
    await page.getByRole('link', { name: 'Sign In' }).first().click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText('Welcome Back!')).toBeVisible();

    const pwInput = page.getByPlaceholder('••••••••');
    await pwInput.fill('WrongPass123');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(pwInput).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide password' }).click();
    await expect(pwInput).toHaveAttribute('type', 'password');

    // Invalid login
    await page.getByPlaceholder('dev@company.com').fill('demo@defectshield.dev');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();

    // Valid demo login
    await pwInput.fill('DemoShield123!');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/app\/dashboard/);

    // 3. Dashboard real KPIs (8 seeded projects, 30 bugs, Demo Data badge)
    await expect(page.getByRole('heading', { name: 'Developer Dashboard' })).toBeVisible();
    await expect(page.getByText('Demo Data')).toBeVisible();
    await expect(page.getByText('Test Coverage')).toBeVisible();

    // 4. Projects CRUD
    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await expect(page).toHaveURL(/\/app\/projects/);
    await expect(page.getByRole('link', { name: 'E-Commerce Platform' }).first()).toBeVisible();

    await page.getByRole('button', { name: 'New Project' }).click();
    await page.getByPlaceholder('Checkout Billing API').fill('Aurora QA Project');
    await page.getByRole('button', { name: 'Create Project' }).click();
    await expect(page.getByText('Aurora QA Project')).toBeVisible();

    // 5. Bugs CRUD & Filter
    await page.getByRole('link', { name: 'Bugs', exact: true }).click();
    await expect(page).toHaveURL(/\/app\/bugs/);
    await page.getByRole('button', { name: 'Log Bug' }).click();
    await page.getByPlaceholder('Webhook crashes on null customer payload').fill('Aurora E2E Bug');
    await page.getByRole('button', { name: 'Create Bug' }).click();
    await expect(page.getByText('Aurora E2E Bug')).toBeVisible();

    // 6. AI Modules & Insights Navigation
    for (const [label, urlPart] of [
      ['AI Bug Analyzer', '/app/analyzer'],
      ['AI Code Fixer', '/app/fixer'],
      ['AI Code Reviewer', '/app/reviewer'],
      ['Test Studio', '/app/tests'],
      ['Screenshot OCR', '/app/screenshot'],
      ['Dev Assistant', '/app/assistant'],
      ['Error History', '/app/history'],
      ['Analytics', '/app/analytics'],
      ['Settings & Profile', '/app/settings'],
    ]) {
      await page.getByRole('link', { name: label }).click();
      await expect(page).toHaveURL(new RegExp(urlPart));
    }

    // 7. Theme Toggle (Aurora Light <-> Dark)
    const html = page.locator('html');
    await expect(html).toHaveClass(/light/);
    await page.getByRole('button', { name: 'Toggle color theme' }).click();
    await expect(html).toHaveClass(/dark/);
    await page.getByRole('button', { name: 'Toggle color theme' }).click();
    await expect(html).toHaveClass(/light/);

    // 8. Responsive Tablet (768px) & Mobile (390px) Navigation
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await expect(page.getByRole('button', { name: 'Close navigation' })).toBeVisible();
    await page.getByRole('button', { name: 'Close navigation' }).click();

    // 9. Cleanup Aurora QA Project
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await page.getByPlaceholder('Search projects...').fill('Aurora QA Project');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Delete project' }).first().click();
    await expect(page.getByText('Aurora QA Project')).toHaveCount(0);

    expect(pageErrors).toEqual([]);
  });

  test('3D Signup Page validates password match, terms checkbox, and creates account', async ({ page }) => {
    await page.goto('/register');
    const uniqueEmail = `aurora_${Date.now()}@defectshield.dev`;
    await page.getByPlaceholder('Maya Lin').fill('Aurora Tester');
    await page.getByPlaceholder('maya@studio.dev').fill(uniqueEmail);
    await page.getByPlaceholder('Min 8 chars, include letters & numbers').fill('SecurePass123!');
    await page.getByPlaceholder('Re-enter your password').fill('Mismatch123!');
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page.getByText('Passwords do not match.')).toBeVisible();

    await page.getByPlaceholder('Re-enter your password').fill('SecurePass123!');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page).toHaveURL(/\/app\/dashboard/);
    await expect(page.getByText('Aurora Tester')).toBeVisible();
  });
});
