import { expect, test } from '@playwright/test';
import { readSource, versions } from './upstream.mjs';

test('copy complete examples and follow canonical links and version choices', async ({
  page,
  browserName,
  isMobile,
}) => {
  for (const path of ['examples/plugins-hmac-auth-generate-signature', 'aws']) {
    const imports = readSource(path + '.md').match(/^import .+/gm);
    expect(imports?.length).toBeGreaterThan(0);
    await page.goto('/docs/apisix/' + path + '/');
    const snippets = page.locator('.reader .rd-snippet').filter({
      has: page.locator('pre').filter({ hasText: /^import /m }),
    });
    const copied = [];
    for (const snippet of await snippets.all()) {
      const code = await snippet.locator('pre').textContent();
      if (browserName === 'chromium') {
        await snippet.locator('.rd-tools button').click();
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(code);
      }
      copied.push(code);
    }
    expect(copied.join('\n').match(/^import .+/gm)).toEqual(imports);
    const markdown = await page.request.get(page.url() + 'index.md');
    expect((await markdown.text()).match(/^import .+/gm)).toEqual(imports);
  }

  const faq = '/docs/ingress-controller/FAQ/index.html';
  const canonical = 'https://apisix.apache.org' + faq;
  for (const prefix of ['', '/zh']) {
    await page.goto(prefix + faq);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical);
    if (browserName === 'chromium') {
      await page.getByRole('button', { name: /^(Copy page|复制本页)$/ }).click();
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toContain('Source: ' + canonical);
    }
    if (!prefix) {
      if (isMobile) await page.getByRole('button', { name: 'Open Sidebar' }).click();
      await page.locator('.versions select:visible').selectOption({ index: 1 });
      await page.waitForURL('**/docs/ingress-controller/next/overview/', { waitUntil: 'commit' });
    }
    await page.goto(prefix + '/docs/apisix/getting-started/README/');
    if (isMobile) await page.getByRole('button', { name: /^(Open Sidebar|展开导航)$/ }).click();
    const picker = page.locator('.versions select:visible');
    await expect(picker).toBeVisible();
    const labels = await picker.locator('option').allTextContents();
    expect(labels.slice(1, versions.length).map((name) => name.split(' ')[0])).toEqual(
      versions.slice(0, -1).reverse(),
    );
    await page.goto(prefix + '/docs/apisix/plugins/loggly/');
    await expect(page.locator('.reader')).not.toContainText(':::');
  }

  await page.goto('/zh/docs/apisix/FAQ/');
  await expect(
    page.locator('.reader a[href="/zh/docs/apisix/plugins/proxy-rewrite/"]').first(),
  ).toBeVisible();
  await expect(page.locator('.reader strong').filter({ hasText: '注意：' }).first()).toBeVisible();
  await expect(page.locator('.reader')).not.toContainText('**注意：**');
  await page.goto('/docs/general/blog/');
  await page.locator('.reader a[href="/blog/tags/vulnerabilities/"]').click();
  await expect(page).toHaveURL('/blog/tags/vulnerabilities/');
  await expect(page.locator('main')).toContainText('CVE-');
});
