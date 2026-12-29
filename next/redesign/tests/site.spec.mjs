import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { load } from 'cheerio';
import { createRequire } from 'node:module';

const series = createRequire(import.meta.url)('../../../config/apisix-versions.js').versions.at(-1);
const plugins =
  'repos/apache/apisix/contents/docs/en/latest/plugins/ai-proxy.md?ref=release/' + series;

async function checkDiagram(page, isMobile) {
  const size = page.viewportSize();
  for (const width of isMobile ? [320, size.width] : [960, size.width]) {
    await page.setViewportSize({ ...size, width });
    const labels = page.locator(
      '.fabric :is(.face span, .policies span, .plate, .source, .controller, .config-flow, .request-flow), .tower a span',
    );
    const sizes = await labels.evaluateAll((nodes) =>
      nodes.map((node) => parseFloat(getComputedStyle(node).fontSize)),
    );
    expect(sizes.length).toBeGreaterThanOrEqual(4);
    expect(Math.min(...sizes), page.url() + ' at ' + width).toBeGreaterThanOrEqual(12);
    const clipped = await page
      .locator('.policies > div, .cluster .source, .tower a')
      .evaluateAll((items) =>
        items
          .filter((item) => item.scrollWidth > item.clientWidth + 1)
          .map((item) => item.textContent),
      );
    expect(clipped).toEqual([]);
  }
}

// Sample solid surfaces in the rendered page. Let the browser composite CSS
// colours (including translucent placeholders and Display P3 syntax colours).
async function expectReadable(locator, pseudo = null) {
  await expect(locator).toBeVisible();
  const ratio = await locator.evaluate((el, pseudo) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d');
    function luminance() {
      const [r, g, b, alpha] = ctx.getImageData(0, 0, 1, 1).data;
      if (alpha !== 255) throw new Error('Expected an opaque background');
      const linear = (v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
    }
    const text = getComputedStyle(el, pseudo);
    for (let node = el; node; node = node.parentElement) {
      const background = getComputedStyle(node).backgroundColor;
      if (background === 'rgba(0, 0, 0, 0)') continue;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, 1, 1);
      break;
    }
    const bg = luminance();
    ctx.globalAlpha = Number(text.opacity);
    ctx.fillStyle = text.color;
    ctx.fillRect(0, 0, 1, 1);
    const fg = luminance();
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
  }, pseudo);
  expect(ratio, String(locator) + (pseudo || '')).toBeGreaterThanOrEqual(4.5);
}

test('serves the requested representation for homepages and encoded article URLs', async ({
  request,
}) => {
  for (const path of [
    '/',
    '/zh/',
    '/zh/blog/2023/09/26/bi-weekly%20report/',
    '/zh/blog/2022/11/28/a-poor-man%E2%80%98s-api/',
    '/blog/2023/04/07/apisix-unity-group-q%26a/',
  ]) {
    const twin = await request.get(path + 'index.md');
    expect(twin.status()).toBe(200);
    const body = await twin.text();
    expect(body).toMatch(/^# /);
    for (const target of new Set([path + '?ref=home', path.slice(0, -1) || '/'])) {
      const response = await request.get(target, {
        headers: { Accept: 'text/markdown;charset=utf-8;q=0.8, text/html;q=0.5' },
      });
      expect(response.status()).toBe(200);
      expect(response.headers().vary).toContain('Accept');
      expect(response.headers()['content-type']).toMatch(/^text\/markdown\b/);
      expect(await response.text()).toBe(body);
    }
  }
  for (const [path, accept] of [
    ['/', '*/*'],
    ['/', 'text/html, text/markdown;q=0.5'],
    ['/zh/', 'text/markdown;q=0'],
    ['/zh/docs/apisix/deployment-modes/', 'text/markdown'],
  ]) {
    const response = await request.get(path, { headers: { Accept: accept } });
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/^text\/html\b/);
  }
});

for (const prefix of ['', '/zh']) {
  const zh = Boolean(prefix);
  test(
    (zh ? 'Chinese' : 'English') + ' product discovery, documentation and Plugin Hub',
    async ({ page, request, isMobile, baseURL }) => {
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('response', (response) => {
        const url = new URL(response.url());
        if (url.origin === baseURL && response.status() >= 400)
          errors.push(response.status() + ' ' + url.pathname);
      });
      const plugin = execFileSync('gh', ['api', plugins, '--jq', '.name'], {
        encoding: 'utf8',
        timeout: 20000,
      }).trim();
      expect(plugin).toBe('ai-proxy.md');
      async function open(path) {
        const response = await page.goto(prefix + path, { waitUntil: 'domcontentloaded' });
        expect(response.status(), path).toBe(200);
        // Scalar keeps the server-rendered fallback in a hidden subtree.
        expect(load(await response.text())('h1'), path).toHaveLength(1);
        await expect(page.locator('h1:visible')).toHaveCount(1, { timeout: 16000 });
        await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
          path,
        ).toBeLessThanOrEqual(1);
      }
      await open('/');
      await expectReadable(page.locator('.btn.red').first());
      const diagram = page.locator('.topology [role="img"]');
      await expect(diagram).toHaveAccessibleName(
        zh ? /控制面.*Admin API.*etcd.*数据面/ : /control plane.*Admin API.*etcd.*Data plane/,
      );
      for (const plane of ['.dataplane', '.controlplane', '.telemetry']) {
        await expectReadable(diagram.locator(plane + ' strong'));
      }
      await expect(diagram.locator('.dataplane')).toContainText(zh ? '模型代理' : 'AI proxy');
      await expect(diagram.locator('.controlplane')).toContainText(/Admin API.*etcd/s);
      await expect(diagram.locator('.telemetry')).toContainText('Prometheus');
      const markdown = await request.get(prefix + '/index.md');
      expect(await markdown.text()).toContain(
        await diagram.locator('#deployment-flow').innerText(),
      );
      await expect(page.locator('.stat-row .stat')).toHaveCount(3);
      await expect(page.locator('.stat-row .foundation')).toHaveText(
        zh ? 'Apache 软件基金会 顶级项目' : 'Apache Software Foundation Top-level project',
      );
      await expect(page.locator('.stories strong')).toHaveText([
        'Flipkart',
        'Airwallex',
        'DataVisor',
        'Tencent Games',
        'HONOR',
        'Lenovo',
      ]);
      const tokenQuestion = page.locator('#common-questions details').filter({
        has: page.locator('a[href$="/plugins/ai-rate-limiting/"]'),
      });
      await tokenQuestion.locator('summary').click();
      await expect(tokenQuestion.locator('p')).toBeVisible();
      await tokenQuestion.locator('a').click();
      await expect(page).toHaveURL(prefix + '/docs/apisix/plugins/ai-rate-limiting/');
      await expect(page.locator('h1')).toContainText('ai-rate-limiting');
      await open('/');
      await page.locator('.topology a').click();
      await expect(page).toHaveURL(prefix + '/docs/apisix/deployment-modes/#decoupled');
      await expect(page.locator('h2#decoupled')).toBeInViewport();
      await open('/');
      await page.locator('#mode-0 a[href$="/api-gateway/"]').click();
      await expect(page).toHaveURL(prefix + '/api-gateway/');
      await expect(page.locator('main h1')).toBeVisible();
      await open('/');
      await page.locator('.stack a[title="Grafana"]').click();
      await expect(page).toHaveURL(prefix + '/integrations/grafana/');
      await expect(page.locator('h1')).toContainText('Grafana');
      await open('/');
      await page.locator('.stories a').filter({ hasText: 'HONOR' }).click();
      await expect(page).toHaveURL(
        prefix + '/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/',
      );
      await expect(page.locator('main h1')).toContainText(zh ? '荣耀' : 'Honor');
      await open('/');
      await page.locator('[data-panel="mode-1"]').click();
      await page.locator('#mode-1 a[href*="/plugins/ai-rate-limiting/"]').click();
      await expect(page).toHaveURL(
        (url) => url.pathname === prefix + '/docs/apisix/plugins/ai-rate-limiting/',
      );
      await expect(page.locator('main h1')).toContainText('ai-rate-limiting');
      await page.goBack();
      await expect(page.locator('#mode-1')).toBeInViewport();
      await expect(page.locator('[data-panel="mode-1"]')).toHaveAttribute('aria-pressed', 'true');
      await page.locator('[data-panel="mode-2"]').click();
      await expect(page.locator('#mode-2')).toBeVisible();
      await page.locator('button[data-search]').click();
      const query = page.locator('dialog[open] input');
      const result = page.locator('dialog .results a').first();
      await query.fill('CAS');
      await expect(result).toHaveAttribute('href', prefix + '/docs/apisix/plugins/cas-auth/');
      await query.fill(zh ? '用户案例' : 'Case studies');
      await expect(result).toHaveAttribute('href', prefix + '/blog/tags/case-studies/');
      await result.click();
      await expect(page.locator('.post-card').first()).toBeVisible();
      await open('/');
      expect(
        await page.evaluate(() =>
          performance
            .getEntriesByType('resource')
            .some((entry) => /\/(marketing\/search|search\/)/.test(entry.name)),
        ),
      ).toBe(false);
      await page.locator('button[data-search]').click();
      await page.locator('button[data-scope="ingress"]').click();
      await query.fill('HTTPRoute');
      await expect(result).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('ArrowDown');
      await expect(page.locator('dialog .results a').nth(1)).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await page.keyboard.press('ArrowUp');
      await expect(result).toHaveAttribute('aria-selected', 'true');
      await query.fill('HTTPRoute filters');
      const id = 'how-do-httproute-filters-interact-with-pluginconfig-crds';
      const faq = prefix + '/docs/ingress-controller/FAQ/index.html#' + id;
      await expect(result).toHaveAttribute('href', faq);
      await expect(result.locator('.hit-title mark')).toHaveText(['HTTPRoute', 'filters']);
      await expect(result.locator('.hit-summary')).toHaveText(/\S+/);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(faq);
      await expect(page.locator('#' + id)).toBeInViewport();
      await open('/');
      await page.locator('button[data-search]').click();
      for (const [label, path] of [
        [zh ? '项目首页' : 'Home', '/'],
        [zh ? '文档' : 'Docs', '/docs/'],
        [zh ? '对比' : 'Compare', '/comparisons/'],
        [zh ? '产品对比' : 'Comparisons', '/comparisons/'],
      ]) {
        await query.fill(label);
        await expect(result).toHaveAttribute('href', prefix + path);
      }
      await query.fill('Kong');
      const comparison = zh ? '/comparisons/apisix-vs-kong/' : '/learning-center/apisix-vs-kong/';
      await expect(result).toHaveAttribute('href', prefix + comparison);
      await result.click();
      await expect(page).toHaveURL(prefix + comparison);
      await checkDiagram(page, isMobile);
      const honor = '/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/';
      await expect(page.locator('main a[href$="' + honor + '"]')).toHaveAttribute(
        'href',
        prefix + honor,
      );
      await page.locator('[data-view="file"]').click();
      await expect(page.locator('#mode-file')).toBeVisible();
      for (const [route, action] of [
        ['ai-gateway', 'tools'],
        ['api-gateway', 'keys'],
        ['ingress-controller', 'status'],
      ]) {
        await open('/' + route + '/');
        await checkDiagram(page, isMobile);
        await expectReadable(page.locator('.btn.red').first());
        const button = page.locator('[data-view="' + action + '"]');
        await button.click();
        await expect(
          page.locator('#' + (await button.getAttribute('aria-controls'))),
        ).toBeVisible();
      }

      const steps = page.locator('#gitops ol li');
      await expect(steps).toHaveCount(4);
      await expect(steps.nth(1)).toContainText('Argo CD');
      await expect(steps.last()).toContainText('git revert');
      await page.locator('[data-view="formats"]').click();
      await steps.nth(2).locator('a').click();
      await expect(page.locator('#case-status')).toBeInViewport();
      await open('/api-gateway/#resilience');
      await expect(page.locator('#resilience')).toContainText(zh ? '冷启动' : 'cold start');
      await expect(page.locator('#resilience')).toContainText(/HTTP 500.*allow_degradation/s);
      await expect(page.locator('main a[href$="' + honor + '"]')).toHaveAttribute(
        'href',
        prefix + honor,
      );
      await open('/ai-gateway/');
      await page.locator('[data-view="monitor"]').click();
      const trace = '/blog/2026/12/13/ai-gateway-opentelemetry-tracing/';
      await expect(page.locator('#case-monitor a')).toHaveAttribute('href', prefix + trace);
      const table = page.locator('#plugin-reference table');
      await expect(table).toBeVisible();
      await expect(table.locator('tbody tr')).toHaveCount(7);
      await page.locator('a[href="#plugin-reference"]').click();
      await expect(table).toBeInViewport();
      await table.getByRole('link', { name: 'ai-rate-limiting' }).click();
      await expect(page).toHaveURL(prefix + '/docs/apisix/plugins/ai-rate-limiting/');
      await expect(page.locator('main h1')).toContainText('ai-rate-limiting');
      await open('/ai-gateway/#mode-1');
      await expect(page.locator('#mode-1 pre')).toBeVisible();

      await open('/docs/apisix/getting-started/README/');
      const output = page.locator('.reader pre .line span').filter({ hasText: 'Server: APISIX/' });
      await expectReadable(output);
      if (isMobile) {
        await expect(page.locator('[data-toc-popover] > header')).toHaveCSS(
          'background-color',
          'rgb(255, 255, 255)',
        );
        await expect(page.locator('.reader .heading-link').first()).toHaveCSS('opacity', '1');
      }

      await open('/docs/');
      const md = await request.get(prefix + '/docs/', { headers: { Accept: 'text/markdown' } });
      expect(md.headers()['content-type']).toMatch(/^text\/markdown/);
      expect(await md.text()).toContain(prefix + '/docs/ingress-controller/overview/');
      await page.getByRole('tab', { name: zh ? 'AI 网关' : 'AI Gateway' }).click();
      await expect(page.locator('.tasks:visible a[href*="ai-proxy/"]')).toBeVisible();
      expect(
        await page.evaluate(() =>
          performance.getEntriesByType('resource').some((r) => r.name.includes('/search/')),
        ),
      ).toBe(false);
      await page.locator('.big-search').click();
      const dialog = page.getByRole('dialog');
      const option = dialog.locator('[role="option"][aria-selected="true"]');
      await dialog.locator('input').fill('HTTPRoute');
      await expect(option).toContainText(/HTTPRoute/i);
      await dialog.locator('input').fill('HTTPRoute filters');
      await expect(option).toContainText('HTTPRoute filters');
      await expect(option.locator('.hit-title mark')).toHaveText(['HTTPRoute', 'filters']);
      await expect(option.locator('.hit-summary')).toHaveText(/\S+/);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(faq);
      await expect(page.locator('#' + id)).toBeInViewport();
      await open('/docs/');
      await page.locator('.big-search').click();
      await dialog.getByRole('button', { name: zh ? '插件' : 'Plugins', exact: true }).click();
      await dialog.locator('input').fill('OIDC');
      await expect(option).toContainText('openid-connect');
      await dialog.locator('input').fill(zh ? '限流' : 'rate limit');
      await expect(option).toContainText('limit-req');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(prefix + '/docs/apisix/plugins/limit-req/');
      await page.locator('.reading-bar a[href$="/plugins/"]').click();
      await expect(page).toHaveURL(prefix + '/plugins/');
      await expect(
        page.locator('[data-plugin="' + plugin.replace(/\.md$/, '') + '"]'),
      ).toBeVisible();
      await expectReadable(page.locator('#filter'), '::placeholder');
      if (!isMobile) await expectReadable(page.locator('.category-count:visible').first());
      await page.locator('#filter').fill('AI proxy');
      await page.locator('[data-plugin="ai-proxy"]').click();
      await expect(page).toHaveURL(prefix + '/docs/apisix/plugins/ai-proxy/');
      await expect(page.locator('.reader pre').first()).toBeVisible();
      const href = await page.locator('.article-tools a').getAttribute('href');
      expect(await (await request.get(href)).text()).toContain('ai-proxy');
      await page
        .locator('.article-tools')
        .getByRole('button', { name: zh ? '复制本页' : 'Copy page', exact: true })
        .click();
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toContain('ai-proxy');
      if (isMobile) {
        await page
          .getByRole('button', { name: zh ? '展开导航' : 'Open Sidebar', exact: true })
          .click();
        await page.locator('.doc-links a[href="' + prefix + '/plugins/"]:visible').click();
        await expect(page).toHaveURL(prefix + '/plugins/');
        await page
          .getByRole('button', { name: zh ? '展开导航' : 'Open Sidebar', exact: true })
          .click();
      }
      await page
        .getByRole('button', { name: zh ? '切换主题' : 'Toggle Theme', exact: true })
        .filter({ visible: true })
        .click();
      await expect(page.locator('html')).toHaveClass(/dark/);
      const trigger = page.locator('.site-trigger:visible');
      await trigger.click();
      const menu = page.locator('.site-menu');
      await expect(menu).toBeVisible();
      await expectReadable(menu.locator('a').first());
      expect(await menu.locator('a').evaluateAll((links) => links.map((a) => a.pathname))).toEqual(
        [
          '/',
          '/api-gateway/',
          '/ai-gateway/',
          '/ingress-controller/',
          '/comparisons/',
          '/downloads/',
          '/blog/',
        ].map((path) => prefix + path),
      );
      await page.keyboard.press('Escape');
      await expect(menu).not.toBeVisible();
      await trigger.click();
      await menu.locator('a[href$="/downloads/"]').click();
      await expect(page).toHaveURL(prefix + '/downloads/');
      await open('/docs/?q=rate%20limit');
      await expect(option).toContainText('limit-req');
      await dialog.locator('input').fill('GET /v1/schema');
      await expect(option).toContainText('Control API');
      await page.keyboard.press('Enter');
      // Scalar can append its own introduction fragment once the explorer is ready.
      await expect(page).toHaveURL((url) => url.pathname === prefix + '/docs/apisix/control-api/');
      const reference = page.locator('#api-reference-container');
      await expect(reference).toBeVisible({ timeout: 16000 });
      await expect(page.locator('h1:visible')).toHaveCount(1);
      await expect(
        reference.getByText('/v1/schema', { exact: true }).filter({ visible: true }).first(),
      ).toBeVisible();
      await open('/plugins/#AI');
      await expect(page.locator('#categories')).toHaveValue('AI');
      await expect(page.locator('html')).toHaveClass(/dark/);
      await expectReadable(page.locator('#filter'), '::placeholder');
      await open('/docs/apisix/getting-started/README/');
      await expect(page.locator('html')).toHaveClass(/dark/);
      await expectReadable(output);
      await open('/docs/ingress-controller/overview/');
      await expect(page.locator('.docs-legal')).toContainText('Apache Software Foundation');
      await open('/docs/apisix/admin-api/');
      await expect(reference).toBeVisible({ timeout: 16000 });
      await expectReadable(
        reference.locator('.endpoint-method:visible').filter({ hasText: /patch/i }).first(),
      );
      await open('/downloads/');
      await expectReadable(page.locator('.announcement'));
      const downloads = page.locator('.download-menu summary');
      await expect(downloads.first()).toBeVisible();
      for (const button of await downloads.all()) await expectReadable(button);
      expect(errors).toEqual([]);
    },
  );
}
