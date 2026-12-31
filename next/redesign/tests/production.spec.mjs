import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { load } from 'cheerio';
import { readSource, versions } from './upstream.mjs';

const site = 'https://apisix.apache.org';

test('Markdown and the full catalog use the localized reader metadata', async ({
  page,
  request,
}) => {
  const search = await request.get('/search/zh.json');
  expect(search.ok()).toBe(true);
  const path = '/zh/docs/apisix/tutorials/cache-api-responses/';
  expect((await search.json()).some((row) => row.path === path)).toBe(true);
  await page.goto(path);
  const title = await page.locator('main h1').innerText();
  const summary = await page.locator('meta[name=description]').getAttribute('content');
  expect(summary).toMatch(/在 Apache APISIX 路由上配置 proxy-cache/);
  const response = await request.get(path, { headers: { Accept: 'text/markdown' } });
  expect(response.headers()['content-type']).toMatch(/^text\/markdown/);
  const md = await response.text();
  expect(md.split('\n\n').slice(0, 3)).toEqual([
    `# ${title}`,
    `> ${summary}`,
    'Source: ' + site + path,
  ]);
  expect(md).toBe(await (await request.get(path + 'index.md')).text());
  const catalog = await request.get('/llms-full.txt');
  expect((await catalog.text()).split('\n')).toContain(
    `- [${title}](${site}${path}index.md) — ${summary}`,
  );
});

test('readers can follow a translated article and view legacy media', async ({ page, request }) => {
  const response = await request.get('/search/en.json');
  expect(response.status()).toBe(200);
  expect(
    (await response.json()).some((row) => row.path === '/docs/apisix/installation-guide/'),
  ).toBe(true);

  const en = '/blog/2022/11/23/poor-man-api/';
  const zh = '/zh/blog/2022/11/28/a-poor-man%E2%80%98s-api/';
  await page.goto(en);
  await expect(page.locator('link[hreflang="zh"]')).toHaveAttribute('href', site + zh);
  await page.locator('header .lang summary').click();
  await page.locator('header .lang a[lang="zh-CN"]').click();
  await expect(page).toHaveURL(zh);
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', site + en);
  await page.goto('/zh/blog/2026/12/30/ai-attacks-and-runtime-defense/');
  const article = page.locator('article.prose');
  await expect(article).not.toContainText('**');
  await expect(article.locator('li').filter({ hasText: 'DARKNAVY' }).locator('strong')).toHaveText([
    'DARKNAVY 安全研究人员（2026 年 12 月）',
    '4 小时',
    '不足 30 句',
  ]);
  await expect(article.locator('strong').filter({ hasText: '无停机缓冲垫' })).toHaveCount(1);
  await page.goto('/articles/Apache-APISIX-From-OpenSource-Commercialization-by-Apache-Way/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Site search' });
  await expect(dialog).toHaveAttribute('lang', 'en');
  await dialog.getByRole('combobox').fill('CAS');
  await expect(dialog.locator('.lookup-scopes span')).toHaveText('Top matches');
  await expect(dialog.getByRole('option').first()).toHaveAttribute(
    'href',
    '/docs/apisix/plugins/cas-auth/',
  );
  await page.keyboard.press('Escape');
  const image = page.locator('article img[alt="Apache APISIX WeChat"]');
  await expect(image).toHaveAttribute('width', '200');
  await expect(image).toHaveAttribute(
    'src',
    'https://static.apiseven.com/202108/1639468506819-7f829080-19de-4d94-b103-e1d967e0baea.png',
  );
  await expect(page.locator('article a[href*="bilibili.com"]')).toHaveAttribute(
    'href',
    'https://www.bilibili.com/video/BV193411q7GW/',
  );
  await page.goto('/blog/2021/06/21/use-java-to-write-apache-apisix-plugins/');
  await expect(page.locator('article video[controls]')).toHaveAttribute(
    'src',
    'https://api7-website-1301662268.file.myqcloud.com/2021-06-21-use-Java-to-write-Apache-APISIX-plugins.mp4',
  );
});

// Only the combined deployment contains local Docusaurus releases.
if (process.env.EXPECT_DOCUSARUS_ROUTES === 'true') {
  test('runner pages keep one heading and wrap long paths', async ({ page, request }) => {
    const response = await request.get('/search/en.json');
    expect(response.ok()).toBe(true);
    const path = '/docs/java-plugin-runner/hot-reloading/';
    await page.goto(path);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('h1#hot-reloading')).toHaveText('Hot Reloading');
    const hot = await request.get(path + 'index.md');
    expect((await hot.text()).split('\n')[0]).toBe('# Hot Reloading');
    const python = await request.get('/docs/python-plugin-runner/getting-started/index.md');
    const text = await python.text();
    expect(text).toContain('\n## Testing\n');
    expect(text).toContain('\n# Start or Restart\n');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);
  });

  test('follow an archived plugin through the latest release back to the current reader', async ({
    page,
    isMobile,
  }) => {
    const source = readSource('plugins/ai-proxy.md');
    const canonical = load(source)('link[rel=canonical]').attr('href');
    expect(canonical).toBe('https://docs.api7.ai/hub/ai-proxy');

    async function selectVersion(version) {
      if (isMobile) await page.getByRole('button', { name: /^(Open Sidebar|展开导航)$/ }).click();
      await page.locator('.versions select:visible').selectOption({ label: version });
    }

    for (const prefix of ['', '/zh']) {
      const docs = prefix + '/docs/apisix/';
      const plugin = 'plugins/ai-proxy/';
      await page.goto(docs + plugin);
      await selectVersion(versions.at(-2));
      await expect(page).toHaveURL(docs + versions.at(-2) + '/' + plugin);
      await expect(page.locator('.theme-doc-markdown h1')).toHaveText('ai-proxy');
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex,follow');

      // Docusaurus pins its newest release at a versioned path, too.
      await page.locator('.theme-doc-version-banner a').click();
      await expect(page).toHaveURL(docs + versions.at(-1) + '/' + plugin);
      await expect(page.locator('.theme-doc-version-badge')).toHaveText(
        'Version: ' + versions.at(-1),
      );
      await page.locator('footer a[href="' + prefix + '/plugins/"]').click();
      await expect(page).toHaveURL(prefix + '/plugins/');
      await page.locator('[data-plugin="ai-proxy"]').click();
      await expect(page).toHaveURL(docs + plugin);
      await expect(page.locator('.reader')).toBeVisible();
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
        'href',
        prefix ? 'https://docs.apiseven.com/hub/ai-proxy' : canonical,
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        site + docs + plugin,
      );
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'index,follow');

      // ai-proxy did not exist in 3.10. Its picker must fall back to that release's guide.
      await selectVersion('3.10');
      await expect(page).toHaveURL(docs + '3.10/getting-started/README/');
      await expect(page.locator('.theme-doc-markdown h1')).toBeVisible();
    }
  });

  test('homepages identify the project and lead to the article advertised by both feeds', async ({
    page,
    request,
  }) => {
    const repo = execFileSync('gh', ['api', 'repos/apache/apisix', '--jq', '.html_url'], {
      encoding: 'utf8',
      timeout: 20000,
    }).trim();
    for (const prefix of ['', '/zh']) {
      const home = await page.goto(prefix + '/', { waitUntil: 'domcontentloaded' });
      const $ = load(await home.text());
      expect($('link[rel=canonical]').attr('href')).toBe(site + prefix + '/');
      expect($('link[hreflang=en]').attr('href')).toBe(site + '/');
      expect($('link[hreflang=zh]').attr('href')).toBe(site + '/zh/');
      const schema = JSON.parse($('script[type="application/ld+json"]').text());
      expect(schema.find((entry) => entry['@type'] === 'SoftwareSourceCode')?.codeRepository).toBe(
        repo,
      );

      const blog = prefix + '/blog/';
      await page.locator('footer a[href="' + blog + '"]').click();
      await expect(page).toHaveURL(blog);
      async function feed(name) {
        const response = await request.get(blog + name);
        expect(response.status(), blog + name).toBe(200);
        return load(await response.text(), { xml: true });
      }
      const rss = await feed('rss.xml');
      const atom = await feed('atom.xml');
      const article = new URL(rss('channel item link').first().text());
      expect(article.origin).toBe(site);
      expect(article.pathname.startsWith(blog)).toBe(true);
      expect(atom('feed entry link').first().attr('href')).toBe(article.href);
      await page.locator('main a[href="' + article.pathname + '"]').click();
      await expect(page).toHaveURL(article.pathname);
      await expect(page.locator('article h1')).toHaveText(rss('channel item title').first().text());
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', article.href);
    }
  });
}
