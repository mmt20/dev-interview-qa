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

    await page.getByRole('button', { name: /^light$/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    const lightCursor = await page
      .getByRole('button', { name: /^light$/i })
      .evaluate((el) => getComputedStyle(el).cursor);
    const switcherCursor = await page
      .getByRole('button', { name: /switch language/i })
      .evaluate((el) => getComputedStyle(el).cursor);
    expect(lightCursor).toBe('pointer');
    expect(switcherCursor).toBe('pointer');

    await page.getByRole('button', { name: /switch language/i }).click();
    await page.getByRole('menuitem', { name: 'AR' }).click();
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

    const banner = page.locator('div[role="status"]').filter({ hasText: /الإنجليزية/ });
    await expect(banner).toBeVisible();
    await expect(banner.locator('a[href*="filename=ar.mdx"]')).toBeVisible();

    await expect(page.locator('article.mdx-prose')).toHaveAttribute('lang', 'en');
    await expect(page.locator('article.mdx-prose')).toHaveAttribute('dir', 'ltr');

    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });

  test('progress persists across reloads and flashcards keyboard flow works', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en/frontend/javascript/closure');
    await expect(
      page.locator('main header').getByRole('button', { name: /mark as learned|^learned$/i }),
    ).toHaveCount(0);
    await expect(
      page.locator('header').getByRole('link', { name: /flashcards — 0 \/ 154 completed/i }),
    ).toBeVisible();
    const markBtns = page.getByRole('button', { name: /mark as learned/i });
    await markBtns.first().click();
    await expect(
      page.locator('header').getByRole('link', { name: /flashcards — 1 \/ 154 completed/i }),
    ).toBeVisible();
    const learnedBtns = page.getByRole('button', { name: /^learned$/i });
    await expect(learnedBtns).toHaveCount(1);
    await expect(learnedBtns.first()).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.getByRole('button', { name: /^learned$/i }).first()).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const mdRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/md/')) mdRequests.push(req.url());
    });
    await page.goto('/en/flashcards');
    await expect(page.getByText(/deck mastery/i)).toBeVisible();
    await expect(page.locator('.flashcard-inner')).toHaveAttribute('data-flipped', 'false');
    expect(mdRequests).toHaveLength(0);
    await expect(page.getByRole('button', { name: /know it/i })).toHaveCount(0);
    await page.keyboard.press('Space');
    await expect(page.locator('.flashcard-inner')).toHaveAttribute('data-flipped', 'true');
    await expect(page.getByText(/detailed explanation/i)).toBeVisible();
    await expect(page.locator('pre code').filter({ hasText: 'createCounter' })).toBeVisible();
    await expect(page.getByText(/senior insight/i)).toBeVisible();
    expect(mdRequests.some((u) => u.includes('/md/en/frontend/javascript/closure.md'))).toBe(true);
    await expect(page.getByRole('button', { name: /know it/i })).toBeVisible();
    await page.keyboard.press('2');
    await expect(page.getByText(/card 2 \/ 154/i)).toBeVisible();

    // Bookmark flow: Save on question page -> persists across reload -> Saved only in category -> ?saved=1 in Flashcards
    await page.goto('/en/frontend/javascript/closure');
    const saveBtn = page.getByRole('button', { name: /^save$/i }).first();
    await saveBtn.click();
    await expect(page.getByRole('button', { name: /^saved$/i }).first()).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.reload();
    await expect(page.getByRole('button', { name: /^saved$/i }).first()).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.goto('/en/frontend/javascript');
    const savedOnlyBtn = page.locator('main').getByRole('button', { name: /saved only/i });
    await savedOnlyBtn.click();
    await expect(savedOnlyBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('li.question-list-item')).toHaveCount(1);
    await expect(page.locator('li.question-list-item').first()).toContainText(/closure/i);

    await page.goto('/en/flashcards?saved=1');
    await expect(page.getByText(/card 1 \/ 1/i)).toBeVisible();
    await expect(page.locator('.flashcard-front')).toContainText(/closure/i);

    await page.locator('header a[href="/en/saved"]').click();
    await expect(page).toHaveURL(/\/en\/saved$/);
    await expect(page.locator('main li.question-list-item')).toHaveCount(1);
    await expect(page.locator('main li.question-list-item').first()).toContainText(/closure/i);
    await expect(
      page.locator('main').getByRole('link', { name: /practice saved in flashcards/i }),
    ).toHaveAttribute('href', '/en/flashcards?saved=1');
  });

  test('track metric strip, flashcards deep-link, and category inline search/toggle work', async ({
    page,
  }) => {
    await page.goto('/en/frontend');
    const main = page.locator('main');
    await expect(main.locator('dl').getByText('118')).toBeVisible();
    const catSearch = main.getByRole('searchbox', { name: /filter categories in this track/i });
    await catSearch.fill('Closure');
    await expect(main.getByRole('link', { name: /javascript/i }).first()).toBeVisible();
    await expect(main.getByRole('link', { name: /^02|react/i })).toHaveCount(0);
    await catSearch.fill('');
    await main.getByRole('button', { name: /with diagrams/i }).click();
    await expect(main.getByText(/showing \d+\/16/i)).toBeVisible();
    await main.getByRole('button', { name: /^all\s*16/i }).click();
    await expect(main.getByText('Showing 16/16')).toBeVisible();
    const trackPracticeLink = main.getByRole('link', { name: /practice in flashcards/i });
    await expect(trackPracticeLink).toHaveAttribute('href', '/en/flashcards?track=frontend');
    await trackPracticeLink.click();
    await expect(page).toHaveURL(/\/en\/flashcards\?track=frontend$/);
    await expect(page.getByText(/card 1 \/ 118/i)).toBeVisible();

    await page.goto('/en/frontend/javascript');
    const searchInput = page.getByRole('searchbox', {
      name: /filter questions in this category/i,
    });
    await searchInput.fill('Closure');
    await expect(page.locator('li.question-list-item').first()).toContainText(/closure/i);

    const inlineToggle = page.getByRole('button', { name: /mark as learned: closure/i });
    await inlineToggle.click();
    await expect(page.getByRole('button', { name: /mark as unlearned: closure/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await searchInput.fill('zzzz-nonexistent-query');
    await expect(page.getByText(/no questions match the current filters/i)).toBeVisible();
    await page.getByRole('button', { name: /reset filters/i }).click();
    await expect(searchInput).toHaveValue('');
    await expect(page.locator('li.question-list-item').first()).toBeVisible();

    await page.goto('/en/frontend/testing');
    const testingMain = page.locator('main');
    await expect(testingMain.locator('dl').getByText('4')).toBeVisible();
    await expect(testingMain.getByRole('link', { name: /start studying/i })).toBeVisible();
    const unlearnedBtn = testingMain.getByRole('button', { name: /unlearned only/i });
    await unlearnedBtn.click();
    await expect(unlearnedBtn).toHaveAttribute('aria-pressed', 'true');
    const catNav = testingMain.getByRole('navigation', { name: /category pagination/i });
    await expect(catNav).toBeVisible();
    await expect(catNav.getByRole('link').first()).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en/backend/http-api-design');
    const backendSidebar = page.getByRole('navigation', { name: /track topics/i });
    await expect(backendSidebar).toBeVisible();
    await expect(backendSidebar.getByRole('link', { name: /http & api design/i })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(backendSidebar.getByRole('link', { name: /databases & storage/i })).toBeVisible();

    const apiMain = page.locator('main');
    await expect(apiMain.locator('dl').getByText(/est\. time/i)).toBeVisible();
    await expect(apiMain.locator('dl').getByText(/diagrams/i)).toHaveCount(0);
    await expect(apiMain.locator('li.question-list-item').first()).toContainText(/min read/i);

    const apiPagination = apiMain.getByRole('navigation', { name: /category pagination/i });
    await expect(apiPagination.getByRole('link', { name: /back to track/i })).toHaveAttribute(
      'href',
      '/en/backend',
    );
    await expect(apiPagination.getByRole('link', { name: /databases & storage/i })).toHaveAttribute(
      'href',
      '/en/backend/databases-storage',
    );
  });

  test('search index loads strictly on demand with filters, quick jumps, and highlights', async ({
    page,
  }) => {
    const requestedUrls: string[] = [];
    page.on('request', (req) => requestedUrls.push(req.url()));

    await page.goto('/en', { waitUntil: 'networkidle' });
    expect(requestedUrls.some((u) => u.includes('search-index.en.json'))).toBe(false);

    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/quick jumps/i)).toBeVisible();

    const input = page.getByRole('searchbox');
    await expect(input).toBeVisible();
    await input.fill('Closure');
    await expect(page.getByRole('option', { name: /closure/i }).first()).toBeVisible();
    await expect(page.locator('mark').first()).toContainText(/closure/i);
    expect(requestedUrls.some((u) => u.includes('search-index.en.json'))).toBe(true);

    // Track filter narrows results
    await dialog.getByRole('button', { name: 'Backend' }).click();
    await expect(dialog.getByText(/no matching questions found/i)).toBeVisible();
    await dialog.getByRole('button', { name: 'Frontend' }).click();
    await expect(page.getByRole('option', { name: /closure/i }).first()).toBeVisible();

    // Escape closes Base UI Dialog cleanly when focus is on a filter button
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // Backdrop click light-dismisses Base UI modal dialog
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.mouse.click(10, 10);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('BackupModal opens as official Dialog and color-scheme tracks data-theme', async ({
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

    await page.getByRole('button', { name: /^light$/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const lightScheme = await page.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme,
    );
    expect(lightScheme).toBe('light');

    // Every rendered Progress primitive contains strictly one track (no doubled bar)
    const trackCounts = await page.evaluate(() =>
      [...document.querySelectorAll('[data-slot="progress"]')].map(
        (el) => el.querySelectorAll('[data-slot="progress-track"]').length,
      ),
    );
    expect(trackCounts.length).toBeGreaterThan(0);
    expect(trackCounts.every((c) => c === 1)).toBe(true);

    await page.getByRole('button', { name: /progress backup/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('homepage showcases 4 pillars, balanced 3-track featured diagrams, contribute CTA, 4-column footer, and active header nav', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en');

    await expect(
      page.getByRole('heading', { name: /built for real technical interviews/i }),
    ).toBeVisible();
    const featuredSection = page.locator('section[aria-labelledby="featured-heading"]');
    await expect(featuredSection).toContainText(/frontend \//i);
    await expect(featuredSection).toContainText(/backend \//i);
    await expect(featuredSection).toContainText(/devops \//i);
    const contributeSection = page.locator('section[aria-labelledby="contribute-heading"]');
    await expect(
      contributeSection.getByRole('heading', { name: /built in the open/i }),
    ).toBeVisible();
    await expect(
      contributeSection.getByRole('link', { name: /add an interview question/i }),
    ).toBeVisible();
    await expect(
      contributeSection.getByRole('link', { name: /translate to arabic/i }),
    ).toBeVisible();
    await expect(
      contributeSection.getByRole('link', { name: /design or improve a diagram/i }),
    ).toBeVisible();

    const footer = page.locator('footer');
    const tracksFooterNav = footer.getByRole('navigation', { name: /^tracks$/i });
    await expect(tracksFooterNav).toBeVisible();
    await expect(tracksFooterNav.getByRole('link')).toHaveCount(3);
    const studyTopicsNav = footer.getByRole('navigation', { name: /study & topics/i });
    await expect(studyTopicsNav).toBeVisible();
    await expect(studyTopicsNav.getByRole('link', { name: /flashcards/i })).toBeVisible();
    await expect(footer.getByRole('navigation', { name: /open source/i })).toBeVisible();

    await page.goto('/en/frontend');
    const primaryNav = page.locator('header nav[aria-label="Primary"]');
    await expect(primaryNav.getByRole('link')).toHaveCount(3);
    await expect(primaryNav.getByRole('link', { name: 'Frontend' })).toHaveAttribute(
      'aria-current',
      'page',
    );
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

  test('Mobile Drawer navigates cleanly on 390x844 viewport', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('/en');

    await page.getByRole('button', { name: /open menu/i }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link', { name: 'Frontend' }).click();
    await expect(page).toHaveURL(/\/en\/frontend$/);
    await context.close();
  });

  test('slash shortcut opens CommandPalette without hijacking typing inside input', async ({
    page,
  }) => {
    await page.goto('/en', { waitUntil: 'networkidle' });
    await page.keyboard.press('/');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const input = page.getByRole('searchbox');
    await input.type('http/2');
    await expect(input).toHaveValue('http/2');
    await expect(dialog).toBeVisible();
  });

  test('question page renders TOC, CodeBlock, static Markdown, ChatGPT/Claude menu, and zero CSP violations', async ({
    page,
  }) => {
    const violations: string[] = [];
    page.on('console', (msg) => {
      if (msg.text().toLowerCase().includes('content security policy')) {
        violations.push(msg.text());
      }
    });
    await page.addInitScript(() => {
      window.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { __cspViolations?: string[] }).__cspViolations ??= [];
        (window as unknown as { __cspViolations?: string[] }).__cspViolations!.push(
          `${e.effectiveDirective}:${e.blockedURI}`,
        );
      });
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/en/frontend/javascript/closure');

    const rightRail = page.locator('aside[aria-label="On this page"]');
    const positionLabel = rightRail.getByText(/question \d+ of \d+/i);
    await expect(positionLabel).toBeVisible();
    await expect(rightRail.getByRole('link', { name: /back to javascript/i })).toBeVisible();
    await expect(rightRail.getByRole('link', { name: /practice in flashcards/i })).toBeVisible();
    const tocBox = await rightRail.locator('nav.toc-nav').boundingBox();
    const cardBox = await positionLabel.boundingBox();
    expect(tocBox && cardBox && cardBox.y > tocBox.y).toBe(true);
    const leadParagraph = page
      .locator('main')
      .getByText(/A Closure is the combination of a function/i);
    await expect(leadParagraph).toHaveCount(1);
    const h1Box = await page.locator('main header h1').boundingBox();
    const copyBox = await page.getByRole('button', { name: /copy markdown/i }).boundingBox();
    expect(h1Box && copyBox && Math.abs(copyBox.y - h1Box.y) < 24 && copyBox.x > h1Box.x).toBe(
      true,
    );
    const leadBox = await leadParagraph.boundingBox();
    const metaBox = await page
      .locator('main header')
      .getByText(/min read/i)
      .boundingBox();
    expect(leadBox && metaBox && metaBox.y > leadBox.y).toBe(true);

    const toc = page.locator('nav.toc-nav');
    await expect(toc).toBeVisible();
    expect(await toc.locator('a').count()).toBeGreaterThan(0);

    const copyBtn = page.locator('.code-block-shell button[aria-label^="Copy code"]').first();
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(copyBtn).toBeEnabled();
    await expect(page.locator('.code-block-shell [role="status"]').first()).toContainText(
      /copied/i,
    );

    // Markdown + AI actions menu
    await page.getByRole('button', { name: /more question actions/i }).click();
    const viewMd = page.getByRole('menuitem', { name: /view as markdown/i });
    const chatGpt = page.getByRole('menuitem', { name: /open in chatgpt/i });
    const claude = page.getByRole('menuitem', { name: /open in claude/i });
    await expect(viewMd).toHaveAttribute('href', '/md/en/frontend/javascript/closure.md');
    await expect(chatGpt).toHaveAttribute('href', /^https:\/\/chatgpt\.com\/\?q=/);
    await expect(claude).toHaveAttribute('href', /^https:\/\/claude\.ai\/new\?q=/);
    await page.keyboard.press('Escape');

    // Static .md endpoint returns HTTP 200 without HTML page CSP
    const mdResp = await page.request.get('/md/en/frontend/javascript/closure.md');
    expect(mdResp.status()).toBe(200);
    const mdText = await mdResp.text();
    expect(mdText).toContain('## Senior Insight');

    // Flashcard Select opens without CSP violation
    await page.goto('/en/flashcards');
    await page.getByRole('combobox', { name: /all tracks/i }).click();
    await expect(page.getByRole('option', { name: 'Frontend' })).toBeVisible();
    await page.getByRole('option', { name: 'Frontend' }).click();

    const runtimeViolations = await page.evaluate(
      () => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? [],
    );
    expect(runtimeViolations).toEqual([]);
    expect(violations).toEqual([]);
  });

  test('category sidebar navigates between sibling questions, syncs learned count, and opens in mobile drawer', async ({
    browser,
  }) => {
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await desktopCtx.newPage();
    await page.goto('/en/frontend/javascript/event-loop');

    const sidebar = page.locator('aside[aria-label="In this category"]');
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole('link', { name: /event loop/i })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(sidebar.getByText('0/21')).toBeVisible();

    const filterGroup = sidebar.getByRole('group', { name: /all levels/i });
    const filterButtons = filterGroup.getByRole('button');
    await expect(filterButtons).toHaveCount(4);
    const tops = await filterButtons.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(2);

    const midBtn = sidebar.getByRole('button', { name: /^mid/i });
    await midBtn.click();
    await expect(midBtn).toHaveAttribute('aria-pressed', 'true');
    const midCount = await sidebar.locator('ol li').count();
    expect(midCount).toBeGreaterThan(0);
    expect(midCount).toBeLessThan(21);

    await sidebar.getByRole('button', { name: /^all/i }).click();
    await expect(sidebar.locator('ol li')).toHaveCount(21);

    await sidebar.getByRole('link', { name: /closure/i }).click();
    await expect(page).toHaveURL(/\/en\/frontend\/javascript\/closure$/);
    await expect(sidebar.getByRole('link', { name: /closure/i })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await page
      .getByRole('button', { name: /mark as learned/i })
      .first()
      .click();
    await expect(sidebar.getByText('1/21')).toBeVisible();
    await desktopCtx.close();

    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileCtx.newPage();
    await mobilePage.goto('/en/frontend/javascript/event-loop');

    await expect(mobilePage.locator('aside[aria-label="In this category"]')).toBeHidden();
    await mobilePage
      .getByRole('button', { name: /browse category questions: javascript/i })
      .click();
    const drawer = mobilePage.getByRole('dialog', { name: 'In this category' });
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link', { name: /closure/i }).click();
    await expect(mobilePage).toHaveURL(/\/en\/frontend\/javascript\/closure$/);
    await mobileCtx.close();
  });

  test('Arabic RTL header aligns cleanly with no clipping at desktop and tablet viewports', async ({
    browser,
  }) => {
    for (const vp of [
      { width: 1280, height: 800 },
      { width: 768, height: 800 },
    ]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      await page.goto('/ar', { waitUntil: 'networkidle' });

      await expect(page.locator('header nav[aria-label="التنقل الرئيسي"]')).toBeVisible();
      await expect(page.locator('header a[href="/ar/flashcards"] span[dir="ltr"]')).toHaveText(
        /^\d+\/\d+$/,
      );

      const headerScrollWidth = await page.evaluate(
        () => document.querySelector('header')?.scrollWidth ?? 0,
      );
      expect(headerScrollWidth, `header overflow at ${vp.width}`).toBeLessThanOrEqual(vp.width + 1);

      const themeBox = await page.locator('header [role="group"]').boundingBox();
      expect(themeBox).not.toBeNull();
      expect(themeBox!.x, `ThemeToggle clipped at ${vp.width}`).toBeGreaterThanOrEqual(0);
      await ctx.close();
    }
  });

  test('Arabic category page renders localized snapshot labels, LTR numeric fractions, and clean badges', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/ar/devops/cicd-releases', { waitUntil: 'networkidle' });

    const main = page.locator('main');
    const dl = main.locator('dl');
    await expect(dl.getByText('الأسئلة')).toBeVisible();
    await expect(dl.getByText('المخططات')).toBeVisible();
    await expect(dl.getByText('المستويات')).toBeVisible();
    await expect(dl.getByText('J / M / S')).toHaveCount(0);
    await expect(main.locator('span[dir="ltr"]').filter({ hasText: /^0 \/ 3$/ })).toBeVisible();

    const firstRow = main.locator('li.question-list-item').first();
    await expect(firstRow.getByText('مخطط', { exact: true })).toBeVisible();
    await expect(firstRow.getByText('EN', { exact: true })).toBeVisible();
    await expect(firstRow.getByText('متوسط', { exact: true })).toBeVisible();

    const dlFont = await dl.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(dlFont).toContain('IBM Plex Sans Arabic');
    const dtTracking = await dl
      .locator('dt')
      .first()
      .evaluate((el) => getComputedStyle(el).letterSpacing);
    expect(['normal', '0px']).toContain(dtTracking);
  });

  test('has zero horizontal overflow at desktop and mobile viewports', async ({ browser }) => {
    test.setTimeout(90_000);
    for (const vp of [
      { width: 1280, height: 800 },
      { width: 1024, height: 768 },
      { width: 768, height: 800 },
      { width: 390, height: 844 },
    ]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      for (const route of [
        '/en',
        '/ar',
        '/en/frontend',
        '/en/frontend/javascript',
        '/en/frontend/testing',
        '/en/backend/http-api-design',
        '/ar/devops/cicd-releases',
        '/en/frontend/javascript/event-loop',
        '/ar/frontend/javascript/closure',
        '/en/flashcards',
        '/en/saved',
        '/ar/saved',
      ]) {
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
