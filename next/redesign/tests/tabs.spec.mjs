import { expect, test } from '@playwright/test';
import { readSource } from './upstream.mjs';

test('follow grouped examples and share the selected installation method', async ({
  page,
  context,
}) => {
  expect(readSource('plugins/ai-proxy-multi.md')).toContain('groupId="api"');
  async function copyLink(id) {
    await page.getByRole('button', { name: /^(Copy link|复制链接)$/ }).click();
    const expected = new URL('#' + id, page.url()).href;
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
    return expected;
  }
  for (const [plugin, section] of [
    ['basic-auth', 'hide-authentication-information-from-upstream'],
    ['ai-proxy-multi', 'load-balance-and-rate-limit-by-consumers'],
  ]) {
    const path = '/docs/apisix/plugins/' + plugin + '/';
    await page.goto(path + '#' + section, { waitUntil: 'domcontentloaded' });
    const steps = page.locator('#' + section + ' ~ .doc-tabs');
    const consumer = steps.first();
    const route = steps.nth(1);
    const adc = consumer.getByRole('tab', { name: 'ADC', exact: true });
    await adc.click();
    await expect(adc).toBeInViewport();
    await expect(consumer.getByRole('tabpanel')).toContainText('consumers:');
    await expect(route.getByRole('tab', { name: 'ADC', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(route.getByRole('tabpanel')).toContainText('routes:');
    const copied = await copyLink(await adc.getAttribute('aria-controls'));
    const fresh = await context.newPage();
    await fresh.goto(copied, { waitUntil: 'domcontentloaded' });
    const panels = fresh.locator('#' + section + ' ~ .doc-tabs');
    await expect(panels.first().getByRole('tabpanel')).toContainText('consumers:');
    await expect(panels.nth(1).getByRole('tabpanel')).toContainText('routes:');
    await fresh.close();
    const md = await page.request.get(path + 'index.md');
    expect(md.status()).toBe(200);
    expect(await md.text()).not.toMatch(/<div class="doc-(tabs|panel)"|<!-- doc-tab -->/);
  }

  // The nested Kubernetes choice has its own group and works from the keyboard.
  const step = page.locator('#load-balance-and-rate-limit-by-consumers ~ .doc-tabs').first();
  await step.getByRole('tab', { name: 'ADC', exact: true }).press('ArrowRight');
  await expect(step.getByRole('tab', { name: 'Ingress Controller' })).toBeInViewport();
  const crd = page.getByRole('tab', { name: 'APISIX CRD', exact: true });
  await crd.first().click();
  await expect(crd.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(
    page.locator('.reader pre:visible').filter({ hasText: 'kind: ApisixRoute' }).first(),
  ).toBeVisible();

  const guide = '/zh/docs/apisix/installation-guide/';
  await page.goto(guide + '#通过-deb-仓库安装', { waitUntil: 'domcontentloaded' });
  const rpm = page.getByRole('tab', { name: 'RPM', exact: true });
  await rpm.click();
  await expect(page.locator('#通过-deb-仓库安装')).toBeHidden();
  const copied = await copyLink('通过-rpm-仓库安装');
  const reader = await context.newPage();
  await reader.goto(copied, { waitUntil: 'domcontentloaded' });
  await expect(reader.getByRole('tab', { name: 'RPM', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(reader.locator('#通过-rpm-仓库安装')).toBeInViewport();
  await reader.close();

  await page.goto(guide + '#安装-apisix');
  await rpm.click();
  await copyLink('通过-rpm-仓库安装');
  await page.locator('#安装-etcd .heading-link').click();
  await expect(page.locator('#安装-etcd:target')).toBeInViewport();
  await copyLink('安装-etcd');
});
