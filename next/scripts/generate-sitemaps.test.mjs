import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
// Test-only XML parser; production sitemap generation has no parser dependency.
// eslint-disable-next-line import/no-extraneous-dependencies
import sax from 'sax';
import {
  API7_OWNED_DOC_SAMPLES,
  APISIX_OWNED_DOCS,
  HISTORICAL_NOINDEX_DOCS,
} from '../tests/fixtures/documentation-search-signals.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const generator = path.join(root, 'scripts/generate-sitemaps.mjs');
const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'apisix-sitemap-'));
const SITE = 'https://apisix.apache.org';

function pathToDirectory(urlPath) {
  return urlPath.replace(/^\//, '').replace(/\/$/, '');
}

function writePage(url, { canonical, robots } = {}) {
  const dir = path.join(dist, url);
  fs.mkdirSync(dir, { recursive: true });
  const pagePath = url ? `/${url}/` : '/';
  const canonicalTag = canonical === false
    ? ''
    : `<link data-test="canonical" href="${canonical ?? `${SITE}${pagePath}`}" rel="canonical">`;
  const robotsTag = robots ? `<meta content="${robots}" name="robots">` : '';
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><head>${canonicalTag}${robotsTag}</head>`);
}

const pages = [
  '',
  '404',
  'learning-center',
  'learning-center/mcp-protocol-ai-gateway',
  'integrations',
  'integrations/redis',
  'cookbooks',
  'cookbooks/redis-ai-cache',
  'learning-center/tags/ai-gateway',
  'learning-center/page/2',
  'learning-center/archive',
  'articles/Apache-APISIX-Incubator-Journey',
  'docs/general/blog/page/overview',
  'articles/page/2',
  'articles/archive',
  'events/archive',
  'blog/2026/07/28/release-notes',
  'blog/2026/07/28/apisix-unity-group-q&a',
  'blog/page/2',
  'blog/archive',
  'docs/apisix/3.17',
  'docs/apisix/3.17/plugins/cors',
  'docs/docker/apisix-3.17.0',
  'docs/docker/apisix-3.17.0/build',
  'docs/apisix/next',
  'docs/apisix/next/plugins/cors',
  'docs/apisix/tags/plugins',
  'docs/apisix/upgrade-guide-from-2.15.x-to-3.0.0',
  'docs/ingress-controller/FAQ',
  'search',
  'edit',
  'zh/edit',
  'zh',
  'zh/learning-center',
  'zh/integrations',
  'zh/integrations/redis',
  'zh/cookbooks',
  'zh/cookbooks/redis-ai-cache',
  'zh/learning-center/tags/api-gateway',
  'zh/articles/page/2',
  'zh/events/archive',
  'zh/blog/page/2',
  'zh/blog/2026/07/28/bi-weekly report',
  'zh/docs/ingress-controller/2.1.0/overview',
  'zh/docs/ingress-controller/FAQ',
  'zh/docs/apisix/next/plugins/cors',
  'zh/docs/apisix/tags/plugins',
  'zh/search',
];

try {
  pages.forEach(writePage);
  // Astro serializes ampersands as numeric entities and the final export uses named ones.
  writePage('blog/numeric-q&a', { canonical: SITE + '/blog/numeric-q&#38;a/' });
  writePage('blog/named-q&a', { canonical: SITE + '/blog/named-q&amp;a/' });
  writePage('external-canonical', { canonical: 'https://docs.api7.ai/hub/cors' });
  API7_OWNED_DOC_SAMPLES.forEach(({ path: urlPath, canonical }) => {
    writePage(pathToDirectory(urlPath), { canonical });
  });
  APISIX_OWNED_DOCS.forEach((urlPath) => writePage(pathToDirectory(urlPath)));
  HISTORICAL_NOINDEX_DOCS.forEach((urlPath) => {
    writePage(pathToDirectory(urlPath), { robots: 'noindex,follow' });
  });
  writePage('zh/untranslated-doc', { canonical: `${SITE}/docs/untranslated-doc/` });
  writePage('noindex-page', { robots: 'noindex,follow' });
  writePage('missing-canonical', { canonical: false });
  const result = spawnSync(process.execPath, [generator, '--dist', dist], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);

  const en = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
  const zh = fs.readFileSync(path.join(dist, 'zh/sitemap.xml'), 'utf8');
  sax.parser(true).write(en).close();
  sax.parser(true).write(zh).close();
  assert.doesNotMatch(en + zh, /<lastmod>/, 'do not label every URL with the build date');

  const excluded = [
    'learning-center/tags/ai-gateway',
    'learning-center/page/2',
    'learning-center/archive',
    'articles/page/2',
    'articles/archive',
    'events/archive',
    'blog/page/2',
    'blog/archive',
    'zh/learning-center/tags/api-gateway',
    'zh/articles/page/2',
    'zh/events/archive',
    'zh/blog/page/2',
    'docs/apisix/3.17',
    'docs/apisix/3.17/plugins/cors',
    'docs/docker/apisix-3.17.0',
    'docs/docker/apisix-3.17.0/build',
    'docs/apisix/next',
    'docs/apisix/next/plugins/cors',
    'docs/ingress-controller/FAQ',
    'docs/apisix/tags/plugins',
    'zh/docs/ingress-controller/2.1.0/overview',
    'zh/docs/ingress-controller/FAQ',
    'zh/docs/apisix/next/plugins/cors',
    'zh/docs/apisix/tags/plugins',
    '/search/',
    '/zh/search/',
    '/edit/',
    '/zh/edit/',
    'external-canonical',
    ...API7_OWNED_DOC_SAMPLES.map(({ path: urlPath }) => pathToDirectory(urlPath)),
    ...HISTORICAL_NOINDEX_DOCS.map(pathToDirectory),
    'zh/untranslated-doc',
    'noindex-page',
    'missing-canonical',
  ];

  assert.match(en, /learning-center\/mcp-protocol-ai-gateway/);
  assert.match(en, /integrations\/redis/);
  assert.match(en, /cookbooks\/redis-ai-cache/);
  assert.match(en, /articles\/Apache-APISIX-Incubator-Journey/);
  assert.match(en, /blog\/2026\/07\/28\/release-notes/);
  assert.match(en, /docs\/general\/blog\/page\/overview/);
  assert.match(en, /docs\/apisix\/upgrade-guide-from-2\.15\.x-to-3\.0\.0/);
  APISIX_OWNED_DOCS.forEach((urlPath) => {
    assert.ok(en.includes(`<loc>${SITE}${urlPath}</loc>`), urlPath);
  });
  assert.match(en, /apisix-unity-group-q&amp;a/);
  for (const slug of ['numeric', 'named']) {
    assert.ok(en.includes('<loc>' + SITE + '/blog/' + slug + '-q&amp;a/</loc>'));
  }
  assert.match(zh, /zh\/learning-center\/<\/loc>/);
  assert.match(zh, /zh\/integrations\/redis/);
  assert.match(zh, /zh\/cookbooks\/redis-ai-cache/);
  assert.match(zh, /bi-weekly%20report/);

  assert.ok(en.includes('<loc>https://apisix.apache.org/</loc><changefreq>weekly</changefreq><priority>1.0</priority>'));
  assert.ok(en.includes('<loc>https://apisix.apache.org/learning-center/</loc><changefreq>monthly</changefreq><priority>0.8</priority>'));
  assert.ok(en.includes('<loc>https://apisix.apache.org/learning-center/mcp-protocol-ai-gateway/</loc><changefreq>monthly</changefreq><priority>0.8</priority>'));
  assert.ok(en.includes('<loc>https://apisix.apache.org/integrations/</loc><changefreq>weekly</changefreq><priority>0.8</priority>'));
  assert.ok(en.includes('<loc>https://apisix.apache.org/integrations/redis/</loc><changefreq>monthly</changefreq><priority>0.7</priority>'));
  assert.ok(en.includes('<loc>https://apisix.apache.org/cookbooks/redis-ai-cache/</loc><changefreq>monthly</changefreq><priority>0.7</priority>'));
  assert.ok(en.includes('<loc>https://apisix.apache.org/blog/2026/07/28/release-notes/</loc><changefreq>monthly</changefreq><priority>0.6</priority>'));
  assert.ok(en.includes('<loc>https://apisix.apache.org/docs/general/blog/page/overview/</loc><changefreq>monthly</changefreq><priority>0.7</priority>'));
  excluded.forEach((url) => assert.equal(`${en}${zh}`.includes(url), false, url));
  console.log('Sitemap URL filters passed.');
} finally {
  fs.rmSync(dist, { recursive: true, force: true });
}
