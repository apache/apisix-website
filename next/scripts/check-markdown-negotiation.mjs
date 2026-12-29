import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const htaccessPath = path.resolve(scriptDirectory, '../../.htaccess');
const htaccess = fs.readFileSync(htaccessPath, 'utf8');

assert.match(htaccess, /AddType\s+text\/markdown\s+\.md\b/);
assert.match(htaccess, /AddCharset\s+UTF-8\s+\.md\b/i);
assert.match(htaccess, /Header\s+merge\s+Vary\s+Accept\b/);
assert.match(htaccess, /ExpiresByType\s+text\/markdown\s+"access plus 1 hour"/);

// Parse the actual RewriteCond + RewriteRule block from `.htaccess` so any
// regex edit or condition removal is exercised directly by this test.
const lines = htaccess.split('\n').map((line) => line.trim());
const ruleLineRegex = /^RewriteRule\s+(\S+)\s+(\/\$1\/?index\.md)\s+\[L\]$/;
const ruleIndex = lines.findIndex((line) => ruleLineRegex.test(line));
assert.notEqual(ruleIndex, -1, 'Missing RewriteRule for index.md negotiation');
const [, pattern, substitution] = lines[ruleIndex].match(ruleLineRegex);
const rulePattern = new RegExp(pattern);

const condLines = [];
for (let i = ruleIndex - 1; i >= 0 && lines[i].startsWith('RewriteCond '); i -= 1) {
  condLines.unshift(lines[i]);
}
assert.ok(condLines.length >= 6, 'Expected RewriteCond guards before index.md RewriteRule');

const parsedConds = condLines.map((line) => {
  const m = line.match(/^RewriteCond\s+(\S+)\s+(\S+)(?:\s+\[([^\]]+)\])?$/);
  assert(m, `Unable to parse RewriteCond: ${line}`);
  const [, variable, rawPattern, flags = ''] = m;
  const negated = rawPattern.startsWith('!');
  const pattern = negated ? rawPattern.slice(1) : rawPattern;
  return {
    variable,
    negated,
    pattern,
    nocase: flags.split(',').some((f) => f.trim().toUpperCase() === 'NC'),
  };
});

function evaluateMarkdownRewrite({ requestUri, accept = '', existingFiles }) {
  const ruleMatch = requestUri.replace(/^\//, '').match(rulePattern);
  if (!ruleMatch) return null;
  const captured = ruleMatch[1] ?? '';

  for (const cond of parsedConds) {
    if (cond.pattern === '-f') {
      const target = cond.variable
        .replace('%{DOCUMENT_ROOT}', '')
        .replace('$1', captured);
      const exists = existingFiles.has(target);
      if (cond.negated ? exists : !exists) return null;
      continue;
    }

    const input = cond.variable === '%{REQUEST_URI}'
      ? requestUri
      : cond.variable === '%{HTTP_ACCEPT}'
        ? accept
        : '';
    const re = new RegExp(cond.pattern, cond.nocase ? 'i' : '');
    const matched = re.test(input);
    if (cond.negated ? matched : !matched) return null;
  }

  return substitution.replace('$1', captured);
}

const pages = ['/', '/zh/', '/docs/apisix/installation-guide/'];
const existingFiles = new Set([
  '/index.md',
  '/zh/index.md',
  '/docs/apisix/installation-guide/index.md',
  '/zh/docs/apisix/installation-guide/index.md',
  '/learning-center/what-is-an-api-gateway/index.md',
  '/docs/ingress-controller/FAQ/index.md',
]);

// 1. Agent Accept headers (including fractional q > html q, reversed order, and params) rewrite to `<page>/index.md`.
for (const accept of [
  'text/markdown',
  'text/markdown;q=0.9',
  'text/markdown;q=0.05',
  'text/markdown, text/html;q=0.8, */*;q=0.5',
  'text/markdown;q=0.9, text/html;q=0.8',
  'text/html;q=0.5, text/markdown;q=0.9',
  'text/html;q=0, text/markdown;q=0.5',
  'text/markdown;charset=utf-8;q=0.8, text/html;q=0.5',
  'application/json;q=0.5, TEXT/MARKDOWN;q=1.0',
]) {
  for (const requestUri of pages) {
    assert.equal(
      evaluateMarkdownRewrite({ requestUri, accept, existingFiles }),
      requestUri + 'index.md',
      `Expected Markdown rewrite at ${requestUri} for Accept: ${accept}`,
    );
  }
}

// 2. Standard browsers, q=0 opt-outs, subtype mismatches, and HTML higher-q preference keep HTML.
for (const accept of [
  '',
  '*/*',
  'text/markdown-preview',
  'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'text/markdown;q=0',
  'text/markdown;q=0.000',
  'text/markdown;charset=utf-8;q=0',
  'text/markdown;q=0.0, text/html',
  'text/html, text/markdown;q=0.5',
  'text/markdown;q=0.5, text/html',
  'text/markdown;q=0.8, text/html;q=1.0',
  'text/html;q=1.0, text/markdown;q=0.8',
  'text/html;q=0.9, text/markdown;q=0.8',
  'text/markdown;q=0.5, text/html;q=0.9',
]) {
  for (const requestUri of pages) {
    assert.equal(
      evaluateMarkdownRewrite({ requestUri, accept, existingFiles }),
      null,
      `Expected HTML pass-through at ${requestUri} for Accept: ${accept}`,
    );
  }
}

// 3. Direct `.md` requests, landing pages without `index.md`, untranslated `/zh/`
//    fallback pages, retired 301 aliases (`/docs/ingress-controller/FAQ/`), and
//    leading-slash anomalies do not rewrite.
assert.equal(
  evaluateMarkdownRewrite({ requestUri: '/', accept: 'text/markdown', existingFiles: new Set() }),
  null,
);
for (const requestUri of [
  '/index.md',
  '/zh/index.md',
  '/docs/apisix/installation-guide/index.md',
  '/ai-gateway/',
  '/zh/docs/apisix/deployment-modes/',
  '/docs/apisix/getting-started/',
  '/docs/ingress-controller/FAQ/',
  '/zh/docs/ingress-controller/FAQ/',
  '//docs/apisix/installation-guide/',
]) {
  assert.equal(
    evaluateMarkdownRewrite({
      requestUri,
      accept: 'text/markdown',
      existingFiles,
    }),
    null,
    `Expected no rewrite for ${requestUri}`,
  );
}

// 4. Linear runtime check on adversarial 8 KB Accept header.
const start = Date.now();
assert.equal(
  evaluateMarkdownRewrite({
    requestUri: '/docs/apisix/installation-guide/',
    accept: `${'text/html;q=0.9, '.repeat(500)}text/markdown;q=0.8`,
    existingFiles,
  }),
  null,
);
assert.ok(Date.now() - start < 200, 'Expected linear Accept evaluation without ReDoS');

console.log('Validated .htaccess Accept: text/markdown negotiation rules.');
