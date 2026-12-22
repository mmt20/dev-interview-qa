import { expect, test } from '@playwright/test';

test.describe('Core app flows, RTL fallback, diagrams, flashcards, and lazy loading', () => {
  test('theme toggle persists across reload and LocaleSwitcher preserves exact route', async ({
    page,
  }) => {
    await page.goto('/en/frontend/javascript/closure');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.getByRole('button', { name: /toggle color theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.getByRole('link', { name: 'AR', exact: true }).click();
    await expect(page).toHaveURL(/\/ar\/frontend\/javascript\/closure$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('interactive diagram steps switch cleanly and respect prefers-reduced-motion', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/en/frontend/javascript/closure');

    // Starts paused when reduced motion is requested
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();

    const step2 = page.locator('.dgc').nth(1);
    await step2.click();
    await expect(step2).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('.dgx b')).toContainText('2.');
    await context.close();
  });

  test('Arabic fallback route renders RTL chrome, status banner, scoped EN article, and noindex', async ({
    page,
  }) => {
    await page.goto('/ar/backend/databases-storage/btree-indexing-and-query-plans');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    const banner = page.locator('[role="status"]');
    await expect(banner).toBeVisible();
    await expect(banner.locator('a[href*="filename=ar.mdx"]')).toBeVisible();

    await expect(page.locator('article.mdx-prose')).toHaveAttribute('lang', 'en');
    await expect(page.locator('article.mdx-prose')).toHaveAttribute('dir', 'ltr');

    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });

  test('progress persists across reloads and flashcards keyboard flow works', async ({ page }) => {
    await page.goto('/en/frontend/javascript/closure');
    const markBtn = page.getByRole('button', { name: /mark as learned/i });
    await markBtn.click();
    await expect(page.getByRole('button', { name: /learned/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.reload();
    await expect(page.getByRole('button', { name: /learned/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.goto('/en/flashcards');
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: /\[2\] know it/i })).toBeVisible();
    await page.keyboard.press('2');
    await expect(page.getByText(/card 2 \/ 154/i)).toBeVisible();
  });

  test('search index loads strictly on demand when Command Palette opens', async ({ page }) => {
    const requestedUrls: string[] = [];
    page.on('request', (req) => requestedUrls.push(req.url()));

    await page.goto('/en', { waitUntil: 'networkidle' });
    expect(requestedUrls.some((u) => u.includes('search-index.en.json'))).toBe(false);

    await page.keyboard.press('Control+k');
    const input = page.getByRole('searchbox');
    await expect(input).toBeVisible();
    await input.fill('Closure');
    await expect(page.getByRole('option', { name: /closure/i }).first()).toBeVisible();
    expect(requestedUrls.some((u) => u.includes('search-index.en.json'))).toBe(true);
  });

  test('has zero horizontal overflow at desktop and mobile viewports', async ({ browser }) => {
    for (const vp of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      for (const route of ['/en', '/ar/frontend/javascript/closure', '/en/flashcards']) {
        await page.goto(route, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflow, `${route} overflow at ${vp.width}x${vp.height}`).toBe(false);
      }
      await ctx.close();
    }
  });
});
