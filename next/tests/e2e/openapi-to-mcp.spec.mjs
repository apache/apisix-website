import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const guide = '/learning-center/mcp-protocol-ai-gateway/';
const section = 'openapi-to-mcp-with-an-api-gateway';

for (const prefix of ['', '/zh']) {
  test(`OpenAPI to MCP downloads from the ${prefix || 'English'} bridge article`, async ({ page }) => {
    await page.goto(`${prefix}/blog/2025/04/21/host-mcp-server-with-api-gateway/`, {
      waitUntil: 'domcontentloaded',
    });
    await page.locator(`article.prose p a[href="${guide}#${section}"]`).click();
    await expect(page).toHaveURL(`${guide}#${section}`);
    await expect(page.locator(`article h2#${section}`)).toBeInViewport();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://apisix.apache.org${guide}`);
    const output = page.locator('article pre').filter({ hasText: 'tools/list: listLabelValues' });
    await expect(output).toHaveText([
      'tools/list: listLabelValues',
      "tools/call: matches Prometheus ['prometheus']",
      'tools/call: rejected missing name',
    ].join('\n'));

    const markdown = await page.request.get(`${guide}index.md`);
    expect(markdown.status()).toBe(200);
    const source = await markdown.text();
    for (const name of ['compose.yaml', 'verify.py']) {
      const path = `/downloads/openapi-to-mcp/${name}`;
      await expect(page.locator(`article a[href="${path}"]`)).toBeVisible();
      expect(source).toContain(`](${path})`);
      const download = await page.request.get(path);
      expect(download.status()).toBe(200);
      expect(await download.body()).toEqual(await readFile(new URL(`../../public${path}`, import.meta.url)));
    }
  });
}
