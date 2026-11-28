import { test, expect } from '@playwright/test';

test.describe('Defect Shield — Full End-to-End Browser QA', () => {
  test('Landing page, Auth, Projects, Bugs, AI Modules, History, Analytics, Settings, Theme & Mobile Nav', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Landing Page
    await page.goto('/');
    await expect(page.getByText('Debug Smarter. Build Better. Ship with Confidence.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Start Debugging' }).first()).toBeVisible();

    // Test FAQ accordion
    await page.getByText('Is my analysis history saved?').click();
    await expect(page.getByText('Every bug analysis, code fix, review, test suite')).toBeVisible();

    // 2. Login Page & Error Handling
    await page.getByRole('link', { name: 'Sign In' }).first().click();
    await expect(page).toHaveURL(/\/login/);

    // Invalid login shows ErrorBanner
    await page.getByPlaceholder('dev@company.com').fill('demo@defectshield.dev');
    await page.getByPlaceholder('••••••••').fill('WrongPass123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();

    // Valid demo login
    await page.getByPlaceholder('••••••••').fill('DemoShield123!');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/app\/dashboard/);

    // 3. Dashboard real KPIs
    await expect(page.getByRole('heading', { name: 'Developer Dashboard' })).toBeVisible();
    await expect(page.getByText('Total Projects')).toBeVisible();
    await expect(page.getByText('50%')).toBeVisible();

    // 4. Projects: List, Create, Edit, Search, Delete
    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await expect(page).toHaveURL(/\/app\/projects/);
    await expect(page.getByText('Checkout Billing API')).toBeVisible();

    await page.getByRole('button', { name: 'New Project' }).click();
    await page.getByPlaceholder('Checkout Billing API').fill('Playwright QA Project');
    await page.getByRole('button', { name: 'Create Project' }).click();
    await expect(page.getByText('Playwright QA Project')).toBeVisible();

    // Search & Edit project
    await page.getByPlaceholder('Search projects...').fill('Playwright QA Project');
    await page.getByRole('button', { name: 'Edit project' }).first().click();
    await page.getByPlaceholder('Checkout Billing API').fill('Playwright QA Project Edited');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Playwright QA Project Edited')).toBeVisible();
    await page.getByPlaceholder('Search projects...').fill('');

    // 5. Bugs: Create, Filter, Status Update
    await page.getByRole('link', { name: 'Bugs', exact: true }).click();
    await expect(page).toHaveURL(/\/app\/bugs/);
    await page.getByRole('button', { name: 'Log Bug' }).click();
    await page.getByPlaceholder('Webhook crashes on null customer payload').fill('Playwright E2E Bug');
    await page.getByRole('button', { name: 'Create Bug' }).click();
    await expect(page.getByText('Playwright E2E Bug')).toBeVisible();

    // Search bug
    await page.getByPlaceholder('Search title or error...').fill('Playwright E2E Bug');
    await expect(page.getByText('Playwright E2E Bug')).toBeVisible();

    // Change status to Fixed
    const bugRow = page.locator('tr', { hasText: 'Playwright E2E Bug' });
    await bugRow.locator('select').selectOption('Fixed');
    await expect(bugRow.locator('select')).toHaveValue('Fixed');

    // Clear search
    await page.getByPlaceholder('Search title or error...').fill('');

    // 6. AI Modules & Clean Missing-Key Handling
    await page.getByRole('link', { name: 'AI Bug Analyzer' }).click();
    await expect(page).toHaveURL(/\/app\/analyzer/);
    await page.getByPlaceholder('TypeError on webhook customer lookup').fill('Null Check Error');
    await page.getByPlaceholder("TypeError: Cannot read properties of undefined (reading 'id')").fill('Cannot read id');
    await page.getByRole('button', { name: 'Run Root Cause Analysis' }).click();
    await expect(page.getByText(/GEMINI_API_KEY is not configured/i)).toBeVisible();

    for (const [label, urlPart] of [
      ['AI Code Fixer', '/app/fixer'],
      ['AI Code Reviewer', '/app/reviewer'],
      ['Test Generator', '/app/tests'],
      ['Screenshot OCR', '/app/screenshot'],
      ['Dev Assistant', '/app/assistant'],
      ['Error History', '/app/history'],
      ['Analytics', '/app/analytics'],
      ['Settings', '/app/settings'],
    ]) {
      await page.getByRole('link', { name: label }).click();
      await expect(page).toHaveURL(new RegExp(urlPart));
    }

    // 7. Theme Switching
    const html = page.locator('html');
    await expect(html).toHaveClass(/dark/);
    await page.getByRole('button', { name: 'Toggle color theme' }).click();
    await expect(html).toHaveClass(/light/);
    await page.getByRole('button', { name: 'Toggle color theme' }).click();
    await expect(html).toHaveClass(/dark/);

    // 8. Responsive Mobile Navigation Drawer
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await expect(page.getByRole('button', { name: 'Close navigation' })).toBeVisible();
    await page.getByRole('button', { name: 'Close navigation' }).click();

    // 9. Cleanup QA project
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await page.getByPlaceholder('Search projects...').fill('Playwright QA Project Edited');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Delete project' }).first().click();
    await expect(page.getByText('Playwright QA Project Edited')).toHaveCount(0);

    expect(pageErrors).toEqual([]);
  });

  test('Registration page validates and creates a new user account', async ({ page }) => {
    await page.goto('/register');
    const uniqueEmail = `e2e_${Date.now()}@defectshield.dev`;
    await page.getByPlaceholder('Maya Lin').fill('E2E Tester');
    await page.getByPlaceholder('maya@studio.dev').fill(uniqueEmail);
    await page.getByPlaceholder('Min 8 chars, include letters & numbers').fill('SecurePass123');
    await page.getByRole('button', { name: 'Start Debugging' }).click();
    await expect(page).toHaveURL(/\/app\/dashboard/);
    await expect(page.getByText('E2E Tester')).toBeVisible();
  });
});
