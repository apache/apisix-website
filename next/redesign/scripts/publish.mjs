import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { load } from 'cheerio';

const site = 'https://apisix.apache.org';

// Next produces a fresh export on every build. Fill in untouched routes, static
// files and Markdown twins from the source build without modifying it.
cpSync('../dist', 'out', { recursive: true, force: false });
cpSync('generated/search', 'out/search', { recursive: true });
cpSync('generated/assets', 'out/assets', { recursive: true });

for (const prefix of ['', '/zh']) {
  const hub = prefix + '/plugins/index.md';
  cpSync('generated' + hub, 'out' + hub);
  const path = prefix + '/docs/';
  const $ = load(readFileSync('out' + path + 'index.html', 'utf8'));
  const lines = ['# ' + $('h1').first().text(), site + path, $('.hero-copy p').text()];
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
