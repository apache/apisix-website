import { expect, test } from '@playwright/test';
import { readSource } from './upstream.mjs';

test('find documented parameters, revisit results and widen the scope to the full site', async ({
  page,
}) => {
  expect(readSource('plugins/ai-proxy.md')).toContain('max_stream_duration_ms');

  const dialog = page.getByRole('dialog');
  const query = dialog.locator('input');
  const selected = dialog.locator('[role=option][aria-selected=true]');
  for (const prefix of ['', '/zh']) {
    await page.goto(prefix + '/docs/');
    await page.locator('.big-search').click();
    await expect(
      dialog.getByRole('button', { name: prefix ? '文档' : 'Docs', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    for (const [field, plugin] of [
      ['max_stream_duration_ms', 'ai-proxy'],
      ['streaming_flush_interval_ms', 'ai-proxy'],
      ['key_claim_name', 'jwt-auth'],
      ['use_jwks', 'openid-connect'],
      ['redis_host', 'limit-count'],
      ['timeout', 'udp-logger'],
    ]) {
      await query.fill(field);
      const result = dialog
        .getByRole('option')
        .filter({ hasText: new RegExp('^' + plugin + '\\s') });
      await expect(result.locator('.hit-summary')).toContainText(field);
    }
    await query.fill('HTTPRoute');
    await dialog.getByRole('button', { name: 'Ingress', exact: true }).click();
    await expect(selected).toContainText('HTTPRoute');
    await page.keyboard.press('ArrowDown');
    const chosen = await selected.getAttribute('id');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(
      prefix + '/docs/ingress-controller/getting-started/configure-routes/',
    );
    await page.goBack();
    await expect(page).toHaveURL(prefix + '/docs/');
    await expect(query).toHaveValue('HTTPRoute');
    await expect(dialog.getByRole('button', { name: 'Ingress', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(selected).toHaveAttribute('id', chosen);
    await dialog.getByRole('button', { name: prefix ? '文档' : 'Docs', exact: true }).click();
    await query.fill('APISIX vs Kong');
    await expect(dialog.locator('.lookup-empty')).toBeVisible();
    await dialog.getByRole('button', { name: prefix ? '全站' : 'Full site', exact: true }).click();
    await expect(selected).toContainText('Kong');
    await query.fill('Airwallex');
    await expect(selected).toContainText('Airwallex');
    await query.fill('openwhisk');
    await expect(selected).toHaveAttribute(
      'id',
      'fd-search-option-' + prefix + '/docs/apisix/plugins/openwhisk/',
    );
    await expect(
      dialog
        .locator('[role=option][id*="/blog/"]')
        .filter({ hasText: /openwhisk/i })
        .first(),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await page.locator('.big-search').click();
    await expect(query).toHaveValue('');
    await query.fill('max_stream_duration_ms');
    await expect(selected.locator('.hit-title')).toContainText('ai-proxy');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(
      prefix +
        '/docs/apisix/plugins/ai-proxy/#' +
        (prefix ? encodeURIComponent('属性') : 'attributes'),
    );
    await expect(page.locator('.reader :target')).toBeInViewport();
  }

  await page.goto('/zh/plugins/');
  await page.locator('#filter').fill('速率限制');
  await expect(page.locator('[data-plugin="limit-req"]')).toBeVisible();
  await page.keyboard.press('ControlOrMeta+k');
  await query.fill('速率限制');
  await expect(selected).toContainText('limit-req');

  await page.goto('/');
  await page.locator('[data-search]').click();
  await query.fill('APISIX vs Kong');
  await expect(selected).toHaveAttribute('href', '/learning-center/apisix-vs-kong/');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/learning-center/apisix-vs-kong/');
  await page.goBack();
  await expect(query).toHaveValue('APISIX vs Kong');
  await expect(selected).toHaveAttribute('href', '/learning-center/apisix-vs-kong/');
});
