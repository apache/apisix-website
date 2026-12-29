import { expect, test } from '@playwright/test';
import { readSource } from './upstream.mjs';

test.use({ reducedMotion: 'reduce' });

test('use the plugin catalog and comparison on narrow and wide screens', async ({
  page,
  isMobile,
}) => {
  expect(readSource('plugins/traffic-split.md')).toContain('traffic-split');
  const screens = isMobile
    ? [
        [320, 568],
        [390, 844],
        [768, 1024],
        [1024, 768],
      ]
    : [
        [1024, 540],
        [1440, 540],
        [1280, 720],
        [1920, 1080],
        [2560, 1440],
      ];
  const activate = (link) => (isMobile ? link.tap() : link.click());
  async function checkWidth() {
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      page.url() + ' at ' + page.viewportSize().width,
    ).toBeLessThanOrEqual(1);
  }
  for (const [width, height] of screens) {
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await checkWidth();
    await expect(page.locator('.hero .buttons')).toBeInViewport({ ratio: 1 });
    if (width < 1001) await activate(page.locator('.toggle'));
    await activate(page.locator('#nav a[href="/plugins/"]'));
    const filter = page.locator('#filter');
    await expect(filter).toBeEditable();
    await checkWidth();
    expect(
      await filter.evaluate((el) => {
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = getComputedStyle(el).font;
        return ctx.measureText(el.placeholder).width <= el.clientWidth;
      }),
    ).toBe(true);
    await filter.fill('traffic-split');
    await activate(page.locator('[data-plugin="traffic-split"]'));
    await expect(page.locator('.reader')).toBeVisible();
    await checkWidth();
    if (isMobile)
      await expect(page.locator('.reader .heading-link').first()).toHaveCSS('opacity', '1');
    if (isMobile && width >= 768) {
      await activate(page.locator('#nd-sidebar button[aria-controls="nd-sidebar"]').first());
      await expect(page.locator('#nd-docs-layout')).toHaveAttribute(
        'data-sidebar-collapsed',
        'true',
      );
      const controls = page.locator('[data-sidebar-panel]');
      const back = page.locator('.reading-bar a').first();
      await expect(controls).toBeVisible();
      await expect
        .poll(async () => {
          const panel = await controls.boundingBox();
          return (await back.boundingBox()).x - (panel.x + panel.width);
        })
        .toBeGreaterThanOrEqual(0);
      await activate(back);
      await expect(page).toHaveURL('/docs/');
    }
    await page.goto('/zh/comparisons/apisix-vs-kong/', { waitUntil: 'domcontentloaded' });
    await checkWidth();
    await activate(page.locator('.tower a[href="#traffic-split"]'));
    await expect(page.locator('#traffic-split')).toHaveAttribute('open', '');
    await expect(page.locator('#policies thead')).toBeInViewport({ ratio: 1 });
    const header = await page.locator('#policies thead').boundingBox();
    expect(header.y).toBeGreaterThanOrEqual((await page.locator('.bar').boundingBox()).height - 1);
    expect((await page.locator('#traffic-split summary').boundingBox()).y).toBeGreaterThanOrEqual(
      header.y + header.height - 1,
    );
  }
});
