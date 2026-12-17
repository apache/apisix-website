import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDirectory, '../..');
const htaccessPath = path.join(repoRoot, '.htaccess');
const htaccess = fs.readFileSync(htaccessPath, 'utf8');
const require = createRequire(import.meta.url);
const { versions } = require(path.join(repoRoot, 'config/apisix-versions.js'));

const lines = htaccess.split('\n').map((line) => line.trim());

// Parse RewriteCond + RewriteRule blocks in file order.
const rewriteRules = [];
let pendingConds = [];
for (const line of lines) {
  if (!line || line.startsWith('#')) continue;
  if (line.startsWith('RewriteCond ')) {
    const match = line.match(/^RewriteCond\s+(\S+)\s+(\S+)(?:\s+\[([^\]]+)\])?$/);
    assert(match, `Unable to parse RewriteCond: ${line}`);
    const [, variable, rawPattern, flags = ''] = match;
    const negated = rawPattern.startsWith('!');
    pendingConds.push({
      variable,
      negated,
      pattern: negated ? rawPattern.slice(1) : rawPattern,
      nocase: flags.split(',').some((flag) => flag.trim().toUpperCase() === 'NC'),
    });
    continue;
  }
  if (line.startsWith('RewriteRule ')) {
    const match = line.match(/^RewriteRule\s+(\S+)\s+(\S+)(?:\s+\[([^\]]+)\])?$/);
    assert(match, `Unable to parse RewriteRule: ${line}`);
    const [, pattern, substitution, flags = ''] = match;
    rewriteRules.push({
      conds: pendingConds,
      pattern: new RegExp(pattern),
      substitution,
      flags: flags.split(',').map((flag) => flag.trim()).filter(Boolean),
    });
    pendingConds = [];
    continue;
  }
  pendingConds = [];
}

// Parse mod_alias Redirect / RedirectMatch directives in file order.
const aliasDirectives = lines
  .filter((line) => /^Redirect(?:Match)?\s+\d{3}\s+"/.test(line))
  .map((line) => {
    const redirectMatch = line.match(
      /^RedirectMatch\s+(\d{3})\s+"([^"]+)"(?:\s+"([^"]+)")?$/,
    );
    if (redirectMatch) {
      return {
        type: 'match',
        status: Number(redirectMatch[1]),
        source: new RegExp(redirectMatch[2]),
        destination: redirectMatch[3] ?? null,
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

function expandBackreferences(template, captures) {
  return template.replace(/\$(\d)/g, (_m, index) => captures[Number(index)] ?? '');
}

function evaluateApacheRequest({ requestUri, accept = '', existingFiles }) {
  const perDirPath = requestUri.replace(/^\//, '');

  // 1. Apache runs mod_rewrite before mod_alias in per-directory context.
  for (const rule of rewriteRules) {
    const match = perDirPath.match(rule.pattern);
    if (!match) continue;

    const condsPassed = rule.conds.every((cond) => {
      if (cond.pattern === '-f') {
        const target = expandBackreferences(
          cond.variable.replace('%{DOCUMENT_ROOT}', ''),
          match,
        );
        const exists = existingFiles.has(target);
        return cond.negated ? !exists : exists;
      }

      const input = cond.variable === '%{REQUEST_URI}'
        ? requestUri
        : cond.variable === '%{HTTP_ACCEPT}'
          ? accept
          : '';
      const regex = new RegExp(cond.pattern, cond.nocase ? 'i' : '');
      const matched = regex.test(input);
      return cond.negated ? !matched : matched;
    });

    if (!condsPassed) continue;

    const destination = expandBackreferences(rule.substitution, match);
    const redirectFlag = rule.flags.find((flag) => flag.startsWith('R='));
    if (redirectFlag) {
      return {
        kind: 'redirect',
        status: Number(redirectFlag.slice(2)),
        destination,
      };
    }
    if (rule.flags.includes('L')) {
      return {
        kind: 'rewrite',
        status: 200,
        destination,
      };
    }
  }

  // 2. Evaluate mod_alias Redirect / RedirectMatch directives.
  for (const directive of aliasDirectives) {
    if (directive.type === 'match' && directive.source.test(requestUri)) {
      return {
        kind: directive.status >= 400 ? 'status' : 'redirect',
        status: directive.status,
        destination: directive.destination
          ? requestUri.replace(directive.source, directive.destination)
          : null,
      };
    }
    const matchesPrefix = directive.type === 'prefix'
      && (requestUri === directive.source
        || requestUri.startsWith(
          directive.source.endsWith('/') ? directive.source : `${directive.source}/`,
        ));
    if (matchesPrefix) {
      return {
        kind: directive.status >= 400 ? 'status' : 'redirect',
        status: directive.status,
        destination: `${directive.destination}${requestUri.slice(directive.source.length)}`,
      };
    }
  }

  return null;
}

const supportedVersions = [...versions, 'next'];
const existingFiles = new Set([
  '/docs/apisix/getting-started/README/index.html',
  '/docs/apisix/getting-started/README/index.md',
  '/zh/docs/apisix/getting-started/README/index.html',
  '/docs/apisix/3.16/plugins/cors/index.html',
  '/docs/apisix/3.16/installation-guide/index.html',
  '/zh/docs/apisix/3.15/installation-guide/index.html',
  '/docs/apisix/next/plugins/cors/index.html',
]);

for (const version of supportedVersions) {
  existingFiles.add(`/docs/apisix/${version}/getting-started/README/index.html`);
  existingFiles.add(`/zh/docs/apisix/${version}/getting-started/README/index.html`);
}

// 1. Current version root and every supported historical/next version root (EN and ZH)
//    redirect cleanly to their own getting-started/README/ landing page without loops.
for (const localePrefix of ['', '/zh']) {
  const currentRoot = `${localePrefix}/docs/apisix/`;
  const currentTarget = `${localePrefix}/docs/apisix/getting-started/README/`;
  assert.deepEqual(
    evaluateApacheRequest({ requestUri: currentRoot, existingFiles }),
    { kind: 'redirect', status: 301, destination: currentTarget },
    `${currentRoot} should redirect to current landing page`,
  );
  assert.equal(
    evaluateApacheRequest({ requestUri: currentTarget, existingFiles }),
    null,
    `${currentTarget} must not loop`,
  );

  for (const version of supportedVersions) {
    const expectedTarget = `${localePrefix}/docs/apisix/${version}/getting-started/README/`;
    for (const source of [
      `${localePrefix}/docs/apisix/${version}/`,
      `${localePrefix}/docs/apisix/${version}`,
      `${localePrefix}/docs/apisix/${version}/getting-started/`,
      `${localePrefix}/docs/apisix/${version}/getting-started`,
    ]) {
      const result = evaluateApacheRequest({ requestUri: source, existingFiles });
      assert.deepEqual(
        result,
        { kind: 'redirect', status: 301, destination: expectedTarget },
        `${source} should redirect directly to ${expectedTarget} (preserving version ${version})`,
      );
      assert.notEqual(
        result.destination,
        currentTarget,
        `${source} must never redirect historical/next version to latest`,
      );
    }

    assert.equal(
      evaluateApacheRequest({ requestUri: expectedTarget, existingFiles }),
      null,
      `${expectedTarget} must not trigger another redirect`,
    );
  }
}

// 2. Markdown Accept negotiation on version roots must still redirect to the versioned HTML
//    landing page rather than rewriting to a non-existent index.md.
assert.deepEqual(
  evaluateApacheRequest({
    requestUri: '/docs/apisix/3.16/',
    accept: 'text/markdown',
    existingFiles,
  }),
  {
    kind: 'redirect',
    status: 301,
    destination: '/docs/apisix/3.16/getting-started/README/',
  },
);

// 3. Unsupported or unbuilt versions must not redirect to broken landing URLs or latest.
for (const unsupportedPath of [
  '/docs/apisix/3.99/',
  '/docs/apisix/3.99',
  '/zh/docs/apisix/3.99/',
  '/docs/apisix/3.99/getting-started/',
  '/docs/apisix/3.9/',
  '/docs/apisix/3.2/',
  '/docs/apisix/2.15/',
  '/docs/apisix/1.0/',
  '/docs/apisix/3.16.0/',
  '/docs/apisix/unknown/',
]) {
  assert.equal(
    evaluateApacheRequest({ requestUri: unsupportedPath, existingFiles }),
    null,
    `Unsupported version path ${unsupportedPath} must not redirect`,
  );
}

// 4. If a version root actually ships its own index.html, do not redirect away from it.
const filesWithRootIndex = new Set([
  ...existingFiles,
  '/docs/apisix/3.22/index.html',
  '/docs/apisix/3.22/getting-started/README/index.html',
]);
assert.equal(
  evaluateApacheRequest({ requestUri: '/docs/apisix/3.22/', existingFiles: filesWithRootIndex }),
  null,
  'Version root with its own index.html must be served directly',
);

// 5. Other APISIX and sub-project documentation routes remain intact.
for (const directDocPath of [
  '/docs/apisix/3.16/plugins/cors/',
  '/docs/apisix/3.16/installation-guide/',
  '/zh/docs/apisix/3.15/installation-guide/',
  '/docs/apisix/next/plugins/cors/',
]) {
  assert.equal(
    evaluateApacheRequest({ requestUri: directDocPath, existingFiles }),
    null,
    `${directDocPath} should remain directly routable`,
  );
}

assert.deepEqual(
  evaluateApacheRequest({ requestUri: '/docs/apisix/3.13/how-to-build', existingFiles }),
  { kind: 'redirect', status: 301, destination: '/docs/apisix/3.13/installation-guide/' },
);
assert.deepEqual(
  evaluateApacheRequest({ requestUri: '/docs/apisix/3.2/plugins/cors', existingFiles }),
  {
    kind: 'redirect',
    status: 301,
    destination: 'https://apache-apisix.netlify.app/docs/apisix/3.2/plugins/cors',
  },
);
assert.deepEqual(
  evaluateApacheRequest({ requestUri: '/docs/apisix/2.4/architecture-design/', existingFiles }),
  { kind: 'status', status: 404, destination: null },
);
assert.deepEqual(
  evaluateApacheRequest({ requestUri: '/docs/docker/1.0.0/', existingFiles }),
  { kind: 'redirect', status: 301, destination: '/docs/docker/build/' },
);
assert.deepEqual(
  evaluateApacheRequest({ requestUri: '/docs/go-plugin-runner/0.5.0/', existingFiles }),
  { kind: 'redirect', status: 301, destination: '/docs/go-plugin-runner/getting-started/' },
);

console.log(
  `Validated .htaccess version-root redirects for ${supportedVersions.length} APISIX versions across EN/ZH.`,
);
