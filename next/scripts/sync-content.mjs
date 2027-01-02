/**
 * Content sync: copies markdown from the existing apisix-website repo and the
 * upstream apache/apisix docs checkout into ./content, applying the same
 * normalizations the current sync-docs.js does, plus static-friendly rewrites:
 *   - strip MDX `import` lines
 *   - preserve nested MDX tab groups with readable static labels
 *   - `:::type Title` -> `:::type[Title]` (remark-directive label syntax)
 *   - relative image paths -> raw.githubusercontent.com
 *   - relative .md links -> absolute site URLs
 *
 * In the real migration this script replaces scripts/sync-docs.js and runs in
 * CI before `astro build`, for every project/version in config/apisix-versions.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// Clean export of apache/apisix-website (populated via `git archive`),
// decoupled from any mutable working checkout. In CI, WEBSITE_REPO points at
// the checked-out repo root itself.
const WEBSITE_REPO = process.env.WEBSITE_REPO || path.join(root, '.sync/website');
const OUT = path.join(root, 'content');
const require = createRequire(import.meta.url);

const stats = { copied: 0, tabsConverted: 0, importsStripped: 0, codeTitles: 0, canonicals: 0 };

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

function convertTabs(src) {
  if (!src.includes('<Tabs')) return src;
  stats.tabsConverted += 1;
  // Keep Markdown parseable inside the wrappers. Without JS all examples
  // remain visible. Nested groups have their own labels and default value.
  const groups = [];
  return src.replace(/<([/]?)(Tabs|TabItem)\b([^>]*)>/g, (_, close, tag, attrs) => {
    if (close) {
      if (tag === 'Tabs') groups.pop();
      return '\n\n</div><!-- doc-tab -->\n\n';
    }
    if (tag === 'Tabs') {
      const labels = new Map();
      const id = attrs.match(/\bgroupId=['"]([\w-]+)['"]/)?.[1];
      for (const [, label, value] of attrs.matchAll(/label:\s*['"]([^'"]+)['"],\s*value:\s*['"]([^'"]+)['"]/g)) {
        labels.set(value, label);
      }
      groups.push({ labels, selected: attrs.match(/defaultValue=['"]([^'"]+)/)?.[1] });
      return `\n\n<div class="doc-tabs"${id ? ` data-group="${id}"` : ''}>\n\n`;
    }
    const group = groups.at(-1);
    const value = attrs.match(/value=['"]([^'"]+)/)?.[1] ?? '';
    const label = attrs.match(/label=['"]([^'"]+)/)?.[1] ?? group?.labels.get(value) ?? value;
    const selected = group?.selected === value || /\sdefault\b/.test(attrs);
    const key = /^[\w -]+$/.test(value) ? ` data-value="${value}"` : '';
    return `\n\n<div class="doc-panel"${key}${selected ? ' data-default' : ''}>\n\n**${label}**\n\n`;
  });
}

// Only normalize prose. In particular, an import in a fenced example is
// part of the program, even when it looks exactly like an MDX import.
function normalizeMarkdown(src) {
  const lines = src.split('\n');
  const containers = [];
  let fence;
  for (const [i, line] of lines.entries()) {
    const marker = line.match(/^[ \t]*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
      continue;
    }
    if (marker) {
      fence = marker[1];
    } else if (/^import\s/.test(line)) {
      stats.importsStripped += 1;
      lines[i] = '';
    } else if (/^[ \t]*:::/.test(line)) {
      // Preserve indentation inside lists. A title without a type is a note.
      const directive = line.match(/^([ \t]*)(:{3,})(\w+)?(?:[ \t]+(.+?))?[ \t]*$/);
      if (!directive) continue;
      const [, indent, colons, type, title] = directive;
      if (type || title) {
        containers.push({ start: i, width: colons.length });
        lines[i] = indent + colons + (type || 'note') + (title ? `[${title}]` : '');
      } else if (containers.length) {
        // remark-directive needs the outer fence to be longer than its children.
        const { start, width } = containers.pop();
        lines[start] = lines[start].replace(/:{3,}/, ':'.repeat(width));
        lines[i] = indent + ':'.repeat(width);
        const parent = containers.at(-1);
        if (parent) parent.width = Math.max(parent.width, width + 1);
      }
    } else {
      lines[i] = line
        .replace(/`(\[[^\]`]+\]\((?:[\w./-]+\.md(?:#[\w-]+)?|#[\w-]+)\))`/g, '$1')
        .replace(/(\*\*[^*]+：\*\*)(?=\p{Script=Han})/gu, '$1 ');
    }
  }
  return lines.join('\n');
}

function transform(src, {
  docBase, blogBase, ghProject, ghRef = 'master', relPath = '',
} = {}) {
  let out = convertTabs(normalizeMarkdown(src));
  let canonicalUrl = null;
  // Upstream docs embed MDX <head> blocks carrying a cross-site canonical
  // (e.g. plugin pages -> docs.api7.ai/hub/*). Docusaurus hoists them into
  // the page head; we lift the URL into frontmatter for the layout to emit.
  out = out.replace(
    /\n<head>\s*\n\s*<link rel="canonical" href="([^"]+)"\s*\/?>\s*\n<\/head>\s*\n/,
    (_m, url) => {
      stats.canonicals += 1;
      canonicalUrl = url;
      return '\n';
    },
  );
  if (canonicalUrl) {
    out = out.replace(/^---\n/, `---\ncanonical: "${canonicalUrl}"\n`);
  }
  // Docusaurus code-block titles -> a static caption div above the fence.
  // Covers all observed meta spellings:
  //   ```yaml title="x"   |   ``` yaml title="x"   |   ```shell {title="x"}
  // Only top-level fences; indented ones (inside lists) keep their meta,
  // which the highlighter ignores harmlessly.
  out = out.replace(
    /^```[ \t]*(\w[\w-]*)?[ \t]+(?:title="([^"]+)"|\{title="([^"]+)"\})[ \t]*(.*)$/gm,
    (_m, lang, t1, t2, rest) => {
      stats.codeTitles += 1;
      return `<div class="code-title">${t1 ?? t2}</div>\n\n\`\`\`${lang ?? ''}${rest ? ` ${rest}` : ''}`;
    },
  );
  if (ghProject) {
    // ../assets/... and ../../docs/assets/... image refs -> raw GitHub (same
    // origin the current site ultimately serves many of these from).
    const assets = `https://raw.githubusercontent.com/apache/${ghProject}/${ghRef}/docs/assets/`;
    out = out.replace(/(\(|<img\s+[^>]*?\bsrc=["'])(?:\.\.\/)+(?:docs\/)?assets\//g, `$1${assets}`);
  }
  if (docBase) {
    // Relative .md links -> absolute pretty URLs (mirrors current site
    // behavior). Docusaurus resolves these against the linking document's own
    // directory, so `../foo.md` from plugins/bar.md is /docs/<project>/foo/,
    // while `foo.md` from the same file is /docs/<project>/plugins/foo/.
    // A stray slash before the anchor (`../x.md/#y`) appears upstream too.
    const dir = path.posix.dirname(relPath.split(path.sep).join('/'));
    out = out.replace(
      /\]\((\.{0,2}\/?[\w\-./]+)\.md\/?(#[^)]*)?\)/g,
      (_m, p, hash) => {
        const joined = p.startsWith('/')
          ? p.replace(/^\//, '')
          : path.posix.join(dir === '.' ? '' : dir, p);
        // Some upstream links climb past the docs root and re-enter it, e.g.
        // `../../../en/latest/plugins/x.md` — Docusaurus normalises that back
        // to the project root, so drop any leading ../ and <locale>/latest/.
        const clean = path.posix.normalize(joined)
          .replace(/^(\.\.\/)+/, '')
          .replace(/^(?:en|zh)\/latest\//, '');
        return `](${docBase}/${clean}/${hash || ''})`;
      },
    );
  }
  if (blogBase) {
    // Blog cross-references: Docusaurus resolves `./YYYY-MM-DD-name.md` by
    // post id to /blog/YYYY/MM/DD/name/.
    out = out.replace(/\]\((?:\.\/)?(\d{4})-(\d{2})-(\d{2})-([^)#\s]+?)\.md(#[^)]*)?\)/g,
      (_m, y, mo, d, name, hash) => `](${blogBase}/${y}/${mo}/${d}/${name}/${hash || ''})`);
  }
  return out;
}

function copyTree(srcDir, outDir, opts = {}, filter = () => true) {
  for (const f of walk(srcDir)) {
    if (!f.endsWith('.md') || !filter(f)) continue;
    const rel = path.relative(srcDir, f);
    const dest = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, transform(fs.readFileSync(f, 'utf8'), { ...opts, relPath: rel }));
    stats.copied += 1;
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// Static-page data stays owned by the existing site until Docusaurus is
// retired. Copy it into the Astro content tree so both generators render the
// same releases and plugin catalog without maintaining a second source.
const downloads = require(path.join(WEBSITE_REPO, 'config/downloads.js'));
const plugins = JSON.parse(fs.readFileSync(
  path.join(WEBSITE_REPO, 'website/static/data/plugins.json'),
  'utf8',
));
const repoInfoPath = path.join(WEBSITE_REPO, 'config/repos-info.json');
const repoInfo = fs.existsSync(repoInfoPath)
  ? JSON.parse(fs.readFileSync(repoInfoPath, 'utf8'))
  : {};
fs.writeFileSync(
  path.join(OUT, 'site-data.json'),
  `${JSON.stringify({ downloads, plugins, repoInfo }, null, 2)}\n`,
);
const pluginIconSource = path.join(WEBSITE_REPO, 'website/static/js/plugin-icon.js');
const pluginIconOutput = path.join(root, 'public/js/plugin-icon.js');
fs.mkdirSync(path.dirname(pluginIconOutput), { recursive: true });
fs.copyFileSync(pluginIconSource, pluginIconOutput);

// Blog (both locales), learning center, articles, general docs — all already
// live as markdown in the apisix-website repo.
copyTree(path.join(WEBSITE_REPO, 'blog/en/blog'), path.join(OUT, 'blog-en'), { blogBase: '/blog' });
copyTree(path.join(WEBSITE_REPO, 'blog/zh/blog'), path.join(OUT, 'blog-zh'), { blogBase: '/zh/blog' });
copyTree(path.join(WEBSITE_REPO, 'website/learning-center'), path.join(OUT, 'learning-center'));
copyTree(path.join(WEBSITE_REPO, 'website/articles'), path.join(OUT, 'articles'));
copyTree(path.join(WEBSITE_REPO, 'website/integrations/en'), path.join(OUT, 'integrations-en'));
copyTree(path.join(WEBSITE_REPO, 'website/integrations/zh'), path.join(OUT, 'integrations-zh'));
copyTree(path.join(WEBSITE_REPO, 'website/cookbooks/en'), path.join(OUT, 'cookbooks-en'));
copyTree(path.join(WEBSITE_REPO, 'website/cookbooks/zh'), path.join(OUT, 'cookbooks-zh'));
copyTree(path.join(WEBSITE_REPO, 'website/docs/general'), path.join(OUT, 'docs-general'),
  { docBase: '/docs/general', ghProject: 'apisix-website' });
copyTree(path.join(WEBSITE_REPO, 'website/i18n/zh/docusaurus-plugin-content-docs/current'), path.join(OUT, 'docs-general-zh'),
  { docBase: '/zh/docs/general', ghProject: 'apisix-website' });

// Upstream project docs (current version), en + zh where present.
// key = URL segment under /docs/, repo = apache/<repo> checkout under .sync/.
const PROJECTS = [
  { key: 'apisix', repo: 'apisix' },
  { key: 'ingress-controller', repo: 'apisix-ingress-controller' },
  { key: 'helm-chart', repo: 'apisix-helm-chart' },
  { key: 'docker', repo: 'apisix-docker' },
  { key: 'java-plugin-runner', repo: 'apisix-java-plugin-runner' },
  { key: 'go-plugin-runner', repo: 'apisix-go-plugin-runner' },
  { key: 'python-plugin-runner', repo: 'apisix-python-plugin-runner' },
];

for (const { key, repo } of PROJECTS) {
  const docsRoot = path.join(root, '.sync', repo, 'docs');
  for (const loc of ['en', 'zh']) {
    const src = path.join(docsRoot, loc, 'latest');
    if (!fs.existsSync(src)) continue;
    const outDir = path.join(OUT, `docs-${key}-${loc}`);
    copyTree(src, outDir, {
      docBase: `${loc === 'zh' ? '/zh' : ''}/docs/${key}`,
      ghProject: repo,
    });
    const cfg = path.join(src, 'config.json');
    if (fs.existsSync(cfg)) {
      const config = JSON.parse(fs.readFileSync(cfg, 'utf8'));
      if (key === 'apisix') {
        config.versions = require(path.join(WEBSITE_REPO, 'config/apisix-versions.js')).versions;
      }
      fs.writeFileSync(path.join(outDir, 'config.json'), JSON.stringify(config));
    }
    if (key === 'apisix' && loc === 'en') {
      ['admin-api', 'control-api'].forEach((apiId) => {
        const spec = path.join(src, `${apiId}.json`);
        if (fs.existsSync(spec)) fs.copyFileSync(spec, path.join(outDir, `${apiId}.json`));
      });
    }
  }
}

// Record the ref each project was synced from, so "Edit this page" links point
// at the revision the reader is actually looking at rather than a guessed
// branch. Sub-projects are cloned at their newest release tag/branch, and the
// default branch differs across repos (some `master`, some `main`).
const refs = {};
for (const { key, repo } of PROJECTS) {
  const checkout = path.join(root, '.sync', repo);
  if (!fs.existsSync(checkout)) continue;
  try {
    const head = execSync('git symbolic-ref --short -q HEAD || git describe --tags --exact-match 2>/dev/null || git rev-parse HEAD',
      { cwd: checkout, encoding: 'utf8', shell: '/bin/bash' }).trim();
    if (head) refs[key] = head;
  } catch { /* leave unset; the page falls back to the default branch */ }
}
fs.writeFileSync(path.join(OUT, 'doc-refs.json'), `${JSON.stringify(refs, null, 2)}\n`);

console.log('sync-content done:', JSON.stringify(stats));
console.log('doc refs:', JSON.stringify(refs));
