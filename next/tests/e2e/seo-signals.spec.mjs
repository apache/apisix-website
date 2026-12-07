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
      title: 'gRPC Gateway Proxy & Streaming Guide | Apache APISIX',
      description: 'Configure Apache APISIX as a gRPC gateway to proxy unary and streaming gRPC services over HTTP/2 and TLS (gRPCS) with route-level traffic policies.',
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
});

test('Learning Center guides emit 50-60 char titles, FAQPage JSON-LD, and single visible FAQ sections', async ({ page }) => {
  const guides = [
    {
      path: '/learning-center/what-is-mutual-tls/',
      title: 'What Is mTLS? Mutual TLS vs TLS Guide | Apache APISIX',
      hasBodyFaq: true,
      minFaqCount: 5,
    },
    {
      path: '/learning-center/what-is-grpc/',
      title: 'What Is gRPC? Streaming & API Gateway Guide | Apache APISIX',
      hasBodyFaq: true,
      minFaqCount: 4,
    },
    {
      path: '/learning-center/api-gateway-authentication/',
      title: 'API Gateway Authentication Methods Guide | Apache APISIX',
      hasBodyFaq: true,
      minFaqCount: 4,
    },
    {
      path: '/learning-center/mcp-protocol-ai-gateway/',
      title: 'MCP & AI Gateway Architecture for LLMs | Apache APISIX',
      hasBodyFaq: true,
      minFaqCount: 4,
    },
    {
      path: '/learning-center/open-source-api-gateway-comparison/',
      title: 'Open Source API Gateway Comparison Guide | Apache APISIX',
      hasBodyFaq: true,
      minFaqCount: 4,
    },
    {
      path: '/learning-center/apisix-vs-kong/',
      title: 'APISIX vs Kong: Architecture & Tradeoffs | Apache APISIX',
      hasBodyFaq: false,
      minFaqCount: 3,
    },
  ];

  for (const guide of guides) {
    await page.goto(guide.path);
    await expect(page, guide.path).toHaveTitle(guide.title);
    expect(guide.title.length, `${guide.path} title length`).toBeGreaterThanOrEqual(50);
    expect(guide.title.length, `${guide.path} title length`).toBeLessThanOrEqual(60);

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0, `${guide.path} description length`).toBeGreaterThanOrEqual(120);
    expect(description?.length ?? 0, `${guide.path} description length`).toBeLessThanOrEqual(160);

    const ldBlocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const schemas = ldBlocks.flatMap((raw) => JSON.parse(raw));
    const faqSchema = schemas.find((item) => item['@type'] === 'FAQPage');
    expect(faqSchema, `${guide.path} FAQPage JSON-LD`).toBeTruthy();
    expect(faqSchema.mainEntity.length, `${guide.path} FAQPage items`).toBeGreaterThanOrEqual(guide.minFaqCount);
    for (const entity of faqSchema.mainEntity) {
      expect(entity['@type']).toBe('Question');
      expect(entity.name.length).toBeGreaterThan(10);
      expect(entity.acceptedAnswer?.['@type']).toBe('Answer');
      expect(entity.acceptedAnswer?.text?.length ?? 0).toBeGreaterThan(20);
    }

    if (guide.hasBodyFaq) {
      await expect(page.locator('section.faq'), `${guide.path} avoids duplicate fallback FAQ`).toHaveCount(0);
      await expect(
        page.locator('article h2').filter({ hasText: /^(?:FAQs?|Frequently Asked Questions)$/i }),
        `${guide.path} renders single body FAQ heading`,
      ).toHaveCount(1);
    } else {
      await expect(page.locator('section.faq'), `${guide.path} renders fallback FAQ section`).toHaveCount(1);
    }
  }

  await page.goto('/learning-center/mcp-protocol-ai-gateway/');
  await expect(page.locator('main')).toContainText(
    'Apache APISIX should not be described as a dedicated gateway product for MCP',
  );
});
