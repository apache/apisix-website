import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { fromMarkdown } from 'mdast-util-from-markdown';

const site = 'https://apisix.apache.org';
const read = (file) => readFileSync(file, 'utf8');
const page = (where, path) => load(read(where + path + 'index.html'));
const entries = JSON.parse(read('generated/pages.json'));
// The export is the whole site, including routes that the redesign doesn't render.
for (const file of readdirSync('../dist', { recursive: true })) {
  const target = 'out/' + file;
  assert.ok(existsSync(target), file + ' missing from export');
  if (
    /^(?:zh\/)?docs\/[^/]+\/(?:next|(?:[\w-]+-)?v?\d+\.\d+(?:\.\d+)?)\/.+\.html$/.test(file) ||
    /(?:^|\/)(?:404\.html|rss\.xml|atom\.xml|robots\.txt|\.htaccess|\.asf\.yaml)$/.test(file)
  ) {
    assert.ok(readFileSync(target).equals(readFileSync('../dist/' + file)), file + ' changed');
  }
}
let snippets = 0;
let tabs = 0;
const anchors = new Map();
const catalogs = new Map();
const tags = ($, selector, attr) =>
  $(selector)
    .map((_, node) => $(node).attr(attr))
    .get()
    .sort();

for (const { path } of entries) {
  const before = page('../dist', path);
  const after = page('out', path);
  for (const [selector, attr] of [
    ['link[rel=canonical]', 'href'],
    ['link[hreflang]', 'href'],
    ['meta[name=robots]', 'content'],
    ['link[rel=sitemap]', 'href'],
  ]) {
    assert.deepEqual(
      tags(after, selector, attr),
      tags(before, selector, attr),
      path + ' ' + selector,
    );
  }
  if (!before('article.docs-content').length) continue;
  const original = before('article.docs-content pre')
    .toArray()
    .map((el) => before(el).text());
  const rendered = after('article.docs-content pre,.reader pre')
    .toArray()
    .map((el) => after(el).text());
  assert.deepEqual(rendered, original, path + ' code blocks');
  after('.reader p').each((_, node) => {
    assert.doesNotMatch(after(node).text(), /^\s*:{3,}(?:\w+|\s|$)/, path + ' raw admonition');
  });
  snippets += original.length;
  const ids = new Set(tags(after, '[id]', 'id'));
  anchors.set(path, ids);
  after('.reader .doc-tabs').each((_, group) => {
    const panels = after(group).children('.doc-panel');
    assert.ok(panels.length > 0, path + ' empty tab group');
    assert.ok(panels.filter('[data-default]').length <= 1, path + ' conflicting default tabs');
    for (const panel of panels) {
      assert.ok(after(panel).children().first().is('p:has(strong)'), path + ' missing tab label');
    }
    tabs++;
  });
  if (path.includes('/apisix/plugins/')) catalogs.set(path, after('h1').first().text());
  for (const id of tags(before, 'article.docs-content :is(h1,h2,h3,h4,h5,h6)[id]', 'id')) {
    assert.ok(ids.has(id), path + '#' + id);
  }
  const markdown = after('link[type="text/markdown"]').attr('href');
  assert.ok(markdown && existsSync('out' + new URL(markdown, site).pathname), path + ' Markdown');
  if (before('#api-reference-container').length)
    assert.equal(after('#api-reference-container').length, 1, path);
}

// Read the final export, including pages owned by the other renderers.
const alternatives = new Map();
for (const prefix of ['', '/zh']) {
  const xml = load(read('out' + prefix + '/sitemap.xml'), { xml: true });
  const titles = new Map();
  const descriptions = new Map();
  for (const loc of xml('url > loc').toArray()) {
    const url = new URL(xml(loc).text());
    const path = decodeURIComponent(url.pathname);
    assert.equal(url.origin, site, path);
    assert.equal(path.startsWith('/zh/'), Boolean(prefix), path);
    assert.ok(!alternatives.has(url.href), 'Duplicate sitemap URL ' + url.href);
    const $ = page('out', path);
    assert.deepEqual(tags($, 'link[rel=canonical]', 'href'), [url.href], path);
    assert.doesNotMatch(
      tags($, 'meta[name=robots]', 'content').join(),
      /\b(noindex|none)\b/i,
      path,
    );
    assert.equal($('h1').length, 1, path);
    assert.equal($('title').length, 1, path);
    assert.equal($('meta[name=description]').length, 1, path);
    const title = $('title').text().trim();
    const description = $('meta[name=description]').attr('content')?.trim();
    assert.ok(title && description, 'Missing search metadata on ' + path);
    if (prefix)
      assert.match(description, /\p{Script=Han}/u, 'Missing Chinese description on ' + path);
    assert.ok(!titles.has(title), path + ' repeats the title of ' + titles.get(title));
    titles.set(title, path);
    assert.ok(!descriptions.has(description), path + ' repeats ' + descriptions.get(description));
    descriptions.set(description, path);
    const links = $('link[hreflang]');
    const targets = Object.fromEntries(
      links.toArray().map((el) => [$(el).attr('hreflang'), $(el).attr('href')]),
    );
    if (links.length) {
      assert.equal(links.filter('[rel~=alternate]').length, links.length, path);
      assert.deepEqual(tags($, 'link[hreflang]', 'hreflang'), ['en', 'x-default', 'zh'], path);
      assert.equal(targets[prefix ? 'zh' : 'en'], url.href, path);
      assert.notEqual(targets.en, targets.zh, path);
      assert.equal(targets['x-default'], targets.en, path);
    }
    alternatives.set(url.href, targets);
  }
  const edit = prefix + '/edit/';
  assert.ok(!alternatives.has(site + edit), edit);
  const robots = tags(page('out', edit), 'meta[name=robots]', 'content');
  assert.equal(robots.length, 1, edit);
  assert.match(robots[0], /^noindex(?:,\s*follow)?$/i, edit);
}
assert.ok(alternatives.has(site + '/blog/2023/04/07/apisix-unity-group-q&a/'));
assert.equal(
  alternatives.get(site + '/blog/2023/09/20/wecity-uses-apisix/')?.zh,
  site + '/zh/blog/2023/10/09/wecity-uses-apisix/',
);
for (const [url, targets] of alternatives) {
  for (const target of new Set(Object.values(targets))) {
    assert.deepEqual(alternatives.get(target), targets, 'Mismatched alternates on ' + url);
  }
}

const catalog = read('out/llms-full.txt');
const records = new Set(catalog.split('\n'));
for (const file of readdirSync('out', { recursive: true })) {
  if (!/(^|\/)index\.md$/.test(file)) continue;
  const md = read('out/' + file);
  const $ = page('out/', file.slice(0, -'index.md'.length));
  const headings = fromMarkdown(md).children.filter(
    (node) => node.type === 'heading' && node.depth === 1,
  );
  assert.equal(headings.length, 1, file);
  const [first, second, third] = md.split('\n\n', 3);
  const title = first.slice(2);
  // Marketing uses the page title. Plugin readers use a short ID for the H1.
  const metaTitle = $('title').text().trim();
  const titles = [
    $('main h1').first().text().trim(),
    metaTitle,
    metaTitle.replace(/ \| Apache APISIX$/, ''),
  ];
  assert.ok(first.startsWith('# ') && title && titles.includes(title), file + ' title');
  const description = $('meta[name=description]').attr('content')?.replace(/\s+/g, ' ').trim();
  if (file.startsWith('blog/') || file.startsWith('zh/blog/')) {
    const prose = $('article.prose');
    prose.find('pre, code, kbd, script, style').remove();
    assert.equal(prose.find('strong strong').length, 0, file + ' nested emphasis');
    assert.doesNotMatch(
      prose.text(),
      /\*\*[^*\n]+\*\*|\[[^\]\n]+\]\((?:https?:\/\/|\.\.?\/)/,
      file,
    );
    assert.doesNotMatch(description, /`[^`]+`/, file);
  }
  assert.ok(
    description && [second, third].some((line) => line?.replace(/^> /, '') === description),
    file + ' description',
  );
  const url = new URL(file, site).href;
  assert.ok(records.has(`- [${title}](${url}) — ${description}`), file + ' catalog entry');
}
assert.equal(read('out/llms.txt').match(/^## Product guides$/gm)?.length, 1);
for (const prefix of ['', '/zh']) {
  const xml = read('out' + prefix + '/sitemap.xml');
  const index = JSON.parse(read('out/search/' + (prefix ? 'zh' : 'en') + '.json'));
  for (const [project, label] of [
    ['general', prefix ? '社区' : 'Community'],
    ['docker', 'Docker'],
    ['helm-chart', 'Helm'],
  ]) {
    const base = prefix + '/docs/' + project + '/';
    const docs = index.filter((row) => row.path.startsWith(base));
    if (existsSync('../dist' + base)) assert.ok(docs.length, base);
    for (const row of docs) {
      assert.equal(row.scope, 'resource', row.path);
      assert.equal(row.project, label, row.path);
    }
  }
  for (const api of ['admin-api', 'control-api']) {
    const path = prefix + '/docs/apisix/' + api + '/';
    const result = index.find((entry) => entry.path === path);
    assert.deepEqual(result.headings, [], path + ' must not link to hidden fallback headings');
  }
  for (const route of [
    '/downloads/',
    '/comparisons/',
    '/blog/',
    '/articles/',
    '/cookbooks/',
    '/events/archive/',
    '/learning-center/',
    '/team/',
    '/integrations/',
    '/docs/general/events/',
  ]) {
    const path = prefix + route;
    const before = page('../dist', path);
    const after = page('out', path);
    for (const selector of ['link[rel=canonical]', 'link[hreflang]']) {
      assert.deepEqual(tags(after, selector, 'href'), tags(before, selector, 'href'), path);
    }
    assert.equal(after('.mast').length, 1, path);
    assert.equal(after('main h1').length, 1, path);
    assert.equal(after('script[data-analytics=matomo]').length, 1, path);
    for (const link of tags(after, '.release-actions a, .quick-links a', 'href')) {
      const url = new URL(link, site + path);
      if (url.origin !== site) continue;
      assert.ok(existsSync('out' + url.pathname + 'index.html'), path + ' → ' + link);
      if (url.hash) assert.equal(after(url.hash).length, 1, path + ' → ' + link);
    }
    if (route === '/downloads/') {
      const sources = tags(before, '.download-options a', 'href');
      assert.ok(sources.length > 0);
      assert.deepEqual(tags(after, '.download-options a', 'href'), sources);
      for (const url of sources)
        assert.ok(read('out' + path + 'index.md').includes('](' + url + ')'), url);
    }
  }
  const comparison = prefix ? '/comparisons/apisix-vs-kong/' : '/learning-center/apisix-vs-kong/';
  for (const route of [
    '/',
    '/docs/',
    '/plugins/',
    '/ai-gateway/',
    '/api-gateway/',
    '/ingress-controller/',
    comparison,
  ]) {
    const path = prefix + route;
    const $ = page('out', path);
    assert.equal($('h1').length, 1, path);
    for (const href of tags($, 'a[href]', 'href')) {
      assert.doesNotMatch(href, /\$(?:\{|%7b)/i, path + ' unresolved link');
    }
    if (prefix) {
      for (const href of tags(
        $,
        'main a[href^="/blog/"], main a[href^="/learning-center/"]',
        'href',
      )) {
        const translated = prefix + new URL(href, site).pathname;
        if (!existsSync('out' + translated + 'index.html')) continue;
        const canonical = page('out', translated)('link[rel=canonical]').attr('href');
        assert.notEqual(canonical, site + translated, path + ' use the translation: ' + translated);
      }
    }
    for (const href of tags($, 'main a[href*="/docs/"]', 'href')) {
      const target = new URL(href, site + path);
      if (target.origin !== site) continue;
      assert.ok(target.pathname.startsWith(prefix + '/docs/'), path + ' language: ' + href);
      assert.ok(anchors.has(target.pathname), path + ' missing page: ' + href);
      if (target.hash)
        assert.ok(
          anchors.get(target.pathname).has(decodeURIComponent(target.hash.slice(1))),
          path + ' missing heading: ' + href,
        );
    }
    if (route === '/ingress-controller/') {
      const release = $('#cap-kube-sync a').attr('href');
      assert.match(
        release,
        /^https:\/\/github\.com\/apache\/apisix-ingress-controller\/releases\/tag\/\d+\.\d+\.\d+$/,
      );
      assert.ok(
        read('out' + path + 'index.md').includes('](' + release + ')'),
        path + ' release link',
      );
    }
    assert.equal($('link[rel=canonical]').attr('href'), site + path, path);
    assert.equal($('script[data-analytics=matomo]').length, 1, path);
    const schema = JSON.parse($('script[type="application/ld+json"]').text());
    assert.ok(schema.length, path + ' schema');
    const md = read('out' + path + 'index.md');
    for (const metric of $('.stat, .evidence a')) {
      const value = $(metric).find('strong, b').text().trim();
      const label = $(metric).find('span').text().trim();
      assert.ok(md.includes(value + ' ' + label), path + ' Markdown metric: ' + label);
    }
    for (const tier of $('td .tier')) {
      const href = new URL($(tier).prev('a').attr('href'), site + path);
      assert.ok(
        md.includes('](' + href + ') ' + $(tier).text().trim()),
        path + ' Markdown: ' + href,
      );
    }
    if (route === '/') {
      const schemas = schema.filter((item) => item['@type'] === 'FAQPage');
      assert.equal(schemas.length, 1, path);
      const [faq] = schemas;
      const questions = $('#common-questions details');
      assert.equal(questions.length, 12, path);
      assert.equal(faq.mainEntity.length, questions.length, path);
      assert.equal(new Set(faq.mainEntity.map((entry) => entry.name)).size, questions.length);
      questions.each((i, el) => {
        const question = $(el).find('summary').text().trim();
        const answer = $(el).find('p').clone();
        const link = answer.find('a');
        const href = link.attr('href');
        assert.equal(faq.mainEntity[i].name, question);
        assert.equal(faq.mainEntity[i].acceptedAnswer.text, answer.text().trim());
        const [target, anchor] = href.split('#');
        assert.ok(href.startsWith(prefix + '/'), href);
        const destination = page('out', target);
        if (anchor) assert.equal(destination('#' + anchor).length, 1, href);
        link.replaceWith('[' + link.text() + '](' + site + href + ')');
        assert.ok(md.includes('### ' + question + '\n\n' + answer.text().trim()), question);
      });
      assert.equal(
        schema.find((item) => item['@type'] === 'SoftwareApplication').description,
        $('meta[name="description"]').attr('content'),
      );
      for (const label of ['OpenAI, Anthropic, AWS Bedrock', 'HONOR — ', 'Standalone Admin API']) {
        assert.ok(md.includes(label), path + ' Markdown: ' + label);
      }
      for (const code of $('.example pre code')) {
        const language = $(code).hasClass('language-json') ? 'json' : 'yaml';
        const label = $(code).closest('.code').find('div').first().clone();
        label.find('button, svg').remove();
        assert.ok(
          md.includes(label.text().trim() + '\n\n```' + language + '\n' + $(code).text() + '\n```'),
          path + ' ' + language,
        );
      }
    }
    if (route === '/docs/') {
      const groups = schema.filter((entry) => entry['@type'] === 'CollectionPage');
      assert.equal(groups.length, 1, path + ' schema');
      assert.deepEqual(
        groups[0].hasPart.map((entry) => entry.url),
        [
          site + prefix + '/docs/apisix/getting-started/README/',
          site + prefix + '/docs/ingress-controller/overview/',
          site + prefix + '/plugins/',
        ],
        path + ' primary navigation',
      );
    }
    if (prefix && route === comparison) {
      const article = schema.find((entry) => entry['@type'] === 'TechArticle');
      assert.equal(article.inLanguage, 'zh');
      assert.equal(article.datePublished, undefined);
    }
    if (['/api-gateway/', '/ingress-controller/', comparison].includes(route)) {
      for (const tag of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
        assert.equal($(tag).attr('content'), site + '/img/apache-apisix.png', path + ' ' + tag);
      }
    }
    assert.equal(xml.split('<loc>' + site + path + '</loc>').length, 2, path + ' sitemap');
    assert.equal(
      catalog.split('](' + site + path + 'index.md)').length,
      2,
      path + ' Markdown index',
    );
    assert.ok(md.startsWith('# '), path);
  }
  const hub = prefix + '/plugins/';
  const cards = page('out', hub);
  cards('[data-plugin]').each((_, card) => {
    const { href, 'data-plugin': name } = card.attribs;
    assert.equal(cards(card).find('h3').text().trim(), name, href);
    assert.equal(catalogs.get(href), name, href);
    assert.equal(index.find((row) => row.path === href)?.title, name, href);
  });
  const links = ($) => tags($, '[data-plugin]', 'href');
  assert.deepEqual(links(page('out', hub)), links(page('../dist', hub)), hub + ' catalog');
}
console.log(
  'Verified',
  entries.length,
  'documentation pages,',
  tabs,
  'tab groups,',
  snippets,
  'code blocks and both sets of landing pages.',
);
