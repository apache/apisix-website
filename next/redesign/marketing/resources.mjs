import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import team from '../../../config/team.js';
import { icon } from './components.mjs';

// Both the Astro-only build and the assembled site use the same member source.
// Preserve the assembled site's contributor links and invitation below the roster.
function members($, { t, prefix, astro }) {
  if ($('.main-wrapper #PMC').length) {
    const end = $('.main-wrapper h2').last();
    const contributors = end.add(end.nextAll()).remove();
    contributors.find('svg').remove();
    contributors
      .find('a[href="/docs/general/contributor-guide"]')
      .attr('href', prefix + '/docs/general/contributor-guide/');
    const base = astro(prefix + '/docs/general/events/');
    $(
      'link[rel=stylesheet],link[rel=preload],style,script:not([type="application/ld+json"])',
    ).remove();
    $('head').append(base('link[rel=stylesheet],script[data-analytics]'));
    $('body').empty().append(base('body').children());
    $('main .post-list').replaceWith(
      $('<section class="contributors"></section>').append(contributors),
    );
    $('main h1').text(t('Team', '团队介绍'));
    $('main .page-title p').text($('meta[name=description]').attr('content'));
  }
  const roster = $('<div class="roster"></div>');
  for (const { groupName, members } of team) {
    roster.append($('<h2></h2>').attr('id', groupName).text(groupName));
    const grid = $('<div class="people"></div>').appendTo(roster);
    for (const { githubUsername, avatarUrl, name, username } of members) {
      const link = $('<a></a>')
        .attr('href', 'https://github.com/' + githubUsername)
        .appendTo(grid);
      link.append(
        $('<img width="48" height="48" alt="" loading="lazy">').attr('src', avatarUrl),
        $('<span></span>')
          .text(name || username)
          .append($('<small></small>').text('@' + username)),
      );
    }
  }
  $('.page-title').after(roster);
}

function downloads($, { t, prefix }) {
  const release = $('[data-project="apache/apisix"]');
  const source = release.find('.download-options a[href$=".tgz"]');
  if (source.length !== 1) throw new Error('Expected one official APISIX source archive');
  const actions = $('<div class="release-actions"></div>');
  actions.append(
    source.clone().prepend(icon('download', 18)),
    $('<a></a>')
      .attr('href', prefix + '/docs/apisix/installation-guide/')
      .text(t('Installation guide', '安装指南')),
    $('<a href="#verify"></a>').text(t('Verify a release', '验证发行版')),
    $('<a href="#history"></a>').text(t('Archives', '历史版本')),
  );
  $('.page-title').append(actions);
  $('.release-guide h2').last().attr('id', 'verify');
  // Use the filename from the official source link, which can differ from the project version.
  const filename = new URL(source.attr('href')).pathname.split('/').pop();
  if (!/^apache-apisix-[\w.-]+\.tgz$/.test(filename)) throw new Error('Unexpected source filename');
  $('.verify-commands code')
    .last()
    .each((_, el) => $(el).text($(el).text().replaceAll('apache-apisix-********', filename)));
  $('.verify-commands code')
    .first()
    .each((_, el) => $(el).text($(el).text().replace('gpg -i KEYS', 'gpg --import KEYS')));
  $('.project-mark').each((_, el) => {
    const repo = $(el).closest('[data-project]').attr('data-project');
    $(el).html(
      icon(
        repo === 'apache/apisix'
          ? 'routes'
          : repo === 'apache/apisix-ingress-controller'
            ? 'layers'
            : 'plugin',
        24,
      ),
    );
  });
  $('.page-title .kicker').text(t('Apache APISIX releases', 'Apache APISIX 发行版'));
}

function discovery($, { t, prefix, section, comparison }) {
  const guides = '/learning-center/';
  const local = prefix + '/';
  const links = {
    'learning-center': [
      [guides + 'what-is-an-api-gateway/', t('What is an API gateway?', '什么是 API 网关？ · EN')],
      [guides + 'api-gateway-vs-service-mesh/', 'API Gateway vs Service Mesh' + t('', ' · EN')],
      [local + 'comparisons/', t('Compare gateways', '网关对比')],
    ],
    comparisons: [
      [comparison, 'APISIX vs Kong'],
      [
        guides + 'open-source-api-gateway-comparison/',
        t('Open source gateways', '开源网关对比 · EN'),
      ],
      [guides + 'apisix-vs-apigee/', 'APISIX vs Apigee' + t('', ' · EN')],
    ],
    blog: [
      [local + 'blog/tags/case-studies/', t('Case studies', '用户案例')],
      [local + 'blog/tags/plugins/', t('Plugins', '插件')],
      [local + 'blog/tags/community/', t('Community', '社区')],
    ],
    team: [
      ['#PMC', 'PMC'],
      ['#Committer', 'Committer'],
      [local + 'docs/general/join/', t('Join the community', '加入社区')],
    ],
    integrations: [
      [local + 'cookbooks/', t('Cookbooks', '实践指南')],
      [local + 'plugins/', t('Plugin Hub', '插件中心')],
    ],
  }[section];
  if (!links) return;
  const actions = $('<div class="quick-links"></div>');
  for (const [href, title] of links)
    actions.append($('<a></a>').attr('href', href).text(title).append(icon('arrow', 16)));
  $('.page-title').append(actions);
}

export function buildResources({
  dist,
  out,
  prefix,
  t,
  astro,
  comparison,
  frame,
  products,
  markdown,
}) {
  const rows = [];
  for (const section of [
    'downloads',
    'comparisons',
    'learning-center',
    'blog',
    'articles',
    'cookbooks',
    'events/archive',
    'integrations',
    'team',
    'docs/general/events',
  ]) {
    const base = prefix + '/' + section + '/';
    if (!existsSync(join(dist, base))) throw new Error('Missing collection ' + base);
    const files = ['team', 'docs/general/events'].includes(section)
      ? ['index.html']
      : readdirSync(join(dist, base), { recursive: true });
    for (const file of files) {
      if (!file.endsWith('index.html')) continue;
      const path = base + file.slice(0, -'index.html'.length);
      if (path === comparison) continue;
      const $ = astro(path);
      if (section === 'team') members($, { t, prefix, astro });
      if (!$('header.site-header').length) throw new Error('Missing Astro navigation on ' + path);
      let target =
        section === 'team'
          ? (prefix ? '' : '/zh') + '/team/'
          : $('.main-nav a[title]').last().attr('href');
      if (!target?.startsWith('/')) throw new Error('Missing language destination on ' + path);
      // The Chinese learning center has only an index. Blog tags and page
      // counts also differ by language. A collection is a useful switch
      // destination, but it isn't an alternate translation of this page.
      if (!existsSync(join(dist, decodeURI(target), 'index.html'))) {
        if (!['blog', 'learning-center'].includes(section))
          throw new Error('Missing translation ' + target);
        $('link[hreflang]').remove();
        target = (prefix ? '' : '/zh') + '/' + section + '/';
        if (path.startsWith(base + 'tags/') && section === 'blog') target += 'tags/';
      }
      if (path === base) {
        if (section === 'downloads') {
          downloads($, { t, prefix });
          const url = $('link[rel=canonical]').attr('href') + 'index.md';
          $('head').append($('<link rel="alternate" type="text/markdown">').attr('href', url));
          writeFileSync(
            join(out, path, 'index.md'),
            markdown($, path, $('title').text(), $('meta[name=description]').attr('content')),
          );
        }
        if (section === 'comparisons') {
          const [title, href, , description] = products.find(([, url]) => url === comparison);
          const card = $('.post-card[href="/learning-center/apisix-vs-kong/"]').attr('href', href);
          card.find('h3').text(title);
          card.find('.desc').text(description);
          if (prefix)
            $('.post-card[href^="/learning-center/"]').each((_, el) => {
              const a = $(el).attr('lang', 'en');
              rows.push([
                a.find('h3').text(),
                a.attr('href'),
                '对比 · EN',
                a.find('.desc').text().trim().slice(0, 170),
              ]);
            });
        }
        discovery($, { t, prefix, section, comparison });
      }
      if ($('.article-header').length) {
        const md = $('link[type="text/markdown"]').attr('href');
        if (md)
          $('.article-header').prepend(
            $('<a class="article-md"></a>')
              .attr('href', new URL(md).pathname)
              .text('Markdown')
              .append(icon('download', 15)),
          );
      }
      const summary = $('meta[name=description]').attr('content')?.slice(0, 170);
      if (path === prefix + '/blog/tags/case-studies/') {
        rows.push([
          t('Case studies', '用户案例'),
          path,
          t('Blog', '博客'),
          summary,
          t('用户案例', 'Case studies'),
        ]);
      } else if (path === base || $('main article').length) {
        rows.push([
          $('main h1').first().text().trim(),
          path,
          section === 'blog'
            ? t('Blog', '博客')
            : section === 'learning-center'
              ? t('Learning Center', '学习中心')
              : t('Resources', '资源'),
          summary,
          path === base && section === 'comparisons' ? 'Compare 产品对比' : '',
        ]);
      }
      frame($, { prefix, t, path, en: prefix ? target : path, zh: prefix ? path : target });
      writeFileSync(join(out, path, 'index.html'), $.html());
    }
  }
  return rows;
}
