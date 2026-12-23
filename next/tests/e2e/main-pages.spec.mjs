import { expect, test } from '@playwright/test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const downloads = require('../../../config/downloads.js');
const schemaOrgPlugin = require('../../../config/schema-org.js');
const pluginGroups = require('../../../website/static/data/plugins.json');
const apisixRelease = downloads.find((project) => project.githubRepo === 'apache/apisix');
const pluginCount = pluginGroups.reduce((total, group) => total + group.plugins.length, 0);
const expectedPluginGroupCounts = {
  Traffic: 17,
  Transformation: 12,
  Authentication: 19,
  Security: 12,
  AI: 13,
  Observability: 25,
  Serverless: 5,
  'Other protocols': 5,
  General: 12,
};
const expectedPluginCategories = {
  'openapi-to-mcp': 'AI',
  'attach-consumer-label': 'Transformation',
  gm: 'Security',
  lago: 'Observability',
  'oas-validator': 'Traffic',
  'ocsp-stapling': 'General',
  workflow: 'Traffic',
};
const socialImage = 'https://apisix.apache.org/img/apache-apisix.png';

async function expectNoPageOverflow(page) {
  const layout = await page.evaluate(() => {
    const root = document.documentElement;
    const overflow = [...document.querySelectorAll('body *')]
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          element: element.tagName.toLowerCase(),
          className: typeof element.className === 'string' ? element.className : '',
          left: Math.round(rect.left),
          right: Math.round(rect.right),
        };
      })
      .filter(({ left, right }) => left < -1 || right > root.clientWidth + 1)
      .slice(0, 5);

    return {
      clientWidth: root.clientWidth,
      scrollWidth: root.scrollWidth,
      overflow,
    };
  });

  expect(layout.scrollWidth, JSON.stringify(layout.overflow)).toBeLessThanOrEqual(layout.clientWidth);
}

async function expectImageLoaded(locator) {
  await locator.scrollIntoViewIfNeeded();
  await expect.poll(() => locator.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
}

async function expectSocialImage(page) {
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', socialImage);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', socialImage);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
}

test('homepage keeps positioning and distinct search-intent paths', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Apache APISIX - Open Source API Gateway & AI Gateway');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Apache APISIX is a dynamic, high-performance, open-source API gateway and AI gateway. Features include load balancing, authentication, rate limiting, AI proxying, LLM load balancing, and 100+ plugins.',
  );
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'The open-source API Gateway & AI Gateway',
  })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/');
  await expect(page.locator('link[rel="alternate"][hreflang="zh"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/zh/');
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/');

  await expect(page.locator('.stat')).toHaveCount(4);
  await expect(page.locator('.stat').nth(0)).toContainText('100+');
  await expect(page.locator('.stat').nth(0)).toContainText('open-source plugins');
  await expect(page.locator('.stat').nth(1)).toContainText('~18k');
  await expect(page.locator('.stat').nth(1)).toContainText('QPS / core');
  await expect(page.locator('.stat').nth(2)).toContainText('0.2 ms');
  await expect(page.locator('.stat').nth(2)).toContainText('added latency');
  await expect(page.locator('.stat').nth(3)).toContainText('Apache 2.0');
  await expect(page.locator('.stat').nth(3)).toContainText('licensed');

  await expect(page.locator('main').getByText(/MCP/i)).toHaveCount(0);
  await expect(page.getByText('~18k', { exact: true })).toBeVisible();
  await expect(page.getByText('0.2 ms', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Prompt transformation' }))
    .toHaveAttribute('href', '/docs/apisix/plugins/ai-prompt-template/');
  await expect(page.getByRole('link', { name: /Understand API gateways/ }))
    .toHaveAttribute('href', '/learning-center/what-is-an-api-gateway/');
  await expect(page.getByRole('link', { name: /Compare API gateway architectures/ }))
    .toHaveAttribute('href', '/learning-center/open-source-api-gateway-comparison/');
  await expect(page.getByText(
    'Apache APISIX is an open-source API gateway for routing, securing, and managing traffic to APIs and microservices at scale.',
    { exact: true },
  )).toBeVisible();
  await expect(page.getByText(/scalable platform for all your APIs/i)).toHaveCount(0);
  await expectNoPageOverflow(page);
});

test('AI Gateway has complete responsive content and valid footer links', async ({ page }, testInfo) => {
  await page.goto('/ai-gateway/');

  await expect(page).toHaveTitle('Open-Source AI Gateway for LLMs and AI Agents | Apache APISIX');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Use Apache APISIX as an open-source AI and LLM gateway for multi-provider proxying, load balancing, retries, token limits, prompt controls, RAG, and gateway-level observability.',
  );
  await expect(page.getByRole('heading', {
    level: 1,
    name: 'Open-Source AI Gateway for LLMs and AI Agents',
  })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/ai-gateway/');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/ai-gateway/');
  await expect(page.locator('link[rel="alternate"][hreflang="zh"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/zh/ai-gateway/');
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/ai-gateway/');

  await expect(page.locator('.feature')).toHaveCount(8);
  const documentedPlugins = [
    'ai-proxy',
    'ai-proxy-multi',
    'ai-rate-limiting',
    'ai-rag',
    'ai-prompt-guard',
    'ai-cache',
    'ai-lakera-guard',
  ];
  await Promise.all(documentedPlugins.map((plugin) => (
    expect(page.locator(`main a[href="/docs/apisix/plugins/${plugin}/"]`).first()).toBeVisible()
  )));
  await expect(page.locator('main a[href="/blog/2025/03/06/what-is-an-ai-gateway/"]').first())
    .toBeVisible();
  await expect(page.locator('main a[href="/blog/2025/03/21/ai-gateway-vs-api-gateway-differences-explained/"]'))
    .toBeVisible();
  await expect(page.locator('main')).not.toContainText('MCP Gateway');
  await expect(page.locator('main')).not.toContainText('MCP support');
  await expect(page.locator('main')).not.toContainText('0 vendor lock-in');
  await expect(page.locator('main')).not.toContainText(/20\+\s+(model\s+)?providers/i);
  await expect(page.locator('main')).not.toContainText('before requests reach an LLM provider');
  const cacheFeature = page.locator('.feature').filter({ hasText: 'AI response caching' });
  await expect(cacheFeature).toContainText('ai-proxy or ai-proxy-multi');
  await expect(cacheFeature.locator('img')).toHaveAttribute('src', '/img/ai-gateway/ai-cache.svg');
  await expectImageLoaded(cacheFeature.locator('img'));
  await expect(page.locator('.feature').filter({ hasText: 'Lakera Guard integration' }))
    .toContainText('ai-proxy or ai-proxy-multi');
  await expectImageLoaded(page.locator('.architecture-image'));
  await expectNoPageOverflow(page);

  if (testInfo.project.name === 'mobile-chrome') {
    const visualClearance = await page.evaluate(() => {
      const hero = document.querySelector('.ai-hero').getBoundingClientRect();
      const facts = document.querySelector('.hero-facts').getBoundingClientRect();
      return Math.round(hero.bottom - facts.bottom);
    });
    expect(visualClearance).toBeGreaterThan(280);
  }

  await expect(page.locator('footer a[href="/docs/general/events/"]')).toHaveText('Events');
  await expect(page.locator('footer a[href="/user-stories/"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /What is an AI gateway/i }))
    .toHaveAttribute('href', '/blog/2025/03/06/what-is-an-ai-gateway/');
  await expect(page.getByRole('link', { name: 'Read the AI Gateway learning guide' }))
    .toHaveAttribute('href', '/learning-center/mcp-protocol-ai-gateway/');
  await expect(page.getByRole('link', { name: 'Explore the AI proxy plugin docs' }))
    .toHaveAttribute('href', '/docs/apisix/plugins/ai-proxy/');
});

test('Learning Center and AI Gateway article expose aligned search metadata', async ({ page }) => {
  await page.goto('/learning-center/');
  await expect(page).toHaveTitle('API Gateway Guides & Tutorials | Apache APISIX');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Apache APISIX guides to API gateway concepts, authentication, security, Kubernetes, and gateway comparisons.',
  );
  await expect(page.getByRole('heading', { level: 1, name: 'API Gateway Guides & Tutorials' })).toBeVisible();

  await page.goto('/learning-center/what-is-an-api-gateway/');
  await expect(page).toHaveTitle('What is an API Gateway? Definition, Benefits & Use Cases | Apache APISIX');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /API Gateway/);
  await expect(page.getByRole('link', { name: /AI gateway/i }).first())
    .toHaveAttribute('href', '/ai-gateway/');

  await page.goto('/blog/2025/03/06/what-is-an-ai-gateway/');
  await expect(page).toHaveTitle('What Is an AI Gateway? Concept and Core Features | Apache APISIX');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Learn how an AI gateway manages LLM traffic with provider integrations, model routing, token limits, security, semantic caching, and observability.',
  );
  await expect(page.getByRole('link', { name: 'Apache APISIX AI Gateway' })).toHaveAttribute('href', '/ai-gateway/');
  await expect(page.getByRole('link', { name: 'API gateway security best practices' }))
    .toHaveAttribute('href', '/learning-center/api-gateway-security/');
});

test('Chinese AI Gateway keeps English-only learning links resolvable', async ({ page }) => {
  await page.goto('/zh/ai-gateway/');
  await expect(page.getByRole('link', { name: '阅读 AI 网关学习指南' }))
    .toHaveAttribute('href', '/learning-center/mcp-protocol-ai-gateway/');
});

test('Chinese AI Gateway preserves localized ownership and documented capabilities', async ({ page }) => {
  await page.goto('/zh/ai-gateway/');

  await expect(page).toHaveTitle('面向 LLM 与 AI Agent 的开源 AI 网关 | Apache APISIX');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    '使用 Apache APISIX 构建开源 AI 与 LLM 网关，提供多提供商代理、负载均衡、重试、token 限制、提示词控制、RAG 和网关层可观测能力。',
  );
  await expect(page.getByRole('heading', {
    level: 1,
    name: '面向 LLM 与 AI Agent 的开源 AI 网关',
  })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/zh/ai-gateway/');
  await expect(page.locator('main a[href="/zh/docs/apisix/plugins/ai-proxy/"]').first()).toBeVisible();
  await expect(page.locator('main a[href="/zh/blog/2025/03/06/what-is-an-ai-gateway/"]').first())
    .toBeVisible();
  await expect(page.locator('main')).not.toContainText('MCP Gateway');
  await expect(page.locator('main')).not.toContainText('MCP support');
  await expect(page.locator('main')).not.toContainText(/20\+\s+(model\s+)?providers/i);
  await expect(page.locator('main')).not.toContainText('在请求到达 LLM 提供商之前');
  await expect(page.locator('.feature').filter({ hasText: 'AI 响应缓存' }))
    .toContainText('ai-proxy 或 ai-proxy-multi');
  await expectNoPageOverflow(page);
});

test('Plugin Hub renders the complete catalog without page overflow', async ({ page }, testInfo) => {
  await page.goto('/plugins/');

  const pluginNames = pluginGroups.flatMap((group) => group.plugins.map((plugin) => plugin.name));
  expect(pluginCount).toBe(120);
  expect(new Set(pluginNames).size).toBe(pluginCount);
  expect(Object.fromEntries(pluginGroups.map((group) => [group.groupName, group.plugins.length])))
    .toEqual(expectedPluginGroupCounts);
  await expect(page.getByRole('heading', { level: 1, name: 'Powerful plugins. Open integrations.' }))
    .toBeVisible();
  await expect(page.getByTestId('plugin-group')).toHaveCount(pluginGroups.length);
  await expect(page.getByTestId('plugin-card')).toHaveCount(pluginCount);
  await expect(page.locator('[data-plugin="ai-proxy"]'))
    .toHaveAttribute('href', '/docs/apisix/plugins/ai-proxy/');
  await expectImageLoaded(page.locator('[data-plugin="ai-proxy"] img'));
  await expect(page.locator('#AI [data-plugin="openapi-to-mcp"]'))
    .toHaveAttribute('href', '/docs/apisix/plugins/openapi-to-mcp/');
  for (const [plugin, category] of Object.entries(expectedPluginCategories)) {
    await expect(page.locator(`[id="${category}"] [data-plugin="${plugin}"]`)).toHaveCount(1);
  }
  await expect(page.locator('[data-plugin="limit-req"] use'))
    .toHaveAttribute('href', '#iconlimit-req');
  await expect(page.locator('symbol#iconlimit-req')).toHaveCount(1);
  await expect(page.locator('main')).toHaveCount(1);
  await expectSocialImage(page);
  await expectNoPageOverflow(page);

  if (testInfo.project.name === 'mobile-chrome') {
    const categoryNav = await page.locator('.category-nav nav').evaluate((nav) => ({
      clientWidth: nav.clientWidth,
      scrollWidth: nav.scrollWidth,
    }));
    expect(categoryNav.scrollWidth).toBeGreaterThan(categoryNav.clientWidth);
  }
});

test('Downloads exposes release artifacts, signatures, and checksums', async ({ page }) => {
  await page.goto('/downloads/');

  await expect(page.getByRole('heading', { level: 1, name: 'Downloads' })).toBeVisible();
  await expect(page.getByTestId('download-project')).toHaveCount(downloads.length);
  for (const project of downloads) {
    const sourceVersion = project.sourceVersion ?? project.version;
    expect(project.downloadPath).toContain(`/${sourceVersion}/`);
  }

  const apisix = page.locator('[data-project="apache/apisix"]');
  await expect(apisix).toContainText(apisixRelease.version);
  await apisix.locator('summary').click();
  await expect(apisix.getByRole('link', { name: 'ASC', exact: true })).toBeVisible();
  await expect(apisix.getByRole('link', { name: 'SHA512', exact: true })).toBeVisible();
  await expect(apisix.getByRole('link', { name: `ASF source ${apisixRelease.version}` }))
    .toHaveAttribute('href', `https://www.apache.org/dyn/closer.cgi/${apisixRelease.downloadPath}.tgz`);
  await expectSocialImage(page);
  await expectNoPageOverflow(page);
});

test('Chinese routes keep localized primary content', async ({ page }) => {
  await page.goto('/zh/');
  await expect(page).toHaveTitle('Apache APISIX - 开源 API 网关与 AI 网关');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Apache APISIX 是一个动态、高性能的开源 API 网关和 AI 网关，提供负载均衡、身份认证、限流限速、AI 代理、LLM 负载均衡等能力和 100+ 插件。',
  );
  await expect(page.getByRole('heading', { level: 1, name: '开源 API 网关与 AI 网关' }))
    .toBeVisible();
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/zh/');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/');
  await expect(page.locator('link[rel="alternate"][hreflang="zh"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/zh/');
  await expect(page.getByRole('link', { name: /学习核心概念/ }))
    .toHaveAttribute('href', '/zh/learning-center/');
  await expect(page.getByRole('link', { name: /查看 API 网关对比与选型内容/ }))
    .toHaveAttribute('href', '/zh/comparisons/');
  await expect(page.getByText(
    'Apache APISIX 是云原生开源 API 网关，可用于大规模 API 和微服务流量的路由、安全与流量管理。',
    { exact: true },
  )).toBeVisible();
  await expect(page.getByText(/可扩展的管理平台/)).toHaveCount(0);
  await expect(page.locator('main').getByText(/MCP/i)).toHaveCount(0);
  await expectNoPageOverflow(page);

  await page.goto('/zh/ai-gateway/');
  await expect(page.getByRole('heading', { level: 1, name: '面向 LLM 与 AI Agent 的开源 AI 网关' }))
    .toBeVisible();
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveAttribute('href', 'https://apisix.apache.org/zh/ai-gateway/');
  await expectNoPageOverflow(page);

  await page.goto('/zh/plugins/');
  await expect(page.getByRole('heading', { level: 1, name: '强大的插件，开放的集成。' }))
    .toBeVisible();
  await expect(page.getByTestId('plugin-card')).toHaveCount(pluginCount);
  await expectNoPageOverflow(page);

  await page.goto('/zh/downloads/');
  await expect(page.getByRole('heading', { level: 1, name: '下载' })).toBeVisible();
  await expect(page.getByTestId('download-project')).toHaveCount(downloads.length);
  await expectNoPageOverflow(page);
});

test('final overlay retains Docusaurus-owned routes', async ({ page }) => {
  test.setTimeout(60_000);
  test.skip(process.env.EXPECT_DOCUSARUS_ROUTES !== 'true', 'Only runs against the final overlaid tree');

  for (const route of ['/team/', '/contribute/', '/edit/', '/search/']) {
    const response = await page.request.get(route);
    const html = await response.text();

    expect(response.ok()).toBeTruthy();
    expect(html).toContain('name="generator" content="Docusaurus');
    expect(html).toContain('id="__docusaurus"');
  }

  const siteOrigin = new URL(process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4321').origin;
  await page.route('**/*', async (route) => {
    if (new URL(route.request().url()).origin === siteOrigin) {
      await route.continue();
    } else {
      await route.abort();
    }
  });

  for (const route of ['/team/', '/contribute/', '/search/']) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#__docusaurus')).toHaveCount(1);
    const ldBlocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const docusaurusSchemas = ldBlocks.flatMap((raw) => JSON.parse(raw));
    const org = docusaurusSchemas.find((item) => item['@type'] === 'Organization');
    expect(org?.sameAs).toEqual([
      'https://github.com/apache/apisix',
      'https://www.wikidata.org/wiki/Q89693754',
      'https://projects.apache.org/project.html?apisix',
      'https://twitter.com/ApacheAPISIX',
      'https://www.youtube.com/channel/UCgPD18cMhOg5rmPVnQhAC8g',
    ]);
    expect(org?.parentOrganization).toEqual({
      '@type': 'Organization',
      name: 'The Apache Software Foundation',
      url: 'https://www.apache.org/',
    });
    await expectNoPageOverflow(page);
  }
});

test('homepage and downloads emit valid Organization, SoftwareApplication, and SoftwareSourceCode JSON-LD across locales and match Docusaurus schema-org', async ({ page }) => {
  const expectedSameAs = [
    'https://github.com/apache/apisix',
    'https://www.wikidata.org/wiki/Q89693754',
    'https://projects.apache.org/project.html?apisix',
    'https://twitter.com/ApacheAPISIX',
    'https://www.youtube.com/channel/UCgPD18cMhOg5rmPVnQhAC8g',
  ];
  const expectedAsfOrg = {
    '@type': 'Organization',
    name: 'The Apache Software Foundation',
    url: 'https://www.apache.org/',
  };
  const docusaurusHeadSchemas = JSON.parse(
    schemaOrgPlugin().injectHtmlTags().headTags[0].innerHTML,
  );

  for (const route of ['/', '/downloads/', '/zh/', '/zh/downloads/']) {
    await page.goto(route);
    const schemas = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    );
    const website = schemas.find((item) => item['@type'] === 'WebSite');
    const org = schemas.find((item) => item['@type'] === 'Organization');
    const app = schemas.find((item) => item['@type'] === 'SoftwareApplication');
    const source = schemas.find((item) => item['@type'] === 'SoftwareSourceCode');

    expect([website, org]).toEqual(docusaurusHeadSchemas);
    expect(org?.sameAs).toEqual(expectedSameAs);
    expect(org?.parentOrganization).toEqual(expectedAsfOrg);

    expect(app?.['@id']).toBe('https://apisix.apache.org/#software');
    expect(app?.sameAs).toEqual(expectedSameAs);
    expect(app?.author).toEqual(expectedAsfOrg);
    expect(app).not.toHaveProperty('codeRepository');

    expect(source).toEqual({
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: 'Apache APISIX',
      codeRepository: 'https://github.com/apache/apisix',
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      sameAs: expectedSameAs,
      targetProduct: { '@id': 'https://apisix.apache.org/#software' },
    });
  }
});
