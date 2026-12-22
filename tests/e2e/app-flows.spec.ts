import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

function readRouteScriptBundles(routeHtmlPath: string): {
  html: string;
  fontPreloads: string[];
  combinedJs: string;
} {
  const html = fs.readFileSync(routeHtmlPath, 'utf8');
  const fontPreloads = [...html.matchAll(/<link[^>]+rel="preload"[^>]+as="font"[^>]*>/g)].map(
    (m) => m[0],
  );
  const srcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1] ?? '');
  let combinedJs = '';
  for (const src of srcs) {
    if (!src.startsWith('/_next/')) continue;
    const rel = src.replace(/^\/_next\//, '.next/');
    if (fs.existsSync(rel)) {
      combinedJs += fs.readFileSync(rel, 'utf8');
    }
  }
  return { html, fontPreloads, combinedJs };
}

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
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog).not.toHaveAttribute('role');
    await expect(dialog).not.toHaveAttribute('aria-modal');

    const input = page.getByRole('searchbox');
    await expect(input).toBeVisible();
    await input.fill('Closure');
    await expect(page.getByRole('option', { name: /closure/i }).first()).toBeVisible();
    expect(requestedUrls.some((u) => u.includes('search-index.en.json'))).toBe(true);

    // Native <input type="search"> clears non-empty text on first Escape, then closes dialog on second Escape
    await page.keyboard.press('Escape');
    await expect(input).toHaveValue('');
    await expect(page.locator('dialog[open]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);

    // Backdrop click light-dismisses native modal dialog
    await page.keyboard.press('Control+k');
    await expect(page.locator('dialog[open]')).toBeVisible();
    await page.mouse.click(10, 10);
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });

  test('BackupModal opens as native dialog and color-scheme tracks data-theme', async ({
    page,
  }) => {
    await page.goto('/en');
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
      'content',
      'dark light',
    );
    const darkScheme = await page.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme,
    );
    expect(darkScheme).toBe('dark');

    await page.getByRole('button', { name: /toggle color theme/i }).click();
    const lightScheme = await page.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme,
    );
    expect(lightScheme).toBe('light');

    await page.getByRole('button', { name: /progress backup/i }).click();
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog).not.toHaveAttribute('role');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });

  test('keeps Zod, Arabic fonts, and Mermaid runtime out of unnecessary bundles', () => {
    const root = process.cwd();
    const home = readRouteScriptBundles(path.join(root, '.next/server/app/en.html'));
    expect(home.fontPreloads.length).toBeLessThanOrEqual(2);
    expect(home.combinedJs).not.toContain('ZodError');

    const flashcards = readRouteScriptBundles(
      path.join(root, '.next/server/app/en/flashcards.html'),
    );
    expect(flashcards.fontPreloads.length).toBeLessThanOrEqual(2);
    expect(flashcards.combinedJs).not.toContain('ZodError');

    const nonDiagram = readRouteScriptBundles(
      path.join(root, '.next/server/app/en/frontend/javascript/hoisting.html'),
    );
    expect(nonDiagram.fontPreloads.length).toBeLessThanOrEqual(2);
    expect(nonDiagram.combinedJs).not.toContain('ZodError');
    expect(nonDiagram.combinedJs).not.toContain('mermaidAPI');
    expect(nonDiagram.html).not.toContain('class="dg"');

    const withDiagram = readRouteScriptBundles(
      path.join(root, '.next/server/app/en/frontend/javascript/closure.html'),
    );
    expect(withDiagram.combinedJs).not.toContain('mermaidAPI');
    expect(withDiagram.html).toContain('class="dg"');

    const chunksDir = path.join(root, '.next/static/chunks');
    const chunks = fs
      .readdirSync(chunksDir)
      .filter((name) => name.endsWith('.js'))
      .map((name) => fs.readFileSync(path.join(chunksDir, name), 'utf8'));

    const paletteChunk = chunks.find((src) => src.includes('search-index.'));
    expect(paletteChunk).toBeDefined();
    expect(paletteChunk).not.toContain('ZodError');

    const backupChunk = chunks.find((src) => src.includes('interview-qa-progress-'));
    expect(backupChunk).toBeDefined();
    expect(backupChunk).toContain('ZodError');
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
