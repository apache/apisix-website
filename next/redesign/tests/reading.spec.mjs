import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { expect, test } from '@playwright/test';

const series = createRequire(import.meta.url)('../../../config/apisix-versions.js').versions.at(-1);

test('read examples, switch languages and return to the same plugin selection', async ({
  page,
  isMobile,
  browserName,
  context,
}) => {
  const source = execFileSync(
    'gh',
    [
      'api',
      'repos/apache/apisix/contents/docs/en/latest/plugins/ai-proxy-multi.md?ref=release/' + series,
      '--jq',
      '.content',
    ],
    { encoding: 'utf8', timeout: 20000 },
  );
  expect(Buffer.from(source, 'base64').toString()).toContain('<TabItem value="gateway-api">');
  const open = (path) => page.goto(path, { waitUntil: 'domcontentloaded' });
  async function sidebar() {
    if (isMobile) await page.getByRole('button', { name: /^(Open Sidebar|展开导航)$/ }).click();
  }
  async function language() {
    await sidebar();
    await page.locator('.language-link:visible').click();
  }

  await open('/zh/docs/');
  await page.locator('.big-search').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Ingress', exact: true }).click();
  for (const [query, slug] of [
    ['密钥认证', 'key-authentication'],
    ['限流', 'rate-limiting'],
    ['负载均衡', 'load-balancing'],
  ]) {
    await dialog.locator('input').fill(query);
    await expect(dialog.locator('[role=option]').first()).toContainText(
      new RegExp(slug.replaceAll('-', ' '), 'i'),
    );
  }
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/zh/docs/ingress-controller/getting-started/load-balancing/');
  const group = page.locator('.reader .doc-tabs').first();
  await expect(group.getByRole('tabpanel')).toContainText('kind: HTTPRoute');
  await group.getByRole('tab', { name: 'APISIX CRD' }).click();
  await expect(group.getByRole('tabpanel')).toContainText('kind: ApisixRoute');
  await page.keyboard.press('ArrowLeft');
  await expect(group.getByRole('tab', { name: 'Gateway API' })).toBeFocused();
  await page.locator('.docs-legal').scrollIntoViewIfNeeded();
  await page.locator('.to-top').click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

  await open('/docs/ingress-controller/overview/');
  const nav = page.locator('.page-nav');
  await expect(page.locator('.page-nav + .docs-legal')).toBeVisible();
  await expect(nav.locator('a')).toHaveCount(1);
  if (!isMobile) {
    expect(
      await nav.evaluate((el) => el.firstElementChild.clientWidth / el.clientWidth),
    ).toBeLessThanOrEqual(0.5);
    const layout = page.locator('#nd-docs-layout');
    for (const id of ['#nd-sidebar', '[data-sidebar-panel]']) {
      await page
        .locator(id + ' button[aria-controls="nd-sidebar"]')
        .first()
        .click();
      await expect(layout).toHaveAttribute('data-sidebar-collapsed', String(id === '#nd-sidebar'));
      await expect(page.locator('h1')).toBeInViewport();
    }
  }
  await sidebar();
  const versions = page.locator('.versions select:visible');
  await versions.selectOption({ index: 1 });
  await page.waitForURL('**/docs/ingress-controller/next/overview/', { waitUntil: 'commit' });
  await page.goBack({ waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL('/docs/ingress-controller/overview/');
  if (!isMobile) await expect(versions).toHaveValue('0');

  await open('/plugins/#ai');
  await expect(page.locator('#categories')).toHaveValue('AI');
  if (!isMobile)
    await expect(page.locator('#nd-sidebar a[href="/plugins/#AI"]')).toHaveAttribute(
      'aria-current',
      'location',
    );
  const icon = page.locator('[data-plugin="ai-proxy"] img, [data-plugin="ai-proxy"] svg').first();
  await expect(icon).toHaveCSS('width', '40px');
  await page.locator('#filter').fill('ai-proxy');
  const count = await page.locator('#count').innerText();
  expect(Number(count)).toBeGreaterThan(0);
  await expect(page.locator('#plugin-catalog [data-plugin]:visible')).toHaveCount(Number(count));
  await expect(page.locator('.language-link').first()).toHaveAttribute(
    'href',
    '/zh/plugins/?filter=ai-proxy#AI',
  );
  await language();
  await expect(page.locator('#filter')).toHaveValue('ai-proxy');
  await expect(page.locator('#categories')).toHaveValue('AI');
  await expect(page.locator('#count')).toHaveText(count);
  await page.locator('[data-plugin="ai-proxy"]').click();
  await page.locator('.reader #示例').scrollIntoViewIfNeeded();
  await page.locator('.reader #示例 a.heading-link').click();
  await language();
  await expect(page).toHaveURL('/docs/apisix/plugins/ai-proxy/#examples');
  await expect(page.locator('#examples')).toBeInViewport();

  await language();
  await expect(page).toHaveURL('/zh/docs/apisix/plugins/ai-proxy/#' + encodeURIComponent('示例'));
  await expect(page.locator('#示例')).toBeInViewport();

  await page
    .locator('#属性')
    .evaluate((heading) => heading.scrollIntoView({ behavior: 'instant' }));
  await language();
  await expect(page).toHaveURL('/docs/apisix/plugins/ai-proxy/#attributes');
  await expect(page.locator('#attributes')).toBeInViewport();
  await page.locator('.to-top').click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await language();
  await expect(page).toHaveURL('/zh/docs/apisix/plugins/ai-proxy/');
  await expect(page.locator('h1')).toBeInViewport();

  const deb = page.locator('#通过-deb-仓库安装');
  await open('/zh/docs/apisix/installation-guide/#通过-deb-仓库安装');
  await expect(deb).toBeInViewport();
  await page.getByRole('tab', { name: 'RPM', exact: true }).click();
  await expect(deb).toBeHidden();
  if (isMobile) await page.locator('[data-toc-popover] button').click();
  await page.getByRole('link', { name: '通过 DEB 仓库安装', exact: true }).click();
  await expect(page.getByRole('tab', { name: 'DEB', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(deb).toBeInViewport();

  await page.getByRole('tab', { name: 'RPM', exact: true }).click();
  await expect(deb).toBeHidden();
  await page.keyboard.press('ControlOrMeta+k');
  await dialog.locator('input').fill('通过 DEB 仓库安装');
  await expect(dialog.locator('[role=option][aria-selected=true]')).toContainText(
    '通过 DEB 仓库安装',
  );
  await page.keyboard.press('Enter');
  await expect(dialog).not.toBeVisible();
  await expect(deb).toBeInViewport();
  await language();
  await expect(page).toHaveURL('/docs/apisix/installation-guide/#install-apisix');
  await expect(page.locator('#install-apisix')).toBeInViewport();
  await expect(page.getByRole('tab', { name: 'DEB', exact: true })).toBeVisible();

  for (const [path, section, translated] of [
    ['mtls', 'Protect Route', '保护路由'],
    ['mtls', 'See Also', '相关文档'],
    ['getting-started/load-balancing', 'Enable Load Balancing', '启用负载均衡'],
    ['getting-started/load-balancing', 'What’s Next', '下一步'],
  ]) {
    await open('/docs/apisix/' + path + '/');
    if (isMobile) await page.locator('[data-toc-popover] button').click();
    await page.getByRole('link', { name: section, exact: true }).click();
    await expect(page.locator('.reader :target')).toBeInViewport();
    await language();
    await expect(page).toHaveURL('/zh/docs/apisix/' + path + '/#' + encodeURIComponent(translated));
    await expect(page.locator('#' + translated)).toBeInViewport();
  }

  // The Chinese guide has no matching section. Do not jump to the previous sibling.
  await open('/docs/apisix/getting-started/README/#add-a-plugin');
  await expect(page.locator('#add-a-plugin')).toBeInViewport();
  await language();
  await expect(page).toHaveURL('/zh/docs/apisix/getting-started/README/');
  await expect(page.locator('h1')).toBeInViewport();

  await open('/docs/apisix/plugins/ai-proxy-multi/');
  await group.getByRole('tab', { name: 'Ingress Controller', exact: true }).click();
  const nested = group.locator('.doc-tabs').first();
  await nested.getByRole('tab', { name: 'APISIX CRD' }).click();
  await expect(nested.getByRole('tabpanel')).toContainText('kind: ApisixRoute');
  await expect(group.locator(':scope > [role=tabpanel]:visible')).toHaveCount(1);
  if (browserName === 'chromium') {
    await context.clearPermissions();
    await context.grantPermissions([]);
    await page.getByRole('button', { name: 'Copy page', exact: true }).click();
    await expect(page.locator('.manual-copy textarea')).toHaveValue(/ai-proxy-multi/);
    await expect(page).toHaveURL('/docs/apisix/plugins/ai-proxy-multi/');
    await expect(page.locator('.article-tools a')).toHaveAttribute('href', /index\.md$/);
  }
  await open('/docs/apisix/plugins/openwhisk/');
  await expect(page.locator('h1')).toHaveText('openwhisk');
  await sidebar();
  await page
    .getByRole('button', { name: 'Toggle Theme', exact: true })
    .filter({ visible: true })
    .click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await open('/docs/apisix/admin-api/');
  await expect(page.locator('#api-reference-container')).toBeVisible({ timeout: 16000 });
  await expect(page.locator('.dark-mode').first()).toBeVisible();
  await expect(page.locator('.api-toolbar')).toHaveCSS('background-color', 'rgb(13, 19, 29)');
});
