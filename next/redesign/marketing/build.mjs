// Render the product site with the same canonical origin, analytics,
// organization schema, legal footer and assets as the existing Astro build.
import { appendFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { load } from 'cheerio';
import { buildResources } from './resources.mjs';
import home from './home.mjs';
import ai from './ai-gateway.mjs';
import api from './api-gateway.mjs';
import ingress from './ingress-controller.mjs';
import kong from './apisix-vs-kong.mjs';
import { decorateFooter, navigation } from './components.mjs';

const dist = resolve(import.meta.dirname, '../../dist');
const out = resolve(import.meta.dirname, '../out');
const site = 'https://apisix.apache.org';
const comparison = {
  en: '/learning-center/apisix-vs-kong/',
  zh: '/zh/comparisons/apisix-vs-kong/',
};
const pages = [
  {
    en: '/',
    render: home,
    style: 'landing',
    classes: 'page-home',
    label: 'Apache APISIX',
    aliases: 'Home 首页 项目首页',
  },
  {
    en: '/api-gateway/',
    render: api,
    style: 'sibling',
    classes: 'page-ai page-api',
    label: 'API Gateway',
    aliases: 'API 网关',
  },
  {
    en: '/ingress-controller/',
    render: ingress,
    style: 'sibling',
    classes: 'page-ai page-kube',
    label: 'Ingress Controller',
  },
  { en: '/ai-gateway/', render: ai, classes: 'page-ai', label: 'AI Gateway', aliases: 'AI 网关' },
  {
    ...comparison,
    render: kong,
    style: 'versus',
    classes: 'page-ai page-vs',
    label: 'Comparisons',
    aliases: 'Kong',
  },
];

const astro = (path) => load(readFileSync(join(dist, path, 'index.html'), 'utf8'));
const plain = (node) => node.text().replace(/\s+/g, ' ').trim();

function addMetadata($, { en, zh, path, lang, title, description, render }) {
  const url = site + path;
  $('title').text(title);
  $('link[rel=icon]').attr('href', '/assets/apisix.svg');
  $('meta[name="description"],meta[property="og:description"]').attr('content', description);
  $('meta[property="og:title"]').attr('content', title);
  $('meta[property="og:url"]').attr('content', url);
  if (render !== ai) {
    $('meta[property="og:image"],meta[name="twitter:image"]').attr(
      'content',
      site + '/img/apache-apisix.png',
    );
  }
  $('link[rel="canonical"]').attr('href', url);
  $('link[rel="alternate"]').remove();
  for (const [locale, target] of Object.entries({ en, zh, 'x-default': en })) {
    $('head').append(`<link rel="alternate" hreflang="${locale}" href="${site + target}">`);
  }
  $('head').append(`<link rel="alternate" type="text/markdown" href="${url}index.md">`);

  const schema = $('head script[type="application/ld+json"]');
  const entries = JSON.parse(schema.text()).filter((entry) => entry['@type'] !== 'FAQPage');
  const common = { description, url, inLanguage: lang };
  if (render === kong) {
    const article = JSON.parse(astro(en)('head script[type="application/ld+json"]').text()).find(
      (entry) => entry['@type'] === 'TechArticle',
    );
    // The publication date belongs to the existing English article.
    if (lang === 'zh') delete article.datePublished;
    entries.push({ ...article, ...common, headline: title, mainEntityOfPage: url });
    $('meta[property="og:type"]').attr('content', 'article');
  } else if (render === home) {
    entries.find((entry) => entry['@type'] === 'SoftwareApplication').description = description;
  } else {
    entries.push({ '@context': 'https://schema.org', '@type': 'WebPage', ...common, name: title });
  }
  const questions = $('.answers details')
    .toArray()
    .map((el) => ({
      '@type': 'Question',
      name: plain($(el).find('summary')),
      acceptedAnswer: { '@type': 'Answer', text: plain($(el).find('p')) },
    }));
  entries.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions });
  schema.text(JSON.stringify(entries).replaceAll('<', '\\u003c'));
}

// Use the same visible text for the HTML and its Markdown alternate, including
// expandable reference sections. Keep fenced examples and source links intact.
function markdown($, path, title, description) {
  const root = $('main').clone();
  root.find('svg,button,.fabric,[aria-hidden=true]').remove();
  root.find('br').replaceWith(' ');
  root.find('.stories strong').after(' — ');
  root.find('.stat strong, .evidence a > b').after(' ');
  root.find('td .tier').before(' ');
  root.find('.flow-step .arrow').text(' → ');
  root.find('.chip-row span.chip + span.chip').before(', ');
  root.find('.release-meta > div').each((_, el) => {
    const pair = $(el);
    pair.replaceWith($('<p></p>').text(plain(pair.find('dt')) + ' · ' + plain(pair.find('dd'))));
  });
  root.find('a[href]').each((_, el) => {
    const link = $(el);
    const label = plain(link) || link.find('img').attr('alt');
    link.text(label ? `[${label}](${new URL(link.attr('href'), site + path)})` : '');
  });
  const lines = ['# ' + title, description];
  root.find('h2,h3,h4,summary,p,li,pre,tr,a').each((_, el) => {
    const node = $(el);
    if (node.parents('h2,h3,h4,summary,p,li,tr,a').length) return;
    const text = plain(node);
    if (!text || text === description) return;
    if (el.name === 'pre') {
      const language = node
        .find('code')
        .attr('class')
        ?.match(/\blanguage-(\w+)/)?.[1];
      if (language) lines.push(plain(node.prev()));
      lines.push('```' + (language || '') + '\n' + node.text() + '\n```');
    } else if (el.name === 'tr')
      lines.push(
        '- ' +
          node
            .children()
            .toArray()
            .map((cell) => plain($(cell)))
            .join(' · '),
      );
    else if (el.name === 'summary' || el.name === 'h3') lines.push('### ' + text);
    else lines.push((el.name === 'h2' ? '## ' : el.name === 'li' ? '- ' : '') + text);
  });
  return lines.join('\n\n') + '\n';
}

function frame($, config) {
  const { path, render, style } = config;
  $('header.site-header').replaceWith(navigation(config));
  $('main').attr('id', 'main').after($('.announcement').remove());
  decorateFooter($, config);
  // A translated talk can use a different language from its navigation.
  $('.skip, header.mast, dialog.lookup, footer').attr('lang', config.t('en', 'zh-CN'));
  $('#nav a')
    .filter((_, a) => $(a).attr('href') === path)
    .attr('aria-current', 'page')
    .closest('.menu')
    .addClass('current');
  if (render) $('link[rel="stylesheet"]').remove();
  for (const css of [
    'site',
    render && render !== home && 'product',
    render ? style : 'resources',
  ].filter(Boolean)) {
    $('head').append(`<link rel="stylesheet" href="/marketing/${css}.css">`);
  }
  $('head').append('<script defer src="/marketing/site.js"></script>');
}

function renderPage(config) {
  const { render, prefix, path, classes } = config;
  const { title, description, content } = render(config);
  const $ = astro(prefix + (render === home ? '/' : '/ai-gateway/'));
  $('main').html(content);
  $('body').attr('class', classes);
  frame($, config);
  if (render === kong) $('#nav a[href$="/comparisons/"]').addClass('current');
  addMetadata($, { ...config, title, description });
  mkdirSync(join(out, path), { recursive: true });
  writeFileSync(join(out, path, 'index.html'), $.html());
  writeFileSync(join(out, path, 'index.md'), markdown($, path, title, description));
  return [title.split(' | ')[0], path, config.label, description, config.aliases ?? ''];
}

export function buildMarketing() {
  const paths = [];
  const generated = (path) =>
    JSON.parse(readFileSync(join(import.meta.dirname, '../generated', path, 'index.json'), 'utf8'));
  const { groups } = generated('plugins');
  const counts = {
    plugins: groups.reduce((total, group) => total + group.plugins.length, 0),
    ai: groups.find((group) => group.id === 'AI').plugins.length,
    ingress: generated('docs/ingress-controller/overview').versions[0].title.replace(/^v/, ''),
  };
  cpSync(join(import.meta.dirname, 'public'), join(out, 'marketing'), { recursive: true });
  // Keep a single stylesheet request on static pages while sharing the Fumadocs dialog styles.
  appendFileSync(
    join(out, 'marketing/site.css'),
    readFileSync(join(import.meta.dirname, '../app/search.css')),
  );
  for (const lang of ['en', 'zh']) {
    const prefix = lang === 'zh' ? '/zh' : '';
    const t = (en, zh) => (lang === 'zh' ? zh : en);
    const products = pages.map((page) => {
      const zh = page.zh ?? '/zh' + page.en;
      return renderPage({
        ...page,
        counts,
        lang,
        prefix,
        t,
        zh,
        path: t(page.en, zh),
        comparison: comparison[lang],
      });
    });

    paths.push(...products.map(([, path]) => path));
    const resources = buildResources({
      dist,
      out,
      prefix,
      t,
      astro,
      comparison: comparison[lang],
      frame,
      products,
      markdown,
    });
    paths.push(prefix + '/downloads/');
    // Fumadocs already publishes the complete section index at /search/{lang}.json.
    const rows = [...products, ...resources];
    writeFileSync(join(out, 'marketing', 'search-' + lang + '.json'), JSON.stringify(rows));
  }
  return paths;
}
