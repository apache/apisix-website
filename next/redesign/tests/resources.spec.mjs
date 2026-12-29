import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';

test('find releases, guides and contributors from the main site', async ({ page, request }) => {
  const repo = execFileSync('gh', ['api', 'repos/apache/apisix', '--jq', '.html_url'], {
    encoding: 'utf8',
    timeout: 20000,
  }).trim();
  expect(repo).toBe('https://github.com/apache/apisix');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const prefix of ['', '/zh']) {
    const open = async (route) => {
      const response = await page.goto(prefix + route, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBe(200);
      await expect(page.locator('.mast')).toBeVisible();
      await expect(page.locator('main h1')).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        route,
      ).toBeLessThanOrEqual(1);
    };
    await open('/downloads/');
    const release = page.locator('[data-project="apache/apisix"]');
    await expect(release.locator('h3 a')).toHaveAttribute('href', repo);
    await release.locator('summary').click();
    const source = await release.locator('a[href$=".tgz"]').getAttribute('href');
    expect(source).toMatch(/^https:\/\/www\.apache\.org\/dyn\/closer\.cgi\/apisix\//);
    await expect(page.locator('.release-actions a').first()).toHaveAttribute('href', source);
    const file = source.split('/').pop();
    const verify = 'gpg --verify ' + file + '.asc ' + file;
    await page.locator('.release-actions a[href="#verify"]').click();
    await expect(page.locator('#verify')).toBeInViewport();
    await expect(page.locator('.verify-commands')).toContainText(verify);
    const markdown = await request.get(prefix + '/downloads/', {
      headers: { Accept: 'text/markdown' },
    });
    expect(await markdown.text()).toContain(verify);
    await page.locator('.release-actions a[href*="/docs/"]').click();
    await expect(page).toHaveURL(prefix + '/docs/apisix/installation-guide/');
    await expect(page.locator('.reader')).toBeVisible();

    await open('/learning-center/');
    await page.locator('.quick-links a').first().click();
    await expect(page).toHaveURL('/learning-center/what-is-an-api-gateway/');
    await expect(page.locator('.article-md')).toHaveAttribute(
      'href',
      '/learning-center/what-is-an-api-gateway/index.md',
    );
    await open('/comparisons/');
    await page.locator('.quick-links a').first().click();
    await expect(page).toHaveURL(
      prefix ? '/zh/comparisons/apisix-vs-kong/' : '/learning-center/apisix-vs-kong/',
    );
    await open('/integrations/');
    await page.locator('.quick-links a[href$="/plugins/"]').click();
    await expect(page.locator('#filter')).toBeVisible();

    await open('/ai-gateway/');
    const guide = prefix + '/cookbooks/redis-shared-token-quota/';
    await page.locator('.cookbook-link[href="' + guide + '"]').click();
    await expect(page).toHaveURL(guide);
    const title = await page.locator('main h1').innerText();
    await page.locator('[data-search]').click();
    await page.locator('dialog input').fill(title);
    await expect(page.locator('dialog .results a').first()).toHaveAttribute('href', guide);

    await open('/blog/');
    await page.locator('.quick-links a').first().click();
    await expect(page.locator('.post-list a').first()).toBeVisible();
    await page.locator('[data-search]').click();
    await page.locator('dialog input').fill(prefix ? '团队' : 'team');
    await page.locator('dialog a[href="' + prefix + '/team/"]').click();
    await expect(page.locator('#PMC')).toBeVisible();
    await page.locator('a[href$="/docs/general/join/"]').first().click();
    await expect(page.locator('.reader')).toBeVisible();
    await expect(page.locator('.reading-bar')).toContainText(prefix ? '社区' : 'Community');
  }
  await page.goto('/learning-center/tags/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('link[hreflang]')).toHaveCount(0);
  await page.locator('.lang summary').click();
  await page.locator('.lang a[lang="zh-CN"]').click();
  await expect(page).toHaveURL('/zh/learning-center/');
  await expect(page.locator('main h1')).toHaveText('学习中心');
  expect(errors).toEqual([]);
});
