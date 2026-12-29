import { expect, test } from '@playwright/test';
import { readSource } from './upstream.mjs';

test('read plugin attributes and navigate long references', async ({
  page,
  isMobile,
  browserName,
}) => {
  expect(readSource('plugins/limit-count.md')).toMatch(/^\|\s*count\s*\|/m);
  if (!isMobile) await page.setViewportSize({ width: 1380, height: 830 });
  for (const prefix of ['', '/zh']) {
    await page.goto(prefix + '/docs/apisix/plugins/limit-count/');
    const table = page.locator('.reader .docs-table--attributes').first();
    const row = table.locator('tbody tr').first();
    await expect(row.locator('td').first()).toHaveText('count');
    const description = row.locator('td').last();
    await expect(description).toContainText('time_window');
    const width = await table.evaluate((el) => el.clientWidth);
    expect(await description.evaluate((el) => el.clientWidth)).toBeGreaterThan(
      width * (isMobile ? 0.9 : 0.35),
    );
    if (isMobile) {
      await expect(description).toHaveAttribute('data-label', prefix ? '描述' : 'Description');
      expect(await description.evaluate((el) => getComputedStyle(el, '::before').content)).toBe(
        prefix ? '"描述"' : '"Description"',
      );
      expect(await row.evaluate((el) => el.clientHeight)).toBeLessThan(844);
    }
    await row.evaluate((el) => scrollBy(0, el.getBoundingClientRect().top + 60));
    await expect(
      isMobile ? row.locator('td').first() : table.locator('th').last(),
    ).toBeInViewport();

    await page.goto(
      prefix + '/docs/ingress-controller/reference/apisix-ingress-controller/api-reference/',
    );
    if (isMobile) await page.locator('[data-toc-popover] button').click();
    const toc = page.locator(isMobile ? '[data-toc-popover]' : '#nd-toc');
    for (const name of ['BackendTrafficPolicy', 'GatewayProxy', 'ApisixRoute']) {
      await expect(toc.getByRole('link', { name, exact: true })).toHaveAttribute(
        'href',
        '#' + name.toLowerCase(),
      );
    }
    await toc.getByRole('link', { name: 'ApisixRoute', exact: true }).click();
    await expect(page.locator('#apisixroute')).toBeInViewport();
    await expect(page).toHaveURL(/#apisixroute$/);

    await page.goto(prefix + '/docs/apisix/FAQ/');
    const heading = page.locator('.reader h2:has(a[href="https://etcd.io/"])');
    await heading.scrollIntoViewIfNeeded();
    await expect(page.locator('.to-top')).toBeVisible();
    if (!isMobile) {
      const area = await page.locator('#nd-toc > div').boundingBox();
      const button = await page.locator('.to-top').boundingBox();
      expect(area.y + area.height).toBeLessThanOrEqual(button.y);
    }
    await heading.locator('a.heading-link').click();
    await expect(page.locator('.reader h2:target a[href="https://etcd.io/"]')).toBeVisible();
    if (browserName === 'chromium') {
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
    }
    await expect(heading).toBeInViewport();
  }
});
