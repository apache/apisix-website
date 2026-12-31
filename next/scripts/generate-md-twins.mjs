/**
 * Post-build agent-readable surfaces.
 *
 * For every primary content page the build produced, emit a Markdown twin next
 * to the HTML (`<page>/index.md`), publish a concise curated entrypoint at
 * `/llms.txt`, and index the complete deduplicated twin catalog in
 * `/llms-full.txt`. Untranslated `/zh/` fallback pages that render English
 * prose and canonicalize to English URLs do not emit duplicate `/zh/.../index.md`
 * files; their `<link rel="alternate" type="text/markdown">` points to the
 * canonical English twin.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeHTML, decodeHTMLAttribute } from 'entities';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { parse } from 'ultrahtml';
import { querySelector } from 'ultrahtml/selector';
import { docHref } from '../src/lib/doc-href.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const distFlag = args.indexOf('--dist');
const dist = distFlag !== -1 ? path.resolve(args[distFlag + 1]) : path.join(root, 'dist');
const content = path.join(root, 'content');
const SITE = 'https://apisix.apache.org';

/**
 * [collectionDir, urlPrefixes, optionalEnCompanionDir]
 *
 * English-only collections emit twins only at their canonical English URLs.
 * Chinese doc collections compare against their English companion using the
 * same `isMeaningfulTranslation` check as `src/lib/content.ts` so copied
 * English files in `zh/` never produce duplicate English Markdown twins.
 */
const COLLECTIONS = [
  ['blog-en', ['/blog']],
  ['blog-zh', ['/zh/blog']],
  ['learning-center', ['/learning-center']],
  ['articles', ['/articles']],
  ['integrations-en', ['/integrations']],
  ['integrations-zh', ['/zh/integrations']],
  ['cookbooks-en', ['/cookbooks']],
  ['cookbooks-zh', ['/zh/cookbooks']],
  ['docs-general', ['/docs/general']],
  ['docs-apisix-en', ['/docs/apisix']],
  ['docs-apisix-zh', ['/zh/docs/apisix'], 'docs-apisix-en'],
];
const ZH_ENABLED_SUBPROJECTS = new Set(['ingress-controller', 'docker']);
for (const p of ['ingress-controller', 'helm-chart', 'docker', 'java-plugin-runner', 'go-plugin-runner', 'python-plugin-runner']) {
  COLLECTIONS.push([`docs-${p}-en`, [`/docs/${p}`]]);
  if (ZH_ENABLED_SUBPROJECTS.has(p)) {
    COLLECTIONS.push([`docs-${p}-zh`, [`/zh/docs/${p}`], `docs-${p}-en`]);
  }
}

const walk = (d) => (fs.existsSync(d)
  ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? walk(p) : (e.name.endsWith('.md') ? [p] : []);
  })
  : []);

/** Strip frontmatter, returning it parsed shallowly plus the body. */
function splitFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { fm: {}, body: src };
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w[\w-]*):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim();
  }
  return { fm, body: src.slice(m[0].length) };
}

function normalizedDocProse(src) {
  return src
    .replace(/^---[\s\S]*?---\s*/m, '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#*_>|{}()[\]-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Keep parity with `isMeaningfulTranslation` in `src/lib/content.ts`. */
function isMeaningfulZhDoc(enBody, zhBody, zhFm) {
  if (!zhBody) return false;
  const rawTranslated = (zhFm.translated || '').replace(/\s+#.*$/, '').trim();
  if (rawTranslated === 'false') return false;
  if (rawTranslated === 'true') return true;
  const enText = enBody ? normalizedDocProse(enBody) : '';
  const zhText = normalizedDocProse(zhBody);
  if (!zhText || zhText === enText) return false;
  return (zhText.match(/[\u3400-\u9fff]/g) ?? []).length >= 20;
}

/**
 * Map a source file to the URL its page was published at, by finding the built
 * HTML. Slug/id frontmatter overrides and date-based blog paths mean the file
 * path alone is not authoritative, so candidates are checked against dist/.
 */
function resolveUrl(file, collectionDir, urlPrefix, enCompanionDir) {
  const rel = path.relative(path.join(content, collectionDir), file)
    .replace(/\.md$/, '')
    .split(path.sep).join('/');
  const { fm } = splitFrontmatter(fs.readFileSync(file, 'utf8'));
  const enFile = enCompanionDir
    ? path.join(content, enCompanionDir, `${rel}.md`)
    : null;
  const enFm = enFile && fs.existsSync(enFile)
    ? splitFrontmatter(fs.readFileSync(enFile, 'utf8')).fm
    : {};
  const candidates = [];

  if (collectionDir.startsWith('blog-')) {
    const m = rel.match(/^(\d{4})\/(\d{2})\/(\d{2})\/(.+)$/);
    const slug = (fm.slug || '').replace(/^\/+/, '');
    if (slug && slug.includes('/')) candidates.push(`${urlPrefix}/${slug}/`);
    if (m) candidates.push(`${urlPrefix}/${m[1]}/${m[2]}/${m[3]}/${slug || m[4]}/`);
  } else {
    // Subproject & APISIX doc routes derive URL ids from the English source
    // frontmatter (`src/lib/content.ts`), so check both `fm` and `enFm`.
    const dir = rel.includes('/') ? `${rel.slice(0, rel.lastIndexOf('/'))}/` : '';
    for (const rawId of [enFm.slug, enFm.id, fm.slug, fm.id]) {
      const id = (rawId || '').replace(/^\/+/, '');
      if (id) candidates.push(`${urlPrefix}/${id.includes('/') ? id : dir + id}/`);
    }
    candidates.push(`${urlPrefix}/${rel}/`);
  }

  for (const url of candidates) {
    if (fs.existsSync(path.join(dist, url, 'index.html'))) return url;
  }
  return null;
}

const written = new Map();
let skipped = 0;
let skippedFallbackZh = 0;

// Read the resolved metadata, including localized overrides and YAML block scalars.
function pageMetadata(url) {
  const tree = parse(fs.readFileSync(path.join(dist, url, 'index.html'), 'utf8'));
  const heading = querySelector(tree, 'main h1');
  const meta = querySelector(tree, 'meta[name=description]');
  const title = heading?.children.map(homeMarkdown).join('').trim();
  const description = decodeHTMLAttribute(meta?.attributes.content ?? '').replace(/\s+/g, ' ').trim();
  if (!title || !description) throw new Error(`Missing Markdown metadata for ${url}`);
  return { title, description };
}

// Edit only actual headings, leaving fenced examples and the original prose intact.
function sectionHeadings(body, title) {
  if (!/^ {0,3}(?:#(?:\s|$)|=+[ \t]*$)/m.test(body)) return body;
  for (const node of fromMarkdown(body).children.reverse()) {
    if (node.type !== 'heading' || node.depth !== 1) continue;
    const { start, end } = node.position;
    const text = body.slice(start.offset, end.offset);
    const section = start.offset === 0 && node.children.length === 1 && node.children[0].value === title
      ? ''
      : text.replace(/^#/, '##').replace(/\r?\n {0,3}=+\s*$/, '\n---');
    body = body.slice(0, start.offset) + section + body.slice(end.offset);
  }
  return body.trim();
}

// The homepages are Astro components, so use their rendered copy and links
// instead of maintaining a separate translation or including the site chrome.
function homeMarkdown(node) {
  if (!node.name) return decodeHTML(node.value || '').replace(/\s+/g, ' ');
  if (node.attributes['aria-hidden'] === 'true' || node.attributes.class === 'card-link'
      || ['script', 'style', 'svg'].includes(node.name)) return '';
  const separated = node.name === 'li' || ['chip-row', 'flow-step'].includes(node.attributes.class);
  const body = node.children.map(homeMarkdown).join(separated ? ' ' : '').trim();
  if (!body) return '';
  if (node.name === 'a' && node.attributes.class !== 'card') {
    return `[${body}](${new URL(node.attributes.href, SITE).href}) `;
  }
  if (/^h[1-3]$/.test(node.name)) {
    // Card links wrap a heading and its supporting paragraphs.
    const href = node.parent.attributes.href;
    const label = href ? `[${body}](${new URL(href, SITE).href})` : body;
    return `${'#'.repeat(Number(node.name[1]))} ${label}\n\n`;
  }
  if (node.name === 'li') return `- ${body}\n`;
  return ['a', 'p', 'div', 'section', 'ul', 'figcaption'].includes(node.name) ? `${body}\n\n` : body;
}

const homes = [
  { url: '/', title: 'Apache APISIX' },
  { url: '/zh/', title: 'Apache APISIX 中文首页' },
];
for (const { url, title } of homes) {
  const html = fs.readFileSync(path.join(dist, url, 'index.html'), 'utf8');
  const main = querySelector(parse(html), 'main');
  const heading = homeMarkdown(querySelector(main, 'h1'));
  const body = homeMarkdown(main).replace(heading, '').replace(/ +/g, ' ').replace(/^ /gm, '').trim();
  const doc = `${heading}Source: ${SITE}${url}\n\n${body}\n`;
  fs.writeFileSync(path.join(dist, url, 'index.md'), doc);
  written.set(url, { url, title });
}

for (const [dir, urlPrefixes, enCompanionDir] of COLLECTIONS) {
  const collectionRoot = path.join(content, dir);
  for (const file of walk(collectionRoot)) {
    const src = fs.readFileSync(file, 'utf8');
    const { fm, body } = splitFrontmatter(src);
    if (enCompanionDir) {
      const rel = path.relative(collectionRoot, file);
      const enFile = path.join(content, enCompanionDir, rel);
      const enSrc = fs.existsSync(enFile) ? fs.readFileSync(enFile, 'utf8') : '';
      const enBody = enSrc ? splitFrontmatter(enSrc).body : '';
      if (!isMeaningfulZhDoc(enBody, body, fm)) {
        skippedFallbackZh += 1;
        continue;
      }
    }

    let matched = false;

    for (const urlPrefix of urlPrefixes) {
      const url = resolveUrl(file, dir, urlPrefix, enCompanionDir);
      if (!url) continue;
      matched = true;
      const { title, description } = pageMetadata(url);
      const prose = body
        .replace(/^<div class="doc-(?:tabs|panel)"(?: data-(?:group|value)="[^"]*")?(?: data-default)?>$|^<\/div><!-- doc-tab -->$/gm, '')
        .replace(/^\s*<!--[\s\S]*?-->\s*/, '').trim();
      const doc = [
        `# ${title}`,
        '',
        `> ${description}`,
        '',
        `Source: ${new URL(docHref(url), SITE).href}`,
        '',
        sectionHeadings(prose, title),
        '',
      ].join('\n');
      fs.writeFileSync(path.join(dist, url, 'index.md'), doc);
      written.set(url, { url, title, description });
    }
    if (!matched) skipped += 1;
  }
}

const pages = [...written.values()].sort((a, b) => a.url.localeCompare(b.url));
const section = (label, items) => (items.length
  ? [`## ${label}`, '', ...items.map((p) => `- [${p.title}](${new URL(p.url, SITE).href}index.md)${p.description ? ` — ${p.description}` : ''}`), '']
  : []);

const isZh = (p) => p.url.startsWith('/zh/');
const en = pages.filter((p) => !isZh(p));
const zh = pages.filter(isZh);
const group = (items, frag) => {
  const prefix = frag === '/docs/' ? /^(\/zh)?\/docs\// : new RegExp(`^(\\/zh)?${frag.replace(/\//g, '\\/')}`);
  return items.filter((p) => prefix.test(p.url));
};

const curatedFile = path.join(root, '..', 'website', 'static', 'llms.txt');
const rawCurated = fs.existsSync(curatedFile)
  ? fs.readFileSync(curatedFile, 'utf8')
    .replace(/^#[^\n]*\n+/, '')
    .replace(/^>.*\n+/m, '')
    .trim()
  : '';

// Rewrite curated links to point directly at `<page>/index.md` when that page
// has a generated Markdown twin, keeping hub/landing links as clean HTML URLs.
const curatedWithTwins = rawCurated.replace(
  /\]\(https:\/\/apisix\.apache\.org(\/[^)#\s]*?)\)/g,
  (full, rawPath) => {
    const normalized = rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
    return written.has(normalized)
      ? `](${SITE}${normalized}index.md)`
      : full;
  },
);

const llmsConcise = [
  '# Apache APISIX',
  '',
  '> Apache APISIX is a dynamic, real-time, high-performance open-source API gateway and AI gateway under the Apache Software Foundation, providing load balancing, authentication, rate limiting, observability, MCP/LLM traffic governance, and 100+ plugins.',
  '',
  'Use the page’s `text/markdown` alternate link or the Markdown URLs in `llms-full.txt`. Directory URLs with a Markdown version also support `Accept: text/markdown`.',
  '',
  ...section('Home', homes),
  ...(curatedWithTwins ? [curatedWithTwins, ''] : []),
  '## Full Documentation & Content Index',
  '',
  `- [Complete Markdown Index (llms-full.txt)](${SITE}/llms-full.txt): Full deduplicated catalog of ${en.length} English and ${zh.length} translated Chinese Markdown pages`,
].join('\n');

const llmsFull = [
  '# Apache APISIX — Full Markdown Index',
  '',
  '> Complete deduplicated catalog of agent-readable Markdown twins (`<page>/index.md`) published on apisix.apache.org. For a concise curated entrypoint, start with https://apisix.apache.org/llms.txt.',
  '',
  ...section('Home', homes),
  ...section('Documentation', group(en, '/docs/')),
  ...section('Learning center', group(en, '/learning-center/')),
  ...section('Integrations', group(en, '/integrations/')),
  ...section('Cookbooks', group(en, '/cookbooks/')),
  ...section('Blog', group(en, '/blog/')),
  ...section('Articles', group(en, '/articles/')),
  ...section('中文文档', group(zh, '/docs/')),
  ...section('中文集成', group(zh, '/integrations/')),
  ...section('中文 Cookbook', group(zh, '/cookbooks/')),
  ...section('中文博客', group(zh, '/blog/')),
].join('\n');

fs.writeFileSync(path.join(dist, 'llms.txt'), `${llmsConcise}\n`);
fs.writeFileSync(path.join(dist, 'llms-full.txt'), `${llmsFull}\n`);

console.log(`markdown twins: ${written.size} written, ${skippedFallbackZh} untranslated zh docs skipped, ${skipped} source files had no built page`);
console.log(`llms.txt: ${Buffer.byteLength(llmsConcise, 'utf8')} bytes (curated entrypoint)`);
console.log(`llms-full.txt: ${en.length} en + ${zh.length} zh pages indexed`);

// Validate concise /llms.txt budget and links.
const conciseText = fs.readFileSync(path.join(dist, 'llms.txt'), 'utf8');
if (Buffer.byteLength(conciseText, 'utf8') > 32_768) {
  console.error(`/llms.txt exceeds 32 KB concise budget: ${Buffer.byteLength(conciseText, 'utf8')} bytes`);
  process.exit(1);
}
if (!conciseText.includes(`${SITE}/llms-full.txt`)) {
  console.error('/llms.txt does not link to /llms-full.txt');
  process.exit(1);
}
for (const m of conciseText.matchAll(/\]\(https:\/\/apisix\.apache\.org(\/[^)#\s]*)\)/g)) {
  const linkPath = decodeURI(m[1]);
  if (linkPath === '/llms-full.txt') continue;
  if (linkPath.endsWith('/index.md')) {
    if (!fs.existsSync(path.join(dist, linkPath))) {
      console.error(`/llms.txt links to missing Markdown twin: ${linkPath}`);
      process.exit(1);
    }
    continue;
  }
  const normalized = linkPath.endsWith('/') ? linkPath : `${linkPath}/`;
  const subproj = normalized.match(/^\/docs\/([^/]+)\//)?.[1];
  if (subproj && subproj !== 'apisix' && subproj !== 'general' && !fs.existsSync(path.join(content, `docs-${subproj}-en`))) {
    continue;
  }
  if (!fs.existsSync(path.join(dist, normalized, 'index.html')) || written.has(normalized)) {
    console.error(`/llms.txt contains unresolved or un-twinned link: ${linkPath}`);
    process.exit(1);
  }
}

// Validate complete /llms-full.txt uniqueness and parity with dist/.
const fullText = fs.readFileSync(path.join(dist, 'llms-full.txt'), 'utf8');
const indexedUrls = [...fullText.matchAll(/\]\(https:\/\/apisix\.apache\.org([^\s)]*?)index\.md\)/g)].map((m) => decodeURI(m[1]));
const indexed = new Set(indexedUrls);
if (indexedUrls.length !== indexed.size) {
  const seen = new Set();
  const dupes = [...new Set(indexedUrls.filter((u) => (seen.has(u) ? true : (seen.add(u), false))))];
  console.error(`\n/llms-full.txt lists ${indexedUrls.length - indexed.size} duplicate entries:`);
  for (const u of dupes.slice(0, 10)) console.error(`  ${u}`);
  process.exit(1);
}

const CONTENT_PREFIXES = ['/blog/', '/learning-center/', '/articles/', '/integrations/', '/cookbooks/', '/docs/',
  '/zh/blog/', '/zh/learning-center/', '/zh/articles/', '/zh/integrations/', '/zh/cookbooks/', '/zh/docs/'];
const SECTION_INDEX = new Set([...CONTENT_PREFIXES,
  '/docs/general/events/', '/zh/docs/general/events/']);
const isContentPage = (url) => CONTENT_PREFIXES.some((p) => url.startsWith(p))
  && !SECTION_INDEX.has(url)
  && !/\/(page|tags|archive)\//.test(url) && !/\/(tags|archive)\/$/.test(url);

const missing = [];
const leakedFallbackTwins = [];
const brokenMarkdownAlternates = [];

(function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { scan(p); continue; }
    if (e.name !== 'index.html') continue;
    const relDir = path.relative(dist, dir).split(path.sep).join('/');
    const url = relDir ? `/${relDir}/` : '/';
    const html = fs.readFileSync(p, 'utf8');

    // Every advertised <link rel="alternate" type="text/markdown"> must resolve to a built twin,
    // and every local index.md must match its page's advertised self-alternate.
    const hasLocalTwin = fs.existsSync(path.join(dir, 'index.md'));
    const mdTagMatches = [...html.matchAll(/<link\b[^>]*\btype=["']text\/markdown["'][^>]*>/gi)];
    if (hasLocalTwin && mdTagMatches.length === 0) {
      brokenMarkdownAlternates.push(`${url} has index.md but no text/markdown alternate link`);
    }
    for (const m of mdTagMatches) {
      const hrefMatch = m[0].match(/\bhref=["']([^"']+)["']/i);
      if (!hrefMatch) continue;
      const decodedHref = decodeURI(decodeHTML(hrefMatch[1]));
      const mdPath = decodedHref.startsWith(SITE) ? decodedHref.slice(SITE.length) : decodedHref;
      if (!fs.existsSync(path.join(dist, mdPath))) {
        brokenMarkdownAlternates.push(`${url} -> ${decodedHref}`);
      } else if (hasLocalTwin && decodedHref !== `${SITE}${url}index.md`) {
        leakedFallbackTwins.push(`${url} (advertises ${decodedHref} while local index.md exists)`);
      }
    }

    if (!isContentPage(url)) continue;

    if (url.startsWith('/zh/') && !indexed.has(url)) {
      const enUrl = url.slice(3);
      if (!indexed.has(enUrl)) {
        missing.push(url);
      } else if (fs.existsSync(path.join(dist, url, 'index.md'))) {
        leakedFallbackTwins.push(url);
      }
      continue;
    }

    if (!indexed.has(url)) missing.push(url);
  }
})(dist);

if (missing.length || leakedFallbackTwins.length || brokenMarkdownAlternates.length) {
  if (missing.length) {
    console.error(`\n${missing.length} content pages have no Markdown twin:`);
    for (const u of missing.slice(0, 20)) console.error(`  ${u}`);
  }
  if (leakedFallbackTwins.length) {
    console.error(`\n${leakedFallbackTwins.length} untranslated /zh/ fallback pages leaked duplicate twins:`);
    for (const u of leakedFallbackTwins.slice(0, 20)) console.error(`  ${u}`);
  }
  if (brokenMarkdownAlternates.length) {
    console.error(`\n${brokenMarkdownAlternates.length} pages advertise a missing text/markdown alternate:`);
    for (const u of brokenMarkdownAlternates.slice(0, 20)) console.error(`  ${u}`);
  }
  process.exit(1);
}
console.log('parity: every primary content page has an indexed twin, and all text/markdown alternates resolve');
