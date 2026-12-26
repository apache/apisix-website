import { expect, test } from '@playwright/test';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const EN = { aria: 'Copy code', tooltip: 'Copy', copied: 'Copied', failed: 'Copy failed' };
const ZH = { aria: '复制代码', tooltip: '复制', copied: '已复制', failed: '复制失败' };
const DOCS_PATH = '/docs/apisix/getting-started/README/';

const blockFor = (page) => page.locator('.code-block').first();
const buttonFor = (page) => blockFor(page).locator('.code-copy');

async function blockCode(block) {
  return block.locator('code').evaluate((code) => {
    const value = code.textContent ?? '';
    return value.endsWith('\n') ? value.slice(0, -1) : value;
  });
}

async function readClipboard(page) {
  await page.bringToFront();
  return page.evaluate(() => navigator.clipboard.readText());
}

async function clickCopy(page, block, button) {
  await block.scrollIntoViewIfNeeded();
  await button.click();
}

test('docs pages copy fenced code and reset feedback in both locales', async ({ page }) => {
  for (const { path, labels } of [
    { path: DOCS_PATH, labels: EN },
    { path: `/zh${DOCS_PATH}`, labels: ZH },
  ]) {
    await page.goto(path);

    const block = blockFor(page);
    const button = buttonFor(page);
    await expect(block).toHaveCount(1);
    await expect(button).toHaveAttribute('aria-label', labels.aria);
    await expect(button).toHaveAttribute('data-tooltip', labels.tooltip);
    await expect(button).toHaveAttribute('data-state', 'idle');

    const expected = await blockCode(block);
    await clickCopy(page, block, button);

    await expect(button).toHaveAttribute('data-state', 'copied');
    await expect(button.locator('.code-copy-label')).toHaveText(labels.copied);
    await expect(block.locator('.code-copy-status')).toHaveText(labels.copied);
    expect(await readClipboard(page)).toBe(expected);

    await expect(button).toHaveAttribute('data-state', 'idle', { timeout: 5_000 });
    await expect(button.locator('.code-copy-label')).toHaveText('');
    await expect(block.locator('.code-copy-status')).toHaveText('');
  }
});

test('copy button is always visible, positioned top-right, and keyboard focusable', async ({ page }) => {
  await page.goto(DOCS_PATH);

  const block = blockFor(page);
  const button = buttonFor(page);
  const mobile = test.info().project.name === 'mobile-chrome';

  await expect(button).toHaveCSS('opacity', '1');
  await expect(button).toHaveCSS('pointer-events', 'auto');
  expect(await button.evaluate((el) => getComputedStyle(el, '::after').content)).toBe(`"${EN.tooltip}"`);

  const blockBox = await block.boundingBox();
  const buttonBox = await button.boundingBox();
  expect(blockBox).not.toBeNull();
  expect(buttonBox).not.toBeNull();
  expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(blockBox.x + blockBox.width);
  expect(buttonBox.y).toBeGreaterThanOrEqual(blockBox.y);
  expect(buttonBox.width).toBeGreaterThanOrEqual(mobile ? 40 : 32);
  expect(buttonBox.height).toBeGreaterThanOrEqual(mobile ? 40 : 32);

  const paddingRight = await block.locator('pre').evaluate((el) => Number.parseFloat(getComputedStyle(el).paddingRight));
  expect(paddingRight).toBeGreaterThanOrEqual(mobile ? 56 : 48);

  await button.focus();
  await expect(button).toBeFocused();
});

test('a titled code block copies the code without its caption', async ({ page }) => {
  await page.goto('/blog/2023/07/07/tiny-apisix-plugin/');

  const block = page.locator('.code-title + .code-block').first();
  await expect(block).toHaveCount(1);
  const title = await block.locator('xpath=preceding-sibling::*[1]').textContent();
  expect(title?.trim()).toBeTruthy();

  const button = block.locator('.code-copy');
  const expected = await blockCode(block);
  await clickCopy(page, block, button);

  await expect(button).toHaveAttribute('data-state', 'copied');
  const copied = await readClipboard(page);
  expect(copied).toBe(expected);
  expect(copied).not.toContain(title.trim());
});

test('integration and cookbook code blocks expose working copy buttons', async ({ page }) => {
  for (const path of ['/integrations/grafana/', '/cookbooks/redis-ai-cache/']) {
    await page.goto(path);
    const block = blockFor(page);
    const button = buttonFor(page);
    await expect(block).toHaveCount(1);

    const expected = await blockCode(block);
    await clickCopy(page, block, button);
    await expect(button).toHaveAttribute('data-state', 'copied');
    expect(await readClipboard(page)).toBe(expected);
  }
});

test('downloads page hand-authored pre blocks get copy buttons', async ({ page }) => {
  await page.goto('/downloads/');

  const blocks = page.locator('.verify-commands .code-block');
  await expect(blocks).toHaveCount(2);
  const block = blocks.first();
  const button = block.locator('.code-copy');
  await expect(button).toHaveCount(1);

  const expected = await blockCode(block);
  expect(expected).toContain('gpg -i KEYS');
  const paddingRight = await block.locator('pre').evaluate((el) => Number.parseFloat(getComputedStyle(el).paddingRight));
  expect(paddingRight).toBeGreaterThanOrEqual(test.info().project.name === 'mobile-chrome' ? 56 : 48);
  await clickCopy(page, block, button);
  await expect(button).toHaveAttribute('data-state', 'copied');
  expect(await readClipboard(page)).toBe(expected);
});

test('keyboard activation copies code', async ({ page }) => {
  await page.goto(DOCS_PATH);

  const block = blockFor(page);
  const button = buttonFor(page);
  const expected = await blockCode(block);

  await button.focus();
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');

  await expect(button).toHaveAttribute('data-state', 'copied');
  expect(await readClipboard(page)).toBe(expected);
});

test('mobile tap copies code', async ({ page }) => {
  test.skip(test.info().project.name !== 'mobile-chrome', 'touch behavior only applies to the mobile project');
  await page.goto(DOCS_PATH);

  const block = blockFor(page);
  const button = buttonFor(page);
  await expect(button).toHaveCSS('opacity', '1');

  const expected = await blockCode(block);
  await button.tap();

  await expect(button).toHaveAttribute('data-state', 'copied');
  expect(await readClipboard(page)).toBe(expected);
});

test('pages without rendered code blocks do not load the copy script', async ({ page }) => {
  await page.goto('/integrations/redis/');

  await expect(page.locator('.code-block')).toHaveCount(0);
  await expect(page.locator('.code-copy')).toHaveCount(0);
  await expect(page.locator('script:not([type="application/ld+json"]):not([data-analytics="matomo"])')).toHaveCount(0);
});

test('inline code is not decorated with a copy button', async ({ page }) => {
  await page.goto(DOCS_PATH);

  const inline = page.locator('.prose :not(pre) > code').first();
  await expect(inline).toBeVisible();
  expect(await inline.evaluate((el) => Boolean(el.closest('.code-block')))).toBe(false);

  const blocks = await page.locator('.code-block').count();
  const buttons = await page.locator('.code-copy').count();
  expect(blocks).toBeGreaterThan(0);
  expect(buttons).toBe(blocks);
});

test('execCommand fallback copies when the Clipboard API is rejected', async ({ page }) => {
  await page.goto(DOCS_PATH);

  await page.evaluate(() => {
    window.__execCopyCalls = 0;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: (command) => {
        window.__execCopyCalls += 1;
        return command === 'copy';
      },
    });
  });

  const block = blockFor(page);
  const button = buttonFor(page);
  await clickCopy(page, block, button);

  await expect(button).toHaveAttribute('data-state', 'copied');
  await expect(button.locator('.code-copy-label')).toHaveText(EN.copied);
  await expect(block.locator('.code-copy-status')).toHaveText(EN.copied);
  expect(await page.evaluate(() => window.__execCopyCalls)).toBe(1);
  expect(await page.locator('textarea').count()).toBe(0);
  await expect(button).toBeFocused();
});

test('clipboard failure shows an error state and recovers', async ({ page }) => {
  await page.goto(DOCS_PATH);

  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: () => { throw new Error('blocked'); },
    });
  });

  const block = blockFor(page);
  const button = buttonFor(page);
  await clickCopy(page, block, button);

  await expect(button).toHaveAttribute('data-state', 'error');
  await expect(button.locator('.code-copy-label')).toHaveText(EN.failed);
  await expect(block.locator('.code-copy-status')).toHaveText(EN.failed);
  expect(await page.locator('textarea').count()).toBe(0);
  await expect(button).toHaveAttribute('data-state', 'idle', { timeout: 5_000 });
});

test('admin API Markdown fallback gets copy buttons but Scalar stays untouched', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop-chrome', 'one desktop run covers the fallback path');
  await page.route('https://cdn.jsdelivr.net/**', (route) => route.abort());
  await page.goto('/docs/apisix/admin-api/');

  const fallback = page.locator('#api-reference-markdown');
  await expect(fallback).toBeVisible({ timeout: 10_000 });

  const block = fallback.locator('.code-block').first();
  const button = block.locator('.code-copy');
  await expect(block).toBeVisible();
  const expected = await blockCode(block);
  await clickCopy(page, block, button);

  await expect(button).toHaveAttribute('data-state', 'copied');
  expect(await readClipboard(page)).toBe(expected);
  await expect(page.locator('#api-reference-container .code-copy')).toHaveCount(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('code renders without copy buttons', async ({ page }) => {
    await page.goto(DOCS_PATH);

    await expect(page.locator('.docs-content pre code').first()).toBeVisible();
    await expect(page.locator('.code-block')).toHaveCount(0);
    await expect(page.locator('.code-copy')).toHaveCount(0);
  });
});
