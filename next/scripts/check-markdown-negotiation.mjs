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

// Parse the actual RewriteCond + RewriteRule block from `.htaccess` so any
// regex edit or condition removal is exercised directly by this test.
const lines = htaccess.split('\n').map((line) => line.trim());
const ruleIndex = lines.findIndex((line) => /^RewriteRule\s+\^\(\.\+\?\)\/\?\$\s+\/\$1\/index\.md\s+\[L\]$/.test(line));
assert.notEqual(ruleIndex, -1, 'Missing RewriteRule for index.md negotiation');

const condLines = [];
for (let i = ruleIndex - 1; i >= 0 && lines[i].startsWith('RewriteCond '); i -= 1) {
  condLines.unshift(lines[i]);
}
assert.ok(condLines.length >= 5, 'Expected RewriteCond guards before index.md RewriteRule');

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
  const ruleMatch = requestUri.replace(/^\//, '').match(/^(.+?)\/?$/);
  if (!ruleMatch) return null;
  const captured = ruleMatch[1];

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

  return `/${captured}/index.md`;
}

const existingFiles = new Set([
  '/docs/apisix/installation-guide/index.md',
  '/zh/docs/apisix/installation-guide/index.md',
  '/learning-center/what-is-an-api-gateway/index.md',
]);

// 1. Agent Accept headers rewrite to `<page>/index.md` when a twin exists.
for (const accept of [
  'text/markdown',
  'text/markdown, text/html;q=0.8, */*;q=0.5',
  'application/json;q=0.5, TEXT/MARKDOWN;q=1.0',
]) {
  assert.equal(
    evaluateMarkdownRewrite({
      requestUri: '/docs/apisix/installation-guide/',
      accept,
      existingFiles,
    }),
    '/docs/apisix/installation-guide/index.md',
    `Expected Markdown rewrite for Accept: ${accept}`,
  );
}

// 2. Standard browsers, q=0 opt-outs, and explicit HTML preference keep HTML.
for (const accept of [
  '',
  '*/*',
  'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'text/markdown;q=0',
  'text/markdown;q=0.0, text/html',
  'text/html, text/markdown;q=0.5',
  'text/html;q=1.0, text/markdown;q=0.8',
]) {
  assert.equal(
    evaluateMarkdownRewrite({
      requestUri: '/docs/apisix/installation-guide/',
      accept,
      existingFiles,
    }),
    null,
    `Expected HTML pass-through for Accept: ${accept}`,
  );
}

// 3. Direct `.md` requests, landing pages without `index.md`, untranslated `/zh/`
//    fallback pages without `/zh/.../index.md`, and redirected legacy paths
//    do not rewrite to missing `.md` files.
for (const requestUri of [
  '/docs/apisix/installation-guide/index.md',
  '/ai-gateway/',
  '/zh/docs/apisix/deployment-modes/',
  '/docs/apisix/getting-started/',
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

console.log('Validated .htaccess Accept: text/markdown negotiation rules.');
