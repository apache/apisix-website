import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'smol-toml';
import apisix from '../../config/apisix-versions.js';
import { onPostBuild } from '../../scripts/netlify-archive-check/index.js';
import mirrorRedirect from '../../netlify/edge-functions/mirror-redirect.mjs';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const htaccessPath = path.resolve(scriptDirectory, '../../.htaccess');
const htaccess = fs.readFileSync(htaccessPath, 'utf8');
const directives = htaccess
  .split('\n')
  .map((line) => line.trim())
  .filter(
    (line) => line.startsWith('Redirect 301 "') || line.startsWith('RedirectMatch 301 "'),
  )
  .map((line) => {
    const redirectMatch = line.match(
      /^RedirectMatch\s+(\d{3})\s+"([^"]+)"\s+"([^"]+)"$/,
    );
    if (redirectMatch) {
      return {
        type: 'match',
        status: Number(redirectMatch[1]),
        source: new RegExp(redirectMatch[2]),
        destination: redirectMatch[3],
      };
    }

    const redirect = line.match(/^Redirect\s+(\d{3})\s+"([^"]+)"\s+"([^"]+)"$/);
    assert(redirect, `Unable to parse redirect directive: ${line}`);
    return {
      type: 'prefix',
      status: Number(redirect[1]),
      source: redirect[2],
      destination: redirect[3],
    };
  });

function firstRedirect(requestPath) {
  for (const directive of directives) {
    if (directive.type === 'match' && directive.source.test(requestPath)) {
      return {
        status: directive.status,
        destination: requestPath.replace(directive.source, directive.destination),
      };
    }
    const matchesPrefix =
      directive.type === 'prefix' &&
      (requestPath === directive.source ||
        requestPath.startsWith(
          directive.source.endsWith('/') ? directive.source : `${directive.source}/`,
        ));
    if (matchesPrefix) {
      return {
        status: directive.status,
        destination: `${directive.destination}${requestPath.slice(directive.source.length)}`,
      };
    }
  }
  return null;
}

const directRedirects = [
  [
    '/docs/apisix/',
    '/docs/apisix/getting-started/README/',
  ],
  [
    '/zh/docs/apisix/',
    '/zh/docs/apisix/getting-started/README/',
  ],
  [
    '/docs/ingress-controller/concepts/apisix_route/',
    '/docs/ingress-controller/reference/apisix-ingress-controller/api-reference/',
  ],
  [
    '/docs/ingress-controller/1.8.0/concepts/apisix_route/',
    '/docs/ingress-controller/reference/apisix-ingress-controller/api-reference/',
  ],
  [
    '/docs/ingress-controller/1.8.0/concepts/apisix_route',
    '/docs/ingress-controller/reference/apisix-ingress-controller/api-reference/',
  ],
  [
    '/zh/docs/ingress-controller/1.1.0/concepts/apisix_route/',
    '/zh/docs/ingress-controller/reference/apisix-ingress-controller/api-reference/',
  ],
  [
    '/docs/ingress-controller/1.8.0/references/apisix_route_v2/',
    '/docs/ingress-controller/reference/apisix-ingress-controller/api-reference/',
  ],
  [
    '/docs/ingress-controller/1.6.1/design/',
    '/docs/ingress-controller/concepts/deployment-architecture/',
  ],
  [
    '/docs/ingress-controller/1.6.1/design',
    '/docs/ingress-controller/concepts/deployment-architecture/',
  ],
  [
    '/docs/ingress-controller/design/',
    '/docs/ingress-controller/concepts/deployment-architecture/',
  ],
  [
    '/zh/docs/ingress-controller/0.6.0/design/',
    '/zh/docs/ingress-controller/concepts/deployment-architecture/',
  ],
  [
    '/docs/ingress-controller/1.8.0/tutorials/proxy-the-httpbin-service/',
    '/docs/ingress-controller/getting-started/configure-routes/',
  ],
  [
    '/docs/ingress-controller/practices/proxy-the-httpbin-service-with-ingress',
    '/docs/ingress-controller/getting-started/configure-routes/',
  ],
  [
    '/docs/ingress-controller/practices/proxy-the-httpbin-service-with-ingress/',
    '/docs/ingress-controller/getting-started/configure-routes/',
  ],
  [
    '/zh/docs/ingress-controller/practices/proxy-the-httpbin-service-with-ingress',
    '/zh/docs/ingress-controller/getting-started/configure-routes/',
  ],
  [
    '/docs/ingress-controller/0.6.0/practices/proxy-the-httpbin-service-with-ingress/',
    '/docs/ingress-controller/getting-started/configure-routes/',
  ],
  [
    '/zh/docs/ingress-controller/1.8.0/practices/proxy-the-httpbin-service-with-ingress',
    '/zh/docs/ingress-controller/getting-started/configure-routes/',
  ],
  [
    '/docs/ingress-controller/1.8.0/FAQ/',
    '/docs/ingress-controller/overview/',
  ],
  [
    '/docs/ingress-controller/FAQ/',
    '/docs/ingress-controller/overview/',
  ],
  [
    '/docs/ingress-controller/reference/apisix-ingress-controller/crd-reference/',
    '/docs/ingress-controller/reference/apisix-ingress-controller/api-reference/',
  ],
];

for (const locale of ['', '/zh']) {
  for (const version of ['', '3.13/', '3.14/']) {
    const base = `${locale}/docs/apisix/${version}`;
    for (const suffix of ['', '/', '.md', '.md/']) {
      directRedirects.push([`${base}how-to-build${suffix}`, `${base}installation-guide/`]);
    }
  }
}

for (const slug of [
  'how-to-build/child/',
  'how-to-build-extra/',
  'how-to-buildXmd/',
  '3.9/how-to-build/',
  '3.12/how-to-build/',
  '3X13/how-to-build/',
  '3.15/how-to-build/',
]) {
  assert.equal(firstRedirect(`/docs/apisix/${slug}`), null, `Unexpected redirect for ${slug}`);
}

for (const [source, expectedDestination] of directRedirects) {
  const redirect = firstRedirect(source);
  assert(redirect, `${source} should match a redirect`);
  assert.equal(redirect.status, 301, `${source} should return a permanent redirect`);
  assert.equal(
    redirect.destination,
    expectedDestination,
    `${source} should redirect directly to its current documentation page`,
  );
  assert.equal(
    firstRedirect(expectedDestination),
    null,
    `${expectedDestination} should not start another redirect`,
  );
}

directives.forEach(({ destination }) => {
  assert.equal(
    /^https:\/\/docs\.(?:api7\.ai|apiseven\.com)(?:\/|$)/.test(destination),
    false,
    `APISIX-hosted documentation copies must not redirect to ${destination}`,
  );
});

const api7BrowserRedirect = htaccess.split('\n').find((line) => (
  /^\s*Redirect(?:Match)?\s+3\d{2}\b/.test(line)
    && /https:\/\/docs\.(?:api7\.ai|apiseven\.com)(?:\/|["'\s]|$)/.test(line)
));
assert.equal(
  api7BrowserRedirect,
  undefined,
  `API7-owned documentation must remain hosted copies: ${api7BrowserRedirect}`,
);

assert.deepEqual(
  firstRedirect('/docs/ingress-controller/1.8.0/unmapped-page/'),
  {
    status: 301,
    destination: '/docs/ingress-controller/unmapped-page/',
  },
  'The generic version-removal fallback should remain available',
);

assert.equal(
  firstRedirect('/docs/apisix/install-extra'),
  null,
  'Redirect directives should only match complete path segments',
);

for (const listingPath of ['/zh/learning-center/', '/zh/learning-center/index.html']) {
  assert.equal(firstRedirect(listingPath), null, `${listingPath} should remain a Chinese listing`);
}
assert.deepEqual(firstRedirect('/zh/learning-center/what-is-an-api-gateway/'), {
  status: 301,
  destination: '/learning-center/what-is-an-api-gateway/',
});

console.log(`Validated ${directRedirects.length} direct documentation redirects.`);

// Netlify continues to static files and any remaining redirect rules on undefined.
const netlify = parse(fs.readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf8'));
assert.deepEqual(netlify.edge_functions, [{ function: 'mirror-redirect', path: '/*' }]);
assert.equal(netlify.redirects, undefined, 'A fallback redirect can loop back to Apache');
assert(netlify.headers.some(({ for: pattern, values }) => (
  pattern === '/*' && values['X-Robots-Tag'] === 'noindex'
)));

const mirror = 'https://apache-apisix.netlify.app';
const branch = 'https://master--apache-apisix.netlify.app';
const canonical = 'https://apisix.apache.org';

function checkMirror(route, keepArchive = false) {
  const suffix = `${route}?q=a%2Fb&lang=zh&lang=en`;
  for (const origin of [mirror, branch]) {
    const response = mirrorRedirect(new Request(origin + suffix));
    if (origin === mirror && keepArchive) {
      assert.equal(response, undefined, `Expected local archive at ${route}`);
    } else {
      assert.equal(response?.status, 301, origin + suffix);
      assert.equal(response.headers.get('location'), canonical + suffix);
    }
  }
}

for (const locale of ['', '/zh']) {
  for (const { label, href } of apisix.archivedVersions) {
    const url = new URL(href);
    assert.equal(url.origin, mirror);
    checkMirror(locale + url.pathname, true);
    checkMirror(`${locale}/docs/apisix/${label}`, true);
  }
  for (const version of [...apisix.versions, 'next', '3.90', '3.2-extra', '2.3', '2.16']) {
    checkMirror(`${locale}/docs/apisix/${version}/plugins/key-auth/`);
  }
  for (const asset of ['/assets/js/main.js', '/assets/css/styles.css', '/img/logo2.svg', '/opensearch.xml']) {
    checkMirror(locale + asset, true);
  }
  for (const plugin of ['key-auth/', 'missing/', '']) {
    const route = `${locale}/docs/apisix/3.2/plugins/${plugin}`;
    const redirect = firstRedirect(route);
    assert.deepEqual(redirect, { status: 301, destination: mirror + route });
    assert.equal(mirrorRedirect(new Request(redirect.destination)), undefined, `Loop at ${route}`);
    checkMirror(route, true);
  }
}

for (const route of ['/', '/zh/', '/blog/', '/downloads/', '/docs/apisix/', '/docs/ingress-controller/',
  '/plugins/', '/zh/blog/%E6%B5%8B%E8%AF%95/', '//other.example/path']) {
  checkMirror(route);
}
for (const host of ['deploy-preview-2186--apache-apisix.netlify.app', 'feature--apache-apisix.netlify.app',
  'apache-apisix.netlify.app.example.org', 'apisix.apache.org', 'localhost']) {
  assert.equal(mirrorRedirect(new Request(`https://${host}/blog/`)), undefined);
}

console.log(`Validated both Netlify mirrors and ${apisix.archivedVersions.length} archived versions in both locales.`);

// A fresh website build without archived files must never replace the live archive.
assert(netlify.plugins.some((plugin) => plugin.package === './scripts/netlify-archive-check'));
const env = process.env;
try {
  const build = { constants: { PUBLISH_DIR: scriptDirectory } };
  process.env = { ...env, SITE_NAME: 'apache-apisix', CONTEXT: 'production' };
  assert.throws(() => onPostBuild(build), /Missing APISIX archive/);
  for (const context of ['deploy-preview', 'branch-deploy']) {
    process.env.CONTEXT = context;
    onPostBuild(build);
  }
} finally {
  process.env = env;
}
