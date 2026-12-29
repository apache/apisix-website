'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useSidebar } from 'fumadocs-ui/layouts/docs/slots/sidebar';
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover';
import { FrameworkProvider } from 'fumadocs-core/framework';
import { RootProvider } from 'fumadocs-ui/provider/base';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { docHref } from '../../src/lib/doc-href.mjs';
import { SearchDocs } from './search';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import {
  Globe,
  House,
  Layers,
  Sparkles,
  Network,
  ArrowLeftRight,
  Download,
  Newspaper,
  ChevronUp,
  Search,
  ChevronDown,
  ArrowUpRight,
  X,
  Copy,
  Check,
  FileText,
  LayoutGrid,
  Rows3,
  Link2,
  ArrowUp,
} from 'lucide-react';

import { articleLink, enableTabs, decodeFragment } from './article-tabs';
import type { Entry, Group } from './content';

const cn = {
  'Search(search trigger)': '搜索文档',
  'Search(search dialog)': '搜索',
  'Open Search(search trigger)(aria-label)': '搜索文档',
  'Close Search(search dialog)(aria-label)': '关闭搜索',
  'On this page(table of contents)': '本页目录',
  'Previous Page(pagination)': '上一篇',
  'Next Page(pagination)': '下一篇',
  'Light(theme switcher)(aria-label)': '浅色',
  'Dark(theme switcher)(aria-label)': '深色',
  'System(theme switcher)(aria-label)': '跟随系统',
  'Toggle Theme(theme switcher)(aria-label)': '切换主题',
  'No results found(search dialog)': '没有匹配项',
  'Search failed(search dialog)': '无法完成搜索',
  'Open Sidebar(sidebar)(aria-label)': '展开导航',
  'Close Sidebar(sidebar)(aria-label)': '关闭导航',
  'Open Sidebar(aria-label)': '展开导航',
  'Close Sidebar(aria-label)': '关闭导航',
  'Collapse Sidebar(sidebar)(aria-label)': '折叠导航',
  'Show Sidebar(sidebar)': '展开导航',
  'Hide Sidebar(sidebar)': '隐藏导航',
  'Skip to Content(skip link)': '跳到正文',
};

function watchHash(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}
function useHash() {
  return useSyncExternalStore(
    watchHash,
    () => location.hash,
    () => '',
  );
}
const Catalog = createContext({
  category: '',
  query: '',
  ready: false,
  setQuery: (_value: string) => {},
});
function CatalogState({
  categories,
  children,
}: {
  categories: Record<string, string>;
  children: React.ReactNode;
}) {
  const key = normalize(decodeFragment(useHash()));
  const category = Object.hasOwn(categories, key) ? categories[key] : '';
  const [query, remember] = useState<string>();
  useEffect(() => {
    const restore = () => remember(new URLSearchParams(location.search).get('filter') || '');
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  function setQuery(value: string) {
    const url = new URL(location.href);
    if (value) url.searchParams.set('filter', value);
    else url.searchParams.delete('filter');
    history.replaceState(history.state, '', url);
    remember(value);
  }
  return (
    <Catalog.Provider
      value={{ category, query: query ?? '', ready: query !== undefined, setQuery }}
    >
      {children}
    </Catalog.Provider>
  );
}
function filteredLink(href: string, query: string) {
  if (!query) return href;
  const [path, hash] = href.split('#');
  return path + '?' + new URLSearchParams({ filter: query }) + (hash ? '#' + hash : '');
}

export function SiteMenu({ zh }: { zh: boolean }) {
  const label = zh ? '官网导航' : 'Website';
  const links = [
    ['/', zh ? '项目首页' : 'Home', House],
    ['/api-gateway/', zh ? 'API 网关' : 'API Gateway', Layers],
    ['/ai-gateway/', zh ? 'AI 网关' : 'AI Gateway', Sparkles],
    ['/ingress-controller/', 'Ingress Controller', Network],
    ['/comparisons/', zh ? '产品对比' : 'Comparisons', ArrowLeftRight],
    ['/downloads/', zh ? '下载' : 'Downloads', Download],
    ['/blog/', zh ? '博客' : 'Blog', Newspaper],
  ] as const;
  return (
    <Popover>
      <PopoverTrigger className="site-trigger">
        <House size={15} /> {label} <ChevronUp size={14} />
      </PopoverTrigger>
      <PopoverContent align="start" className="site-menu" aria-label={label}>
        <nav aria-label={label}>
          {links.map(([path, name, Icon]) => (
            <a key={path} href={(zh ? '/zh' : '') + path}>
              <Icon size={16} /> {name}
            </a>
          ))}
        </nav>
      </PopoverContent>
    </Popover>
  );
}

export function LanguageLink({
  href,
  zh,
  sections,
}: {
  href: string;
  zh: boolean;
  sections: Record<string, string>;
}) {
  const { category, query } = useContext(Catalog);
  const hash = decodeFragment(useHash());
  const id = category || (Object.hasOwn(sections, hash) && sections[hash]);
  return (
    <a
      className="language-link"
      href={filteredLink(href + (id ? '#' + encodeURIComponent(id) : ''), query)}
      lang={zh ? 'en' : 'zh-CN'}
      onClick={(event) => {
        if (category) return;
        // A linked heading near the footer may never reach the top of the viewport.
        const target = hash && document.getElementById(hash);
        if (window.scrollY > 0 && target && target.offsetHeight) {
          const top = target.getBoundingClientRect().top;
          const remaining =
            document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
          if (top >= remaining && top < window.innerHeight) return;
        }
        const current =
          window.scrollY > 0 &&
          Array.from(document.querySelectorAll<HTMLElement>('.reader :is(h2,h3,h4)[id]')).findLast(
            (h) => h.offsetHeight && h.getBoundingClientRect().top < 130,
          );
        event.currentTarget.hash =
          current && Object.hasOwn(sections, current.id) ? sections[current.id] : '';
      }}
    >
      <Globe size={15} />
      {zh ? 'English' : '简体中文'}
    </a>
  );
}
function CategoryLink({ href, onClick, ...props }: React.ComponentProps<'a'>) {
  const { setOpen } = useSidebar();
  const { category, query } = useContext(Catalog);
  const active = href?.endsWith('#' + encodeURIComponent(category || 'plugin-catalog'));
  return (
    <a
      {...props}
      href={filteredLink(href!, query)}
      data-active={active}
      aria-current={active ? 'location' : undefined}
      onClick={(e) => {
        onClick?.(e);
        setOpen(false);
      }}
    />
  );
}

// Restore the canonical directory URL on links from the Fumadocs tree.
function DocsLink({
  href = '',
  prefetch: _prefetch,
  ...props
}: React.ComponentProps<'a'> & { prefetch?: boolean }) {
  if (href.includes('/plugins/#')) return <CategoryLink href={href} {...props} />;
  const directory = /^\/(zh\/)?docs\/[^?#]*[^/?#]$/.test(href);
  return <a href={docHref(directory ? href + '/' : href)} {...props} />;
}
// The static export renders the same Fumadocs tree at both forms of a URL.
function useDocumentPath() {
  return usePathname().replace(/\/index\.html$/, '/');
}
function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[-/_\s]+/g, ' ')
    .trim();
}
export function Providers({
  zh,
  children,
  categories,
}: {
  zh: boolean;
  children: React.ReactNode;
  categories: Record<string, string>;
}) {
  return (
    <FrameworkProvider
      Link={DocsLink}
      usePathname={useDocumentPath}
      useParams={useParams}
      useRouter={useRouter}
    >
      <RootProvider
        theme={{ defaultTheme: 'light', enableSystem: true }}
        i18n={{ locale: zh ? 'zh' : 'en', translations: zh ? cn : undefined }}
        search={{ SearchDialog: SearchDocs }}
      >
        {Object.keys(categories).length ? (
          <CatalogState categories={categories}>{children}</CatalogState>
        ) : (
          children
        )}
      </RootProvider>
    </FrameworkProvider>
  );
}
export function SearchButton({ zh }: { zh: boolean }) {
  const { setOpenSearch } = useSearchContext();
  return (
    <button className="big-search" onClick={() => setOpenSearch(true)}>
      <Search size={18} />
      {zh ? '搜索指南、插件和配置项' : 'Search guides, plugins and settings'}
      <kbd>⌘ K</kbd>
    </button>
  );
}
export function Versions({ items, zh }: { items: Entry[]; zh: boolean }) {
  return (
    <label className="versions">
      <span>{zh ? '版本' : 'Version'}</span>
      <span>{items[0].title.replace(/^APISIX /, '')}</span>
      <select
        aria-label={zh ? '文档版本' : 'Documentation version'}
        defaultValue="0"
        onChange={(e) => {
          const i = Number(e.target.value);
          // Reset before the browser snapshots the form for Back/Forward.
          e.currentTarget.selectedIndex = 0;
          if (i) location.assign(items[i].url);
        }}
      >
        {items.map((entry, i) => (
          <option value={i} key={i}>
            {entry.title.replace(/^APISIX /, '')}
            {entry.url.startsWith('https://') ? ' ↗ apisix.apache.org' : ''}
          </option>
        ))}
      </select>
      <ChevronDown size={13} />
    </label>
  );
}
export function ArticleTools({ markdown, zh }: { markdown: string; zh: boolean }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState<string>();
  const [linked, setLinked] = useState(false);
  const selectedPanel = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const article = document.querySelector('.reader')!;
    const disposeTabs = enableTabs(article, zh, (panel) => {
      selectedPanel.current = panel;
    });
    for (const el of article.querySelectorAll<HTMLButtonElement>('.rd-tools button'))
      el.hidden = false;
    async function copy(e: Event) {
      const target = (e.target as Element).closest<HTMLAnchorElement>('a.heading-link');
      if (
        target &&
        navigator.clipboard &&
        !(e as MouseEvent).metaKey &&
        !(e as MouseEvent).ctrlKey
      ) {
        try {
          await navigator.clipboard.writeText(target.href);
          target.dataset.copied = zh ? '已复制' : 'Copied';
          setTimeout(() => delete target.dataset.copied, 1500);
        } catch {
          /* the anchor remains available */
        }
        return;
      }
      const button = (e.target as Element).closest<HTMLButtonElement>('.rd-tools button');
      const block = button?.closest('.rd-snippet')?.querySelector('pre');
      if (!button || !block) return;
      try {
        await navigator.clipboard.writeText(block.textContent || '');
        button.textContent = zh ? '已复制' : 'Copied';
      } catch {
        window.getSelection()?.selectAllChildren(block);
        button.textContent = zh ? '已选中' : 'Selected';
      }
      setTimeout(() => {
        button.textContent = zh ? '复制' : 'Copy';
      }, 1500);
    }
    article.addEventListener('click', copy);
    return () => {
      disposeTabs();
      article.removeEventListener('click', copy);
    };
  }, [zh]);
  async function copyPage() {
    setManual(undefined);
    let text = '';
    try {
      const r = await fetch(markdown);
      if (!r.ok) throw new Error(String(r.status));
      text = await r.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1700);
    } catch {
      setManual(text);
    }
  }
  return (
    <>
      <div className="article-tools">
        <button aria-live="polite" onClick={copyPage}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? (zh ? '已复制' : 'Copied') : zh ? '复制本页' : 'Copy page'}
        </button>
        <a href={markdown}>
          <FileText size={14} />
          Markdown
        </a>
        <button
          aria-label={zh ? '复制链接' : 'Copy link'}
          title={zh ? '复制链接' : 'Copy link'}
          onClick={async () => {
            const href = articleLink(selectedPanel.current);
            try {
              await navigator.clipboard.writeText(href);
              setLinked(true);
              setTimeout(() => setLinked(false), 1500);
            } catch {
              window.prompt(zh ? '复制链接' : 'Copy link', href);
            }
          }}
        >
          {linked ? <Check size={15} /> : <Link2 size={15} />}
        </button>
      </div>
      {manual !== undefined && (
        <div className="manual-copy" role="status">
          <button onClick={() => setManual(undefined)} aria-label={zh ? '关闭' : 'Close'}>
            <X size={16} />
          </button>
          {manual ? (
            <label>
              {zh ? '已选中 Markdown，请手动复制。' : 'Markdown selected. Copy the text below.'}
              <textarea
                readOnly
                rows={6}
                value={manual}
                ref={(el) => {
                  el?.select();
                }}
              />
            </label>
          ) : zh ? (
            '无法读取 Markdown，请重试。'
          ) : (
            'Could not load Markdown. Please retry.'
          )}
        </div>
      )}
    </>
  );
}
export function PluginBrowser({
  groups,
  zh,
  aliases,
}: {
  groups: Group[];
  zh: boolean;
  aliases: Record<string, string>;
}) {
  const [compact, setCompact] = useState(false);
  const { query, setQuery, ready, category: selected } = useContext(Catalog);
  useEffect(() => {
    if (location.hash) window.scrollTo(0, 0);
  }, [selected]);
  const q = normalize(query);
  const visible = groups
    .filter((g) => !selected || selected === g.id)
    .map((g) => ({
      ...g,
      plugins: g.plugins.filter((p) =>
        normalize(
          p.name + ' ' + p.description + ' ' + g.title + ' ' + (aliases[p.name] || ''),
        ).includes(q),
      ),
    }));
  const count = visible.reduce((n, g) => n + g.plugins.length, 0);
  return (
    <div id="plugin-catalog" className={compact ? 'compact' : undefined}>
      <div className="hub-controls">
        <label>
          <Search size={17} />
          <input
            id="filter"
            readOnly={!ready}
            type="search"
            aria-label={zh ? '搜索插件' : 'Search plugins'}
            placeholder={zh ? '搜索插件名称或功能' : 'Search by plugin name or capability'}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
          />
          <span id="count" aria-live="polite">
            {count}
          </span>
        </label>
        <select
          id="categories"
          value={selected}
          aria-label={zh ? '插件分类' : 'Plugin categories'}
          onChange={(e) => {
            location.hash = e.target.value || 'plugin-catalog';
          }}
        >
          <option value="">{zh ? '全部分类' : 'All categories'}</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </select>
        <div className="views">
          <button
            onClick={() => setCompact(false)}
            aria-pressed={!compact}
            aria-label={zh ? '网格视图' : 'Grid view'}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setCompact(true)}
            aria-pressed={compact}
            aria-label={zh ? '列表视图' : 'List view'}
          >
            <Rows3 size={17} />
          </button>
        </div>
        {query && (
          <button
            id="clear"
            aria-label={zh ? '清除搜索' : 'Clear search'}
            onClick={() => setQuery('')}
          >
            <X size={16} />
            {zh ? '清除' : 'Clear'}
          </button>
        )}
      </div>
      {!count && (
        <p className="empty">
          {zh ? '没有找到匹配的插件。' : 'No matching plugins.'}{' '}
          <button
            onClick={() => {
              setQuery('');
              location.hash = 'plugin-catalog';
            }}
          >
            {zh ? '查看全部插件' : 'Show all plugins'}
          </button>
          <a href={(zh ? '/zh' : '') + '/docs/?q=' + encodeURIComponent(query)}>
            {zh ? '搜索全部文档' : 'Search all docs'} <ArrowUpRight size={15} />
          </a>
        </p>
      )}
      {visible.map((group) => (
        <section
          key={group.id}
          id={group.id}
          data-testid="plugin-group"
          className="plugin-group"
          hidden={!group.plugins.length}
        >
          <h2 id={group.anchor}>
            {group.title} <small>{group.plugins.length}</small>
          </h2>
          <div className="plugin-grid">
            {group.plugins.map((p) => (
              <a
                className="plugin-card"
                href={p.url}
                data-plugin={p.name}
                data-testid="plugin-card"
                key={p.name}
              >
                <div>
                  {p.icon.includes('#') ? (
                    <svg aria-hidden="true">
                      <use href={p.icon} />
                    </svg>
                  ) : (
                    <img src={p.icon} width={40} height={40} alt="" />
                  )}
                  <ArrowUpRight size={16} />
                </div>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function TaskBrowser({
  title,
  groups,
}: {
  title: string;
  groups: { name: string; body: React.ReactNode }[];
}) {
  const [current, setCurrent] = useState<number>();
  useEffect(() => setCurrent(0), []);
  return (
    <section className="task-browser" id="tasks">
      <div>
        <h2>{title}</h2>
        <div role="tablist" aria-label={title} hidden={current == null}>
          {groups.map(({ name }, i) => (
            <button
              type="button"
              role="tab"
              id={'topic-' + i}
              key={name}
              aria-controls={'task-' + i}
              aria-selected={i === current}
              tabIndex={i === current ? 0 : -1}
              onKeyDown={(e) => {
                const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
                if (!step) return;
                e.preventDefault();
                const index = (i + groups.length + step) % groups.length;
                document.getElementById('topic-' + index)?.focus();
                setCurrent(index);
              }}
              onClick={() => setCurrent(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {groups.map(({ name, body }, i) => (
        <div
          key={name}
          role="tabpanel"
          aria-label={name}
          id={'task-' + i}
          hidden={current != null && current !== i}
        >
          {current == null && <h3>{name}</h3>}
          {body}
        </div>
      ))}
    </section>
  );
}

export function Progress({ zh }: { zh: boolean }) {
  const [position, setPosition] = useState(0);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    function update() {
      const range = document.documentElement.scrollHeight - innerHeight;
      setShowTop(scrollY > Math.min(600, innerHeight * 0.65));
      setPosition(range > 0 ? Math.min(100, Math.round((scrollY / range) * 100)) : 0);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <>
      <div
        className="reading-progress"
        aria-hidden
        style={{ transform: 'scaleX(' + position / 100 + ')' }}
      />
      {showTop && (
        <button
          className="to-top"
          aria-label={zh ? '返回顶部' : 'Back to top'}
          onClick={() => window.scrollTo({ top: 0 })}
        >
          <ArrowUp size={16} />
          <span>{zh ? '返回顶部' : 'Back to top'}</span>
        </button>
      )}
    </>
  );
}
