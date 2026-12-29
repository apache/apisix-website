import { expect, test } from '@playwright/test';
import {
  API7_OWNED_DOC_SAMPLES,
  APISIX_OWNED_DOCS,
  SITE,
} from '../fixtures/documentation-search-signals.mjs';

async function alternateMap(page) {
  return page.locator('link[rel="alternate"][hreflang]').evaluateAll((links) => Object.fromEntries(
    links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]),
  ));
}

test('real document translations emit reciprocal hreflang', async ({ page }) => {
  const en = 'https://apisix.apache.org/docs/apisix/installation-guide/';
  const zh = 'https://apisix.apache.org/zh/docs/apisix/installation-guide/';

  await page.goto('/docs/apisix/installation-guide/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', en);
  expect(await alternateMap(page)).toEqual({ en, zh, 'x-default': en });

  await page.goto('/zh/docs/apisix/installation-guide/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', zh);
  expect(await alternateMap(page)).toEqual({ en, zh, 'x-default': en });
});

test('untranslated Chinese fallback docs canonicalize to English without hreflang', async ({ page }) => {
  await page.goto('/zh/docs/apisix/deployment-modes/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://apisix.apache.org/docs/apisix/deployment-modes/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
});

API7_OWNED_DOC_SAMPLES.forEach(({ path, canonical }) => {
  test(`API7-owned APISIX doc retains its cross-site canonical: ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    expect(new URL(page.url()).pathname, path).toBe(path);
    expect(new URL(page.url()).hostname, path).not.toBe(new URL(canonical).hostname);
    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute('href', canonical);
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute('content', 'index,follow');
    await expect(page.locator('link[rel="alternate"][hreflang]'), path).toHaveCount(0);
  });
});

APISIX_OWNED_DOCS.forEach((path) => {
  test(`APISIX-owned current doc remains self-canonical: ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    expect(new URL(page.url()).pathname, path).toBe(path);
    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute(
      'href',
      `${SITE}${path}`,
    );
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute('content', 'index,follow');
  });
});

test('selected APISIX docs use intent-specific SEO metadata', async ({ page }) => {
  const cases = [
    {
      path: '/docs/apisix/FAQ/',
      title: 'Apache APISIX FAQ: API Gateway Questions | Apache APISIX',
      description: 'Answers to common Apache APISIX questions about API gateway routing, authentication, plugins, configuration, and troubleshooting.',
    },
    {
      path: '/docs/apisix/http3/',
      title: 'HTTP/3 and QUIC in Apache APISIX | Apache APISIX',
      description: 'Learn how Apache APISIX supports HTTP/3 and QUIC, including transport behavior, TLS requirements, and configuration considerations.',
    },
    {
      path: '/docs/apisix/mtls/',
      title: 'mTLS Authentication & Client Certificates | Apache APISIX',
      description: 'Configure mutual TLS (mTLS) client certificate authentication in Apache APISIX for client-to-gateway routes, upstream services, and the Admin API.',
    },
    {
      path: '/docs/apisix/tutorials/client-to-apisix-mtls/',
      title: 'Client-to-Gateway mTLS Certificate Setup | Apache APISIX',
      description: 'Configure client-to-gateway mutual TLS (mTLS) in Apache APISIX with OpenSSL CA, server, and client X.509 certificates and SNI SSL verification.',
    },
    {
      path: '/docs/apisix/grpc-proxy/',
      title: 'gRPC Gateway Proxy over HTTP/2 & gRPCS | Apache APISIX',
      description: 'Configure Apache APISIX to proxy gRPC and TLS-encrypted gRPCS services over encrypted or plaintext HTTP/2 routes and verify calls with grpcurl.',
    },
    {
      path: '/docs/apisix/plugins/lago/',
      title: 'Lago Plugin | Apache APISIX',
      description: 'Configure the Apache APISIX Lago plugin to report API usage and billing events to Lago.',
    },
    {
      path: '/docs/apisix/plugins/ext-plugin-post-resp/',
      title: 'ext-plugin-post-resp | Apache APISIX',
      description: 'Configure ext-plugin-post-resp to run an external response-phase plugin through the Apache APISIX Plugin Runner.',
    },
  ];

  for (const entry of cases) {
    await page.goto(entry.path);
    await expect(page).toHaveTitle(entry.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', entry.description);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.title.replace(' | Apache APISIX', ''));
  }
});

test('selected Ingress docs use intent-specific SEO metadata', async ({ page }) => {
  test.skip(
    process.env.EXPECT_DOCUSARUS_ROUTES !== 'true',
    'Ingress Controller docs are synced only in the final overlaid tree',
  );

  const cases = [
    {
      path: '/docs/ingress-controller/concepts/gateway-api/',
      title: 'Kubernetes Gateway API with APISIX Ingress Controller | Apache APISIX',
      description: 'Use Kubernetes Gateway API resources with the Apache APISIX Ingress Controller to manage gateways, listeners, routes, and backend services.',
    },
    {
      path: '/docs/ingress-controller/reference/apisix-ingress-controller/annotation/',
      title: 'APISIX Ingress Controller Annotation Reference | Apache APISIX',
      description: 'Reference for APISIX Ingress Controller annotations, including routing, CORS, proxy, and request behavior settings.',
    },
  ];

  for (const entry of cases) {
    await page.goto(entry.path);
    await expect(page).toHaveTitle(entry.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', entry.description);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry.title.replace(' | Apache APISIX', ''));
  }
});

test('blog hreflang exists only for verified source pairs', async ({ page }) => {
  const en = 'https://apisix.apache.org/blog/2026/07/31/2026-jul-monthly-report/';
  const zh = 'https://apisix.apache.org/zh/blog/2026/07/31/2026-jul-monthly-report/';

  await page.goto('/blog/2026/07/31/2026-jul-monthly-report/');
  expect(await alternateMap(page)).toEqual({ en, zh, 'x-default': en });

  await page.goto('/zh/blog/2022/11/25/how-apisix-support-1000-pods/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://apisix.apache.org/zh/blog/2022/11/25/how-apisix-support-1000-pods/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.locator('header a[title="English"]')).toHaveAttribute('href', '/blog/');
});

test('explicit translation keys pair blog posts published on different dates', async ({ page }) => {
  const en = 'https://apisix.apache.org/blog/2023/03/10/release-apache-apisix-3.2.0/';
  const zh = 'https://apisix.apache.org/zh/blog/2023/03/09/release-apache-apisix-3.2.0/';

  await page.goto('/blog/2023/03/10/release-apache-apisix-3.2.0/');
  expect(await alternateMap(page)).toEqual({ en, zh, 'x-default': en });

  await page.goto('/zh/blog/2023/03/09/release-apache-apisix-3.2.0/');
  expect(await alternateMap(page)).toEqual({ en, zh, 'x-default': en });
});

test('English and Chinese blog feeds are published as valid RSS and Atom', async ({ request }) => {
  for (const [path, type, root] of [
    ['/blog/rss.xml', 'application/rss+xml', '<rss'],
    ['/blog/atom.xml', 'application/atom+xml', '<feed'],
    ['/zh/blog/rss.xml', 'application/rss+xml', '<rss'],
    ['/zh/blog/atom.xml', 'application/atom+xml', '<feed'],
  ]) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    expect(response.headers()['content-type'], path).toMatch(
      new RegExp(`(?:${type.replace('+', '\\+')}|application/xml|text/xml)`),
    );
    const body = await response.text();
    expect(body, path).toContain(root);
    expect(body, path).toContain('<title>Apache APISIX');
  }
});

test('emits accurate text/markdown alternates and deduplicated llms.txt / llms-full.txt indexes', async ({ page, request }) => {
  const enDoc = '/docs/apisix/installation-guide/';
  const zhTranslatedDoc = '/zh/docs/apisix/installation-guide/';
  const zhFallbackDoc = '/zh/docs/apisix/deployment-modes/';
  const enFallbackTarget = 'https://apisix.apache.org/docs/apisix/deployment-modes/index.md';

  await page.goto(enDoc);
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
    'href',
    `${SITE}${enDoc}index.md`,
  );

  await page.goto(zhTranslatedDoc);
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
    'href',
    `${SITE}${zhTranslatedDoc}index.md`,
  );

  await page.goto(zhFallbackDoc);
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
    'href',
    enFallbackTarget,
  );

  await page.goto('/ai-gateway/');
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveCount(0);

  await page.goto('/zh/articles/Apache-APISIX-From-OpenSource-Commercialization/');
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
    'href',
    `${SITE}/articles/Apache-APISIX-From-OpenSource-Commercialization/index.md`,
  );
  const zhArticleFallbackRes = await request.get('/zh/articles/Apache-APISIX-From-OpenSource-Commercialization/index.md');
  expect(zhArticleFallbackRes.status()).toBe(404);

  for (const ecoPath of ['/integrations/redis/', '/zh/integrations/redis/']) {
    await page.goto(ecoPath);
    await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
      'href',
      `${SITE}${ecoPath}index.md`,
    );
    const ecoRes = await request.get(`${ecoPath}index.md`);
    expect(ecoRes.status()).toBe(200);
  }

  const enTwinRes = await request.get(`${enDoc}index.md`);
  expect(enTwinRes.status()).toBe(200);
  expect(await enTwinRes.text()).toContain(`Source: ${SITE}${enDoc}`);

  const zhTwinRes = await request.get(`${zhTranslatedDoc}index.md`);
  expect(zhTwinRes.status()).toBe(200);
  expect(await zhTwinRes.text()).toContain(`Source: ${SITE}${zhTranslatedDoc}`);

  const zhFallbackTwinRes = await request.get(`${zhFallbackDoc}index.md`);
  expect(zhFallbackTwinRes.status()).toBe(404);

  const llmsRes = await request.get('/llms.txt');
  expect(llmsRes.status()).toBe(200);
  const llmsBody = await llmsRes.text();
  expect(Buffer.byteLength(llmsBody, 'utf8')).toBeLessThanOrEqual(32_768);
  expect(llmsBody).toContain(`${SITE}/llms-full.txt`);
  expect(llmsBody).toContain(`${SITE}/docs/apisix/getting-started/README/index.md`);

  const llmsFullRes = await request.get('/llms-full.txt');
  expect(llmsFullRes.status()).toBe(200);
  const llmsFullBody = await llmsFullRes.text();
  expect(llmsFullBody).toContain(`${SITE}${enDoc}index.md`);
  expect(llmsFullBody).toContain(`${SITE}${zhTranslatedDoc}index.md`);
  expect(llmsFullBody).not.toContain(`${SITE}${zhFallbackDoc}index.md`);

  for (const home of ['/', '/zh/']) {
    const twin = `${home}index.md`;
    await page.goto(home);
    await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute('href', SITE + twin);
    const response = await request.get(twin);
    expect(response.status()).toBe(200);
    const text = await response.text();
    expect(text.startsWith(`# ${await page.locator('main h1').innerText()}\n\nSource: ${SITE}${home}\n`)).toBe(true);
    expect(text).toContain(await page.locator('main .lead').innerText());
    expect(text).toContain(`](${SITE}${home}docs/apisix/getting-started/README/)`);
    for (const catalog of [llmsBody, llmsFullBody]) {
      expect(catalog.split(`](${SITE}${twin})`)).toHaveLength(2);
    }
  }

  for (const path of ['/zh/blog/2023/09/26/bi-weekly%20report/', '/zh/blog/2022/11/28/a-poor-man%E2%80%98s-api/']) {
    const twin = `${path}index.md`;
    expect(llmsFullBody).toContain(`](${SITE}${twin})`);
    await page.goto(path);
    await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute('href', SITE + twin);
    const response = await request.get(twin);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(`\nSource: ${SITE}${path}\n`);
  }
});

test('Learning Center readers can follow curated recommendations in order', async ({ page }) => {
  await page.goto('/learning-center/apisix-vs-kong/');
  const cards = page.locator('section.related-posts a.post-card');
  const comparison = '/learning-center/open-source-api-gateway-comparison/';
  expect(await cards.evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual([
    comparison,
    '/learning-center/kubernetes-api-gateway/',
    '/learning-center/apisix-vs-nginx/',
  ]);
  await cards.first().click();
  await expect(page).toHaveURL(comparison);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE + comparison);
});

test('Learning Center guides emit 50-60 char titles, FAQPage JSON-LD, and single visible FAQ sections', async ({ page }) => {
  test.slow();

  const pinnedTitles = new Map([
    ['/learning-center/what-is-an-api-gateway/', 'What is an API Gateway? Definition, Benefits & Use Cases | Apache APISIX'],
    ['/learning-center/what-is-mutual-tls/', 'What Is mTLS? Mutual TLS vs TLS Guide | Apache APISIX'],
    ['/learning-center/what-is-grpc/', 'What Is gRPC? Streaming & API Gateway Guide | Apache APISIX'],
    ['/learning-center/api-gateway-authentication/', 'API Gateway Authentication Methods Guide | Apache APISIX'],
    ['/learning-center/mcp-protocol-ai-gateway/', 'MCP & AI Gateway Architecture for LLMs | Apache APISIX'],
    ['/learning-center/open-source-api-gateway-comparison/', 'Open Source API Gateway Comparison Guide | Apache APISIX'],
    ['/learning-center/apisix-vs-kong/', 'APISIX vs Kong: Architecture & Tradeoffs | Apache APISIX'],
    ['/learning-center/api-monetization-guide/', 'API Monetization Models & Gateway Guide | Apache APISIX'],
    ['/learning-center/api-governance/', 'API Governance: Framework and Best Practices | Apache APISIX'],
  ]);
  const fallbackFaqGuides = new Set([
    '/learning-center/api-gateway-vs-load-balancer/',
    '/learning-center/apisix-vs-aisix/',
    '/learning-center/apisix-vs-kong/',
    '/learning-center/apisix-vs-traefik/',
  ]);

  await page.goto('/learning-center/archive/');
  const guidePaths = [...new Set(
    await page.locator('.archive-list a[href^="/learning-center/"]').evaluateAll(
      (links) => links.map((link) => link.getAttribute('href')).filter(Boolean),
    ),
  )];
  expect(guidePaths.length).toBeGreaterThanOrEqual(22);

  for (const guidePath of guidePaths) {
    await page.goto(guidePath);
    const related = await page.locator('section.related-posts a.post-card')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(related, guidePath).toHaveLength(3);
    expect(new Set(related).size, guidePath).toBe(3);
    expect(related, guidePath).not.toContain(guidePath);
    for (const target of related) expect(guidePaths, guidePath).toContain(target);

    const actualTitle = await page.title();
    if (pinnedTitles.has(guidePath)) {
      expect(actualTitle, `${guidePath} pinned title`).toBe(pinnedTitles.get(guidePath));
    }
    if (guidePath !== '/learning-center/what-is-an-api-gateway/') {
      expect(actualTitle.length, `${guidePath} title length (${actualTitle})`).toBeGreaterThanOrEqual(50);
      expect(actualTitle.length, `${guidePath} title length (${actualTitle})`).toBeLessThanOrEqual(60);
    }

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0, `${guidePath} description length`).toBeGreaterThanOrEqual(120);
    expect(description?.length ?? 0, `${guidePath} description length`).toBeLessThanOrEqual(160);

    const ldBlocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const schemas = ldBlocks.flatMap((raw) => JSON.parse(raw));
    const faqSchema = schemas.find((item) => item['@type'] === 'FAQPage');
    expect(faqSchema, `${guidePath} FAQPage JSON-LD`).toBeTruthy();
    expect(faqSchema.mainEntity.length, `${guidePath} FAQPage items`).toBeGreaterThanOrEqual(3);
    for (const entity of faqSchema.mainEntity) {
      expect(entity['@type']).toBe('Question');
      expect(entity.name.length).toBeGreaterThan(10);
      expect(entity.acceptedAnswer?.['@type']).toBe('Answer');
      expect(entity.acceptedAnswer?.text?.length ?? 0).toBeGreaterThan(20);
    }

    await expect(
      page.locator('article h2').filter({ hasText: /^(?:FAQs?|Frequently asked questions)$/i }),
      `${guidePath} renders exactly one H2 FAQ heading`,
    ).toHaveCount(1);
    await expect(
      page.locator('article h3').filter({ hasText: /^(?:FAQs?|Frequently asked questions)$/i }),
      `${guidePath} does not demote FAQ section heading to H3`,
    ).toHaveCount(0);
    await expect(
      page.locator('section.faq'),
      `${guidePath} fallback FAQ section presence`,
    ).toHaveCount(fallbackFaqGuides.has(guidePath) ? 1 : 0);
  }

  await page.goto('/learning-center/mcp-protocol-ai-gateway/');
  await expect(page.locator('main')).toContainText(
    'Apache APISIX should not be described as a dedicated gateway product for MCP',
  );
});

for (const prefix of ['', '/zh']) {
  test(`tracing guide is linked and publishes a local cover with absolute metadata (${prefix || 'en'})`, async ({ page }) => {
    const path = '/blog/2026/12/13/ai-gateway-opentelemetry-tracing/';
    const cover = '/img/ai-gateway/jaeger-chat.png';
    const canonical = SITE + prefix + path;
    await page.goto(`${prefix}/blog/2022/02/28/apisix-integration-opentelemetry-plugin/`, { waitUntil: 'domcontentloaded' });
    await page.locator(`article.prose p a[href="${prefix}${path}"]`).click();
    await expect(page).toHaveURL(prefix + path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
    expect(await alternateMap(page)).toEqual({
      en: SITE + path, zh: SITE + '/zh' + path, 'x-default': SITE + path,
    });

    const image = page.locator('article.prose img');
    await expect(image).toHaveAttribute('src', cover);
    await expect(image).toHaveAttribute('alt', /Jaeger.*chat.*local-ai.*200/);
    await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', SITE + cover);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', SITE + cover);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    expect(schema.find((entry) => entry['@type'] === 'BlogPosting')).toMatchObject({
      mainEntityOfPage: canonical, image: SITE + cover,
    });

    const header = '-H "traceparent: 00-${trace_id}-${parent_id}-01"';
    await expect(page.locator('article pre').filter({ hasText: header })).toHaveCount(1);
    const markdown = await page.request.get(prefix + path + 'index.md');
    expect(markdown.status()).toBe(200);
    expect(await markdown.text()).toContain(header);
  });
}
