// Build Fumadocs data from the same rendered Markdown and navigation as the Astro site.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { docHref } from '../../src/lib/doc-href.mjs';
import { sectionAliases, translatedId } from './sections.mjs';
import chinese from './zh.json' with { type: 'json' };

const site = 'https://apisix.apache.org';
const projects = {
  apisix: 'APISIX',
  'ingress-controller': 'Ingress Controller',
  general: 'Community',
  docker: 'Docker',
  'helm-chart': 'Helm',
};
const root = resolve(import.meta.dirname, '..');
const label = (el) => el.text().replace(/\s+/g, ' ').trim();

function write(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data) + '\n');
}

function metadata($, path) {
  const zh = path.startsWith('/zh/');
  const heading = $('main h1').last();
  const markdown = $('head link[type="text/markdown"]').attr('href');
  const canonical = $('head link[rel="canonical"]').attr('href');
  if (!heading.length || !canonical) throw new Error(`Missing heading or canonical on ${path}`);
  return {
    path,
    lang: zh ? 'zh' : 'en',
    title: label(heading),
    h1Id: heading.attr('id'),
    description: $('head meta[name="description"]').attr('content'),
    robots: $('head meta[name=robots]').attr('content'),
    metaTitle: $('head title').text(),
    canonical,
    markdownUrl: markdown ? new URL(markdown, site).pathname : path + 'index.md',
    alternates: $('head link[hreflang]')
      .map((_, a) => ({
        lang: $(a).attr('hreflang'),
        url: $(a).attr('href'),
      }))
      .get(),
    schema: JSON.parse($('head script[type="application/ld+json"]').text()),
  };
}

function navigation($, base, paths, zh, pluginNames) {
  const links = [];
  // Both guides have content but no entry in their upstream sidebar.
  const extras = {
    'plugins/hmac-auth/': [
      'examples/plugins-hmac-auth-generate-signature/',
      zh ? '生成 HMAC 签名示例' : 'HMAC signature examples',
    ],
    'install/': ['configure/', zh ? '控制器配置' : 'Configuration'],
  };
  function page(url, name) {
    links.push({ title: name, url });
    return { type: 'page', name, url: url.slice(0, -1) };
  }
  function children(ul) {
    return ul
      .children('li')
      .toArray()
      .flatMap((li) => {
        const folder = $(li).children('details');
        if (folder.length) {
          const entries = children(folder.children('ul'));
          const title = label(folder.children('summary'));
          const name = zh ? (chinese.folders[title] ?? title) : title;
          return entries.length ? [{ type: 'folder', name, children: entries }] : [];
        }
        const anchor = $(li).children('a');
        const url = anchor.attr('href')?.replace(/\/index\.html$/, '/');
        if (!paths.has(url)) return [];
        const entries = [page(url, pluginNames.get(url) ?? label(anchor))];
        const extra = extras[url.slice(base.length)];
        if (
          extra &&
          paths.has(base + extra[0]) &&
          !$(`.docs-sidebar-tree a[href="${base + extra[0]}"]`).length
        ) {
          entries.push(page(base + extra[0], extra[1]));
        }
        return entries;
      });
  }
  const tree = {
    name: zh && base.endsWith('/general/') ? '社区' : projects[base.split('/').at(-2)],
    children: children($('.docs-sidebar-tree > ul')),
  };
  if (!links.length) throw new Error(`No navigation found for ${base}`);
  return { tree, links };
}

// Older upstream guides still link to renamed pages and translated sections.
// Keep historical fragments reachable alongside the current heading IDs.
const ingressReference = '/docs/ingress-controller/reference/apisix-ingress-controller/';
const movedPages = {
  '/docs/apisix/getting-started': '/docs/apisix/getting-started/README/',
  '/docs/ingress-controller/getting-started/':
    '/docs/ingress-controller/getting-started/get-apisix-ingress-controller/',
  '/docs/ingress-controller/reference/example/': ingressReference + 'examples/',
  '/docs/ingress-controller/reference/api-reference/': ingressReference + 'api-reference/',
  '/docs/ingress-controller/reference/configuration-file/':
    ingressReference + 'configuration-file/',
  '/docs/dashboard/USER_GUIDE': '/docs/apisix/dashboard/',
  '/hub/openid-connect': '/docs/apisix/plugins/openid-connect/',
  '/zh/docs/apisix/CHANGELOG/': 'https://github.com/apache/apisix/blob/master/CHANGELOG.md',
};
export const resourceLinks = {
  '/docs/docker/build/#build-an-image-from-customizedpatched-source-code':
    '/docs/docker/build/#build-an-image-from-locally-customizedpatched-source-code',
  '/docs/ingress-controller/tutorials/check-crd-status':
    ingressReference + 'configuration-troubleshoot/#inspect-synchronized-gateway-configurations',
};
const movedSections = {
  ...resourceLinks,
  ['/docs/general/join/#' + encodeURIComponent('加入-slack-频道')]:
    '/zh/docs/general/join/#join-the-slack-channel',
  ['/docs/general/join/#' + encodeURIComponent('订阅邮件列表')]:
    '/zh/docs/general/join/#subscribe-to-the-mailing-list',
  '/zh/docs/apisix/admin-api/#global-rule': '/zh/docs/apisix/admin-api/#global-rules',
  '/docs/apisix/deployment-modes/#api-driven-experimental':
    '/docs/apisix/deployment-modes/#api-driven',
};

function restoreLinks($, content, path, localize) {
  for (const [old, current] of Object.entries(sectionAliases(path))) {
    if (!content.find(`[id="${old}"]`).length) {
      content.find(`[id="${current}"]`).first().before($('<span></span>').attr('id', old));
    }
  }
  if (
    path.endsWith('/reference/apisix-ingress-controller/configuration-file/') &&
    !content.find('#listener-port-matching').length
  ) {
    content
      .find('pre .line')
      .filter((_, line) => $(line).text().startsWith('listener_port_match_mode:'))
      .first()
      .attr('id', 'listener-port-matching');
  }
  content.find('a[href]').each((_, link) => {
    const raw = $(link).attr('href');
    const local = raw.startsWith(site + '/docs/') ? raw.slice(site.length) : raw;
    const [page] = local.split('#');
    const href =
      movedSections[local] ??
      (movedPages[page] ? movedPages[page] + local.slice(page.length) : local);
    const target = path.startsWith('/zh/') ? localize(href) : href;
    if (raw !== target) $(link).attr('href', target);
  });
}

function article($, doc, localize) {
  const content = $('article.docs-content');
  if (!content.length) throw new Error(`Missing documentation on ${doc.path}`);
  const zh = doc.lang === 'zh';
  content.find('h1').remove();
  restoreLinks($, content, doc.path, localize);
  content.find('pre').each((_, el) => {
    const block = $(el);
    const title = block.prev('.code-title');
    const tools = $('<div class="rd-tools"></div>');
    tools.append(
      title.length
        ? title
        : $('<span></span>').text(block.attr('data-language') || (zh ? '示例' : 'Example')),
    );
    const remoteScript = /\b(?:curl|wget)\b[^\n]*\|\s*(?:ba)?sh\b/.test(block.text());
    if (!remoteScript)
      tools.append(
        $('<button type="button" hidden aria-live="polite"></button>').text(zh ? '复制' : 'Copy'),
      );
    block
      .wrap('<div class="rd-snippet"></div>')
      .parent()
      .toggleClass('rd-caution', remoteScript)
      .prepend(tools);
  });
  content.find('.table-scroll').each((_, el) => {
    $(el).attr({
      tabindex: '0',
      role: 'region',
      'aria-label': $(el).parent().attr('data-table-label') || doc.title,
    });
  });
  content.find('.docs-table--attributes').each((_, table) => {
    const headings = $(table).find('thead th');
    $(table)
      .find('tbody td')
      .each((_, cell) => {
        $(cell).attr('data-label', label(headings.eq($(cell).index())));
      });
  });
  doc.toc = content
    .find('h2[id], h3[id], h4[id], h5[id], h6[id]')
    .map((_, el) => {
      const title = label($(el));
      const url = '#' + $(el).attr('id');
      const depth = Number(el.tagName[1]);
      const note = zh ? '复制本节链接' : 'Copy section link';
      $(el).append(
        $('<a class="heading-link"></a>').attr({ href: url, title: note, 'aria-label': note }),
      );
      return { title, url, depth };
    })
    .get();
  if (zh) {
    content.find('.docs-meta a').each((_, el) => {
      const text = label($(el));
      if (text === 'Edit this page on GitHub') $(el).text('在 GitHub 上编辑本页');
      if (text === 'Report an issue') $(el).text('反馈问题');
    });
  }
  doc.html = content.html();
}

function plugins($, doc, out) {
  const zh = doc.lang === 'zh';
  doc.title = zh ? 'API 网关插件' : 'API Gateway plugins';
  const markdown = [`# ${doc.title}`, `Source: ${site}${doc.path}`, doc.description];
  const collection = doc.schema.find((item) => item['@type'] === 'CollectionPage');
  if (zh) collection.name = 'Apache APISIX 插件中心';
  const items = collection.mainEntity.itemListElement;
  let index = 0;
  doc.groups = $('.plugin-group')
    .map((_, group) => {
      const title = label($(group).find('h2'));
      markdown.push(`## ${title}`);
      const cards = $(group)
        .find('a[data-plugin]')
        .map((_, el) => {
          const card = $(el);
          const name = card.attr('data-plugin');
          const url = card.attr('href');
          const icon =
            card.find('img').attr('src') ??
            '/assets/plugin-icons.svg' + card.find('use').attr('href');
          const description = (zh && chinese.plugins[name]) || label(card.find('p'));
          const item = items[index++];
          if (item?.name !== name || item.url !== site + url)
            throw new Error(`Plugin schema mismatch for ${name}`);
          item.description = description;
          markdown.push(`### [${name}](${item.url})`, description);
          return { name, description, url, icon };
        })
        .get();
      return {
        id: $(group).attr('id'),
        anchor: title.toLowerCase().replaceAll(' ', '-'),
        title,
        plugins: cards,
      };
    })
    .get();
  if (!index || index !== items.length) throw new Error(`Incomplete plugin catalog on ${doc.path}`);
  write(join(out, doc.path, 'index.md'), markdown.join('\n\n') + '\n');
}

// Extract the existing icon sprite without executing the site's script.
function pluginIcons(source, out) {
  const script = readFileSync(join(source, 'js/plugin-icon.js'), 'utf8');
  const sprite = script.match(/<svg>.*<\/svg>/)?.[0];
  if (!sprite) throw new Error('Missing plugin icon sprite');
  const $ = load(sprite, {}, false);
  $('svg').attr({
    xmlns: 'http://www.w3.org/2000/svg',
    'xmlns:xlink': 'http://www.w3.org/1999/xlink',
  });
  write(join(out, 'assets/plugin-icons.svg'), $.xml());
}

export function buildContent(source = join(root, '../dist'), out = join(root, 'generated')) {
  const pages = [];
  const local = (path) => existsSync(join(source, path, 'index.html'));
  function read(path) {
    return load(readFileSync(join(source, path, 'index.html'), 'utf8'));
  }
  const targets = new Map();
  function localize(href) {
    if (!/^\/docs\/(apisix|ingress-controller|general|docker|helm-chart)\//.test(href)) return href;
    const { pathname, search, hash } = new URL(href, site);
    const path = '/zh' + pathname.replace(/\/?$/, '/');
    if (!local(path)) return href;
    if (!hash) return path + search;
    if (!targets.has(path)) {
      const $ = read(path);
      targets.set(
        path,
        new Set(
          $('[id]')
            .map((_, el) => el.attribs.id)
            .get(),
        ),
      );
    }
    // restoreLinks adds this anchor to the translated configuration file.
    if (
      path.endsWith('/apisix-ingress-controller/configuration-file/') &&
      hash === '#listener-port-matching'
    )
      return path + hash;
    let key;
    try {
      key = decodeURIComponent(hash.slice(1));
    } catch {
      return href;
    }
    const id = translatedId(targets.get(path), key, path);
    return id ? path + search + '#' + encodeURIComponent(id) : href;
  }
  function save(doc) {
    write(join(out, doc.path, 'index.json'), doc);
    pages.push({ path: doc.path, lang: doc.lang });
  }
  pluginIcons(source, out);
  for (const prefix of ['', '/zh']) {
    const home = prefix + '/docs/';
    const hub = prefix + '/plugins/';
    const catalog = read(hub);
    write(join(out, prefix, 'legal.json'), {
      text: label(catalog('.footer-legal')),
      links: catalog('footer.site-footer ul')
        .first()
        .find('a')
        .map((_, a) => ({
          title: label(catalog(a)),
          url: catalog(a).attr('href'),
        }))
        .get(),
    });
    const doc = metadata(catalog, hub);
    plugins(catalog, doc, out);
    const pluginNames = new Map(
      doc.groups.flatMap((group) => group.plugins.map((p) => [p.url, p.name])),
    );
    write(join(out, hub, 'index.json'), doc);
    const landing = metadata(read(home), home);
    save({
      ...landing,
      html: '',
      toc: [],
      tree: { name: landing.title, children: [] },
      versions: [],
    });
    for (const project of Object.keys(projects)) {
      const base = home + project + '/';
      // Release-only builds may omit the optional Docker and Helm checkouts.
      if (['docker', 'helm-chart'].includes(project) && !existsSync(join(source, base))) continue;
      const paths = new Set(
        readdirSync(join(source, base), { recursive: true })
          .filter(
            (file) => file.endsWith('/index.html') && !/^(?:next\/|(?:apisix-|v)?\d+\.)/.test(file),
          )
          .sort()
          .map((file) => base + file.slice(0, -'index.html'.length)),
      );
      // Keep Docusaurus tag indexes and the community event listing out of the reader.
      paths.delete(base + 'tags/');
      paths.delete(home + 'general/events/');
      let nav;
      for (const path of paths) {
        const $ = read(path);
        const page = metadata($, path);
        if (pluginNames.has(path)) {
          page.originalTitle = page.title;
          page.title = pluginNames.get(path);
        }
        nav ??= navigation($, base, paths, page.lang === 'zh', pluginNames);
        page.tree = nav.tree;
        const i = nav.links.findIndex((link) => link.url === path);
        if (i >= 0) {
          page.prev = nav.links[i - 1];
          page.next = nav.links[i + 1];
        }
        page.versions = $('.version-picker a[href]')
          .map((i, a) => {
            const url = $(a).attr('href');
            // Prefer the same article in assembled archives. Release-only previews
            // explicitly label the official site when no local archive is present.
            const version = url.slice(base.length).split('/')[0];
            if (i === 0) return { title: label($(a)), url: docHref(path) };
            const article = docHref(base + version + '/' + path.slice(base.length));
            const landing = local(url) ? url : new URL(url, site).href;
            return { title: label($(a)), url: local(article) ? article : landing };
          })
          .get();
        const version = label($('.docs-sidebar > p'));
        if (version) page.versionLabel = version;
        if ($('#api-reference-container').length) page.openApiUrl = site + path;
        article($, page, localize);
        save(page);
      }
    }
  }
  write(join(out, 'pages.json'), pages);
  console.log(`Prepared ${pages.length} documentation pages and two plugin catalogs`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) buildContent();
