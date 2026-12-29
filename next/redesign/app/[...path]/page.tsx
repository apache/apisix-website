import type { Metadata } from 'next';
import type { Root } from 'fumadocs-core/page-tree';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { DocsBody, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import {
  Blocks,
  ArrowUpRight,
  Globe,
  House,
  BookOpen,
  SquareTerminal,
  Sparkles,
  Route,
  Workflow,
  Layers,
  Shield,
  KeyRound,
  Network,
  Gauge,
  Waypoints,
  ArrowLeftRight,
  SquareStack,
  Boxes,
  ScrollText,
} from 'lucide-react';
import { Home, shortcuts } from '../home';
import { docHref } from '../../../src/lib/doc-href.mjs';
import aliases from '../../generated/plugin-aliases.json';
import {
  legal,
  readPage,
  sectionLinks,
  urls,
  start,
  ingress,
  pluginCount,
  type Params,
  type Entry,
} from '../content';
import {
  LanguageLink,
  SiteMenu,
  Progress,
  ArticleTools,
  PluginBrowser,
  Versions,
} from '../interactive';

export const dynamicParams = false;
export function generateStaticParams() {
  // Astro owns the interactive OpenAPI explorer and its bundled specification.
  return [...urls]
    .filter((path) => !readPage(path).openApiUrl)
    .map((path) => ({ path: path.slice(1, -1).split('/') }));
}
async function documentFor(params: Params['params']) {
  const { path } = await params;
  return readPage('/' + path.join('/') + '/');
}
function descriptions(path: string, original: string) {
  if (path === '/docs/')
    return 'Learn how to route and secure APIs, manage Kubernetes services with APISIX Ingress Controller and configure traffic, authentication and AI plugins.';
  if (path === '/zh/docs/')
    return '查阅 Apache APISIX 和 Ingress Controller 文档，配置路由、认证与限流，接入 Kubernetes 服务，在插件中心查找 AI 与 API 网关插件。';
  return original;
}
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = await documentFor(params);
  const description = descriptions(doc.path, doc.description);
  return {
    title: doc.metaTitle,
    robots: doc.robots,
    description,
    icons: { icon: '/assets/apisix.svg' },
    alternates: {
      languages: Object.fromEntries(doc.alternates.map((item) => [item.lang, item.url])),
      types: { 'text/markdown': doc.markdownUrl || doc.path + 'index.md' },
    },
    openGraph: {
      title: doc.metaTitle,
      description,
      url: 'https://apisix.apache.org' + docHref(doc.path),
      siteName: 'Apache APISIX',
      type: doc.html ? 'article' : 'website',
      images: ['https://apisix.apache.org/img/apache-apisix.png'],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@apacheapisix',
      title: doc.metaTitle,
      description,
    },
  };
}

function neighbors(input?: Entry) {
  return input ? { name: input.title, url: input.url } : undefined;
}
export default async function Content({ params }: Params) {
  const doc = await documentFor(params);
  const { path, groups, html } = doc;
  const zh = path.startsWith('/zh/');
  const lang = zh ? '/zh' : '';
  const hub = Boolean(groups);
  const count = groups ? pluginCount(groups) : 0;
  const isHome = !hub && !html;
  const isKube = path.includes('/ingress-controller/');
  const project = path.split('/docs/')[1]?.split('/')[0];
  const resource = {
    general: ['apisix-website', '/docs/general/join/'],
    docker: ['apisix-docker', '/docs/docker/build/'],
    'helm-chart': ['apisix-helm-chart', '/docs/helm-chart/apisix/'],
  }[project];
  const links = [
    { url: lang + start, name: 'APISIX', icon: Layers, active: project === 'apisix' },
    { url: lang + ingress, name: 'Ingress Controller', icon: Network, active: isKube },
    { url: lang + '/plugins/', name: zh ? '插件中心' : 'Plugin Hub', icon: Blocks, active: hub },
  ];
  const categoryIcons = [
    Gauge,
    ArrowLeftRight,
    KeyRound,
    Shield,
    Sparkles,
    Waypoints,
    SquareTerminal,
    Workflow,
    Boxes,
  ];
  const banner = (
    <>
      <a className="docs-root" aria-current={isHome ? 'page' : undefined} href={lang + '/docs/'}>
        <House size={16} />
        {zh ? '文档首页' : 'Overview'}
      </a>
      <nav className="doc-links" aria-label={zh ? '文档导航' : 'Documentation'}>
        {links.map(({ url, name, icon: Icon, active }) => (
          <a key={url} href={url} aria-current={active ? 'location' : undefined}>
            <Icon size={16} />
            {name}
          </a>
        ))}
      </nav>
      {doc.versions?.length > 0 && <Versions items={doc.versions} zh={zh} />}
    </>
  );
  const opposite = zh ? path.slice(3) : '/zh' + path;
  const tree: Root = hub
    ? {
        name: 'Plugin Hub',
        children: [
          { type: 'separator', name: zh ? '插件分类' : 'Categories' },
          { type: 'page', name: zh ? '全部插件' : 'All plugins', url: path + '#plugin-catalog' },
          ...groups!.map((g, i) => {
            const Icon = categoryIcons[i] || Blocks;
            return {
              type: 'page' as const,
              icon: <Icon size={16} />,
              name: (
                <>
                  {g.title}
                  <small className="category-count">{g.plugins.length}</small>
                </>
              ),
              url: path + '#' + encodeURIComponent(g.id),
            };
          }),
        ],
      }
    : isHome
      ? {
          name: 'APISIX',
          children: [
            { type: 'separator', name: zh ? '常用文档' : 'Quick links' },
            ...shortcuts(zh),
            { type: 'separator', name: zh ? '技术参考' : 'Reference' },
            {
              type: 'page',
              name: zh ? '部署模式' : 'Deployment modes',
              icon: <SquareStack />,
              url: lang + '/docs/apisix/deployment-modes/',
            },
            {
              type: 'page',
              name: zh ? '插件开发' : 'Plugin development',
              icon: <SquareTerminal />,
              url: lang + '/docs/apisix/plugin-develop/',
            },
            {
              type: 'page',
              name: zh ? '配置示例' : 'Configuration examples',
              icon: <ScrollText />,
              url: lang + '/docs/ingress-controller/reference/apisix-ingress-controller/examples/',
            },
          ],
        }
      : doc.tree;
  // Deep field definitions should not crowd resource headings out of the outline.
  const outline = doc.toc?.filter((item) => item.depth <= 3) || [];
  const toc = outline.length > 35 ? outline.filter((item) => item.depth <= 2) : outline;
  const showToc = toc.length > 0;
  const description = descriptions(doc.path, doc.description);
  const schema = isHome
    ? [
        ...doc.schema.filter((node) => node['@type'] !== 'CollectionPage'),
        {
          '@type': 'CollectionPage',
          '@context': 'https://schema.org',
          name: zh ? 'Apache APISIX 文档' : 'APISIX Documentation',
          description,
          url: doc.canonical,
          hasPart: links.map(({ name, url }) => ({
            '@type': 'WebPage',
            name,
            url: 'https://apisix.apache.org' + url,
          })),
        },
      ]
    : doc.schema;
  return (
    <DocsLayout
      tree={{ ...tree, $id: lang + '/' + tree.name }}
      tabs={false}
      containerProps={{
        className: isHome ? 'guide-home' : hub ? 'catalog-layout' : 'article-layout',
      }}
      links={[
        {
          type: 'icon',
          label: 'GitHub',
          text: 'GitHub',
          url:
            'https://github.com/apache/' +
            (resource?.[0] ?? (isKube ? 'apisix-ingress-controller' : 'apisix')),
          icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .7a11.6 11.6 0 0 0-3.7 22.6c.6.1.8-.3.8-.6v-2.2c-3.3.7-3.9-1.4-3.9-1.4-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.3 1.8 1.3 1.1 1.9 2.9 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.4-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.6 11.6 0 0 0 12 .7Z" />
            </svg>
          ),
        },
      ]}
      nav={{
        title: (
          <span className="brand">
            <img src="/assets/apisix.svg" width={25} height={21} alt="" />
            Apache <strong>APISIX</strong>
            <span>Docs</span>
          </span>
        ),
        url: lang + '/docs/',
      }}
      sidebar={{
        defaultOpenLevel: 0,
        banner,
        prefetch: false,
        footer: (
          <div className="side-links">
            <SiteMenu zh={zh} />
            <LanguageLink href={docHref(opposite)} zh={zh} sections={sectionLinks(doc, opposite)} />
          </div>
        ),
      }}
    >
      {!isHome && !hub && <Progress zh={zh} />}
      <DocsPage
        full={hub || isHome}
        toc={toc}
        breadcrumb={{ enabled: false }}
        tableOfContent={{ enabled: showToc, style: 'clerk' }}
        tableOfContentPopover={{ enabled: showToc }}
        footer={{
          className: 'page-nav' + (!doc.prev ? ' next-only' : ''),
          children: (
            <footer className="docs-legal">
              <nav aria-label="Apache Software Foundation">
                {legal(lang).links.map(({ title, url }) => (
                  <a key={url} href={url}>
                    {title}
                  </a>
                ))}
              </nav>
              <p>{legal(lang).text}</p>
            </footer>
          ),
          items: { previous: neighbors(doc.prev), next: neighbors(doc.next) },
        }}
      >
        <link rel="sitemap" type="application/xml" href={lang + '/sitemap.xml'} />
        <link rel="canonical" href={doc.canonical} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }}
        />
        {isHome ? (
          <Home zh={zh} />
        ) : hub ? (
          <>
            <div className="eyebrow">
              <span /> APISIX · {zh ? '插件中心' : 'Plugin Hub'}
            </div>
            <DocsTitle>{zh ? 'API 网关插件' : 'API Gateway plugins'}</DocsTitle>
            <p className="hub-intro">
              {zh
                ? '从 ' +
                  groups!.length +
                  ' 个分类中查找 ' +
                  count +
                  ' 个开源插件，查看参数、示例和使用方法。'
                : 'Explore ' +
                  count +
                  ' open source plugins across ' +
                  groups!.length +
                  ' categories. Open a plugin for configuration options and examples.'}
            </p>
            <PluginBrowser aliases={aliases} groups={groups!} zh={zh} />
          </>
        ) : (
          <>
            <div className="reading-bar">
              <a href={lang + '/docs/'}>
                <BookOpen size={15} />
                {zh ? '文档' : 'Docs'}
              </a>
              <span>/</span>
              <a href={lang + (resource?.[1] ?? (isKube ? ingress : start))}>
                {doc.tree.name} {doc.versionLabel}
              </a>
              {path.includes('/plugins/') && (
                <>
                  <span>/</span>
                  <a href={lang + '/plugins/'}>{zh ? '插件中心' : 'Plugin Hub'}</a>
                </>
              )}
            </div>
            <DocsTitle id={doc.h1Id || undefined}>{doc.title}</DocsTitle>
            <ArticleTools markdown={doc.markdownUrl || path + 'index.md'} zh={zh} />
            {zh && doc.canonical === 'https://apisix.apache.org' + docHref(opposite) && (
              <div className="translation-note">
                <Globe size={15} />
                本页正文沿用英文版。
                <a href={docHref(opposite)}>
                  查看英文原页 <ArrowUpRight size={14} />
                </a>
              </div>
            )}
            <DocsBody className="reader">
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </DocsBody>
          </>
        )}
      </DocsPage>
    </DocsLayout>
  );
}
