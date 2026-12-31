import { resourceLinks } from './content.mjs';
import { buildMarketing } from '../marketing/build.mjs';
import { existsSync, cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { load } from 'cheerio';

const site = 'https://apisix.apache.org';

// Apache serves the site's own /404.html. Remove Next's generated error pages
// from the fresh export before copying the original files and archived routes.
if (existsSync('../dist/404.html')) {
  for (const file of ['404.html', '404', '_not-found']) {
    rmSync('out/' + file, { recursive: true, force: true });
  }
}
cpSync('../dist', 'out', { recursive: true, force: false });
// The release guide and Chinese weekly report reference Docusaurus assets
// that are absent when the preview is built from Astro alone.
for (const image of ['release_flow.png', 'event_img/issue_photo.png']) {
  cpSync('../../website/static/img/' + image, 'out/img/' + image, { force: false });
}
cpSync('generated/search', 'out/search', { recursive: true });
cpSync('generated/assets', 'out/assets', { recursive: true });

for (const prefix of ['', '/zh']) {
  // Keep the generated Markdown destinations in sync with the HTML adapters.
  for (const article of ['apisix/building-apisix', 'helm-chart/FAQ']) {
    const file = 'out' + prefix + '/docs/' + article + '/index.md';
    if (!existsSync(file)) continue;
    let text = readFileSync(file, 'utf8');
    for (const [old, current] of Object.entries(resourceLinks)) {
      text = text.replaceAll('](' + site + old + ')', '](' + site + current + ')');
    }
    writeFileSync(file, text);
  }
  const hub = prefix + '/plugins/index.md';
  cpSync('generated' + hub, 'out' + hub);
  const path = prefix + '/docs/';
  const $ = load(readFileSync('out' + path + 'index.html', 'utf8'));
  const lines = [
    '# ' + $('h1').first().text(),
    site + path,
    $('meta[name=description]').attr('content'),
  ];
  $('.projects a').each((_, link) => {
    const a = $(link);
    lines.push(
      '## [' + a.find('h2').text() + '](' + site + a.attr('href') + ')',
      a.find('p').text(),
    );
  });
  $('[role="tabpanel"]').each((_, panel) => {
    lines.push('## ' + $(panel).attr('aria-label'));
    $(panel)
      .find('a')
      .each((_, link) => {
        const a = $(link);
        lines.push(
          '- [' + a.find('h3').text() + '](' + site + a.attr('href') + ') — ' + a.find('p').text(),
        );
      });
  });
  writeFileSync('out' + path + 'index.md', lines.join('\n\n') + '\n');
}

// Extend the existing discovery files only for the landing pages owned here.
// Upstream article canonicals (including translations) stay with Astro.
const landings = [...buildMarketing(), '/docs/', '/plugins/', '/zh/docs/', '/zh/plugins/'];
const full = 'out/llms-full.txt';
const curated = 'out/llms.txt';
const catalog = readFileSync('../dist/llms-full.txt', 'utf8').split('\n');
const additions = [];
for (const prefix of ['', '/zh']) {
  const sitemap = 'out' + prefix + '/sitemap.xml';
  let xml = readFileSync(sitemap, 'utf8');
  for (const path of landings.filter((url) => url.startsWith('/zh/') === Boolean(prefix))) {
    const url = site + path;
    if (!xml.includes('<loc>' + url + '</loc>')) {
      xml = xml.replace('</urlset>', '<url><loc>' + url + '</loc></url></urlset>');
    }
    // The homepages and the English comparison replace earlier Astro exports.
    const link = '](' + url + 'index.md)';
    const heading = readFileSync('out' + path + 'index.md', 'utf8')
      .split('\n')[0]
      .slice(2);
    const $ = load(readFileSync('out' + path + 'index.html', 'utf8'));
    const line = '- [' + heading + link + ' — ' + $('meta[name=description]').attr('content');
    const existing = catalog.findIndex((entry) => entry.includes(link));
    if (existing === -1) additions.push(line);
    else catalog[existing] = line;
  }
  writeFileSync(sitemap, xml);
}
writeFileSync(
  full,
  catalog
    .join('\n')
    .replace('## Documentation\n', '## Documentation\n\n' + additions.join('\n') + '\n'),
);
const overview = readFileSync('../dist/llms.txt', 'utf8')
  .replace('](' + site + '/plugins/)', '](' + site + '/plugins/index.md)')
  .replace(
    /Full deduplicated catalog of \d+ English and \d+ translated Chinese Markdown pages/,
    'Full catalog of English and Chinese Markdown pages',
  );
writeFileSync(
  curated,
  overview.replace(
    '## Core Documentation',
    '## Product guides\n\n' +
      additions
        .filter((line) => !line.includes(site + '/zh/') && !line.includes('/plugins/index.md'))
        .join('\n') +
      '\n\n## Core Documentation',
  ),
);
