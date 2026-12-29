import { readFileSync } from 'node:fs';
import { searchLabels } from './public/search.js';
const paths = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  corner: 'M5 19 19 5M6 5h13v13',
  chevron: 'm6 9 6 6 6-6',
  search: 'M21 21l-5-5M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15Z',
  globe:
    'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20Zm0 0C6.6 7 6.6 17 12 22 17.4 17 17.4 7 12 2ZM2 12h20',
  download: 'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  book: 'M12 6c-4-2-7-2-10-1v14c3-1 6-1 10 1 4-2 7-2 10-1V5c-3-1-6-1-10 1Zm0 0v14',
  cube: 'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
  routes: 'M5 20v-2c0-3 2-5 5-5h4c3 0 5-1 5-5V4M15 8l4-4 4 4M5 13V4M1 8l4-4 4 4',
  ai: 'M10 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9ZM19 1v6m-3-3h6M20 17v4m-2-2h4',
  plugin:
    'M4 4h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 1 0 5v5h-6a2.5 2.5 0 1 0-5 0H4v-6a2.5 2.5 0 1 0 0-5Z',
  people:
    'M3 20v-1a6 6 0 0 1 6-6h1a6 6 0 0 1 6 6v1M9.5 3a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 1 0 0-6.8ZM16 3c4 0 4 7 0 7m1 3q5 1 5 7',
  copy: 'M9 8h11v13H9zM5 16H3V3h11v2',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  term: 'm4 6 6 6-6 6m9 0h7',
  shield: 'M12 2c3 2 5 3 9 3v6q0 7-9 11-9-4-9-11V5q4 0 9-3ZM8 12l3 3 5-6',
  layers: 'M2 7l10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  github:
    'M12 .7A11.6 11.6 0 0 0 8.3 23.3c.6.1.8-.3.8-.6v-2.2c-3.3.7-3.9-1.4-3.9-1.4-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.3 1.8 1.3 1.1 1.9 2.9 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.4-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.6 11.6 0 0 0 12 .7Z',
  phone: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2 M10 5h4 M11 19h2',
  stream: 'M4 8h16l-4-4m4 12H4l4 4',
  apps: 'M3 4h18v16H3z M3 9h18 M6 6.5h.5m3 0h.5 M8 13l-2 2 2 2m5-4 2 2-2 2',
  agents:
    'M12 2v4 M6 6h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3 M8 11v3m8-3v3 M1 12v3m22-3v3',
  terminal:
    'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2 M6 9l3 3-3 3m6 0h5',
  api: 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  mcp: 'M3 12l8-8a3.4 3.4 0 0 1 4.8 4.8L8 16.6m-2-2L14 6.5a3.4 3.4 0 0 1 4.9 4.8l-7 7 3.6 3.6 M12 18l7.5-7.5a3 3 0 1 0-4.2-4.2',
  auth: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5Z M8 11l3 3 5-5',
  route: 'M3 18h3q6 0 6-6t6-6h3m-4-4 4 4-4 4 M3 6h3q2 0 3.5 2m5 8q1.5 2 3.5 2h3m-4-4 4 4-4 4',
  quota: 'M3.5 18a10 10 0 1 1 17 0z M12 14l5-6 M5 12h1m12 0h1M12 5v1',
  guard: 'M4 4h16v13H9l-5 4z M8 9h8m-8 4h5',
  metrics: 'M2 12h5l3-9 4 18 3-9h5',
  plus: 'M12 5v14 M5 12h14',
  down: 'M5 9l7 7 7-7',
  key: 'M16 3a5 5 0 1 0 .01 0 M12 12l-9 9 M4 20l-2-2 M7 17l-2-2 M17 7h.1',
  box: 'M3 4h18v6H3z M3 14h18v6H3z M6 7h.5m3 0h.5M6 17h.5m3 0h.5',
  productLayers: 'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  model: 'M12 2Q12 12 2 12q10 0 10 10 0-10 10-10Q12 12 12 2Z',
  database:
    'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0 M3 6v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  lock: 'M12 2l9 4v6c0 6-9 10-9 10S3 18 3 12V6zM12 7a2 2 0 1 0 .01 0M12 11v4',
  check: 'M4 12l5 5L20 6',
  rules: 'M4 5h5M4 10h5M4 15h5M14 5h6M14 10h6M12 17l3 3 6-7',
  folder: 'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 11h20',
};

export function icon(name, size) {
  const solid = name === 'github';
  return /* HTML */ `<svg
    class="ico"
    aria-hidden="true"
    width="${size}"
    height="${size}"
    viewBox="0 0 24 24"
    fill="${solid ? 'currentColor' : 'none'}"
    stroke="${solid ? 'none' : 'currentColor'}"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="${paths[name]}"></path>
  </svg>`;
}

export function artwork(name) {
  return readFileSync(new URL(`media/${name}.svg`, import.meta.url), 'utf8');
}

export function capability(image, title, summary, description, href, label) {
  return /* HTML */ `<details class="cap" id="cap-${image}">
    <summary>
      <img alt="" height="134" loading="lazy" src="/marketing/labs/${image}.svg" width="320" />
      <span class="cap-title">${title}${icon('plus', 19)}</span>
      <span class="tease">${summary}</span>
    </summary>
    <div class="spec">
      <p>${description}</p>
      <a href="${href}">${label} ${icon('arrow', 16)}</a>
    </div>
  </details>`;
}

export function finish(title, primary, action, secondary, label) {
  return /* HTML */ `<section class="finish">
    ${artwork('waves')}
    <div class="wrap">
      <h2>${title}</h2>
      <div class="buttons">
        <a class="btn" href="${primary}">${action}${icon('arrow', 18)}</a>
        <a class="btn" href="${secondary}">${label}</a>
      </div>
    </div>
  </section>`;
}

function logo(prefix) {
  return /* HTML */ `<a class="logo" href="${prefix}/"
    ><img alt="" height="27" src="/assets/apisix.svg" width="31" />Apache <b>APISIX</b
    ><sup>®</sup></a
  >`;
}

export function navigation({ t, prefix, en, zh }) {
  return /* HTML */ `<a class="skip" href="#main">${t('Skip to content', '跳到主要内容')}</a>
    <header class="mast">
      <div class="wrap bar">
        ${logo(prefix)}
        <nav aria-label="${t('Main navigation', '主导航')}" id="nav">
          <details class="menu">
            <summary>${t('Gateway', '网关')}${icon('chevron', 13)}</summary>
            <div>
              <a href="${prefix}/api-gateway/"
                >${icon('routes', 17)}${t('API Gateway', 'API 网关')}</a
              ><a href="${prefix}/ai-gateway/">${icon('ai', 17)}${t('AI Gateway', 'AI 网关')}</a
              ><a href="${prefix}/ingress-controller/">${icon('layers', 17)}Ingress Controller</a
              ><a href="${prefix}/integrations/">${icon('cube', 17)}${t('Integrations', '集成')}</a>
            </div>
          </details>
          <a href="${prefix}/docs/">${t('Docs', '文档')}</a
          ><a href="${prefix}/plugins/">${t('Plugins', '插件')}</a
          ><a href="${prefix}/comparisons/">${t('Compare', '对比')}</a>
          <details class="menu">
            <summary>${t('Resources', '资源')}${icon('chevron', 13)}</summary>
            <div>
              <a href="${prefix}/learning-center/"
                >${icon('layers', 17)}${t('Learning Center', '学习中心')}</a
              ><a href="${prefix}/blog/">${icon('book', 17)}${t('Blog', '博客')}</a
              ><a href="${prefix}/cookbooks/">${icon('term', 17)}${t('Cookbooks', '实践指南')}</a
              ><a href="${prefix}/downloads/">${icon('download', 17)}${t('Downloads', '下载')}</a
              ><a href="${prefix}/team/">${icon('people', 17)}${t('Team', '团队')}</a
              ><a href="${prefix}/contribute/"
                >${icon('github', 17)}${t('Contribute', '参与贡献')}</a
              >
            </div>
          </details>
        </nav>
        <div class="tools">
          <button
            aria-label="${t('Search', '搜索')}"
            aria-haspopup="dialog"
            class="search"
            data-search
            disabled
          >
            ${icon('search', 17)}<span>${t('Search', '搜索')}</span><kbd>⌘ K</kbd>
          </button>
          <details class="menu lang">
            <summary>
              ${icon('globe', 19)}<span class="sr">${t('Language', '语言')}</span>${icon(
                'chevron',
                13,
              )}
            </summary>
            <div>
              <a href="${en}" lang="en">English</a><a href="${zh}" lang="zh-CN">简体中文</a>
            </div>
          </details>
          <a aria-label="GitHub" class="source-link" href="https://github.com/apache/apisix"
            >${icon('github', 21)}</a
          ><a class="download" href="${prefix}/downloads/"
            >${icon('download', 16)}${t('Downloads', '下载')}</a
          ><button
            aria-controls="nav"
            aria-expanded="false"
            aria-label="${t('Menu', '菜单')}"
            class="toggle"
          >
            ${icon('menu', 22)}${icon('close', 22)}
          </button>
        </div>
      </div>
    </header>
    <dialog class="lookup" aria-label="${t('Site search', '站内搜索')}">
      <div class="lookup-input">
        ${icon('search', 21)}
        <input
          aria-label="${t('Search pages', '搜索页面')}"
          role="combobox"
          aria-controls="site-search-list"
          aria-autocomplete="list"
          aria-expanded="false"
          maxlength="120"
          autocomplete="off"
          placeholder="${t('Search guides, plugins and comparisons', '搜索文档、插件与对比文章')}"
          type="search"
        /><button aria-label="${t('Close', '关闭')}">Esc</button>
      </div>
      <div class="lookup-scopes" role="group" aria-label="${t('Search scope', '搜索范围')}">
        ${Object.entries(searchLabels(!!prefix))
          .map(
            ([scope, label]) =>
              `<button data-scope="${scope}" aria-pressed="${scope === 'all'}">${label}</button>`,
          )
          .join('')}
        <span aria-live="polite"></span>
      </div>
      <div
        class="results"
        id="site-search-list"
        role="listbox"
        aria-label="${t('Search results', '搜索结果')}"
      ></div>
      <div role="status" class="lookup-empty" hidden></div>
      <div class="lookup-footer">
        <kbd>↑</kbd><kbd>↓</kbd>${t('Navigate', '选择')} <kbd>↵</kbd>${t('Open', '打开')}
        <kbd>Esc</kbd>${t('Close', '关闭')}
      </div>
    </dialog>`;
}

export function decorateFooter($, { t, prefix }) {
  const columns = $('.footer-cols');
  columns.prepend(
    /* HTML */ `<div>
      ${logo(prefix)}
      <p>
        ${t(
          'An open source project of the Apache Software Foundation.',
          'Apache 软件基金会的开源项目。',
        )}
      </p>
    </div>`,
  );
  columns.append(
    /* HTML */ `<div>
      <p class="footer-title">${t('Documentation', '文档')}</p>
      <ul>
        <li><a href="${prefix}/docs/apisix/getting-started/README/">Apache APISIX®</a></li>
        <li><a href="${prefix}/docs/ingress-controller/overview/">Ingress Controller</a></li>
      </ul>
    </div>`,
  );
}
