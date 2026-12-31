import { POSTS_PER_PAGE, localePrefix, type Locale } from './site';

export interface MdModule {
  frontmatter: { [key: string]: any };
  file: string;
  Content: any;
  getHeadings: () => { depth: number; slug: string; text: string }[];
  rawContent?: () => string;
}

/**
 * Fallback meta description when frontmatter has none: the first real prose
 * paragraph of the document (same behavior as the current Docusaurus site).
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Deterministic display date — no ICU dependency. */
export function humanDate(date: Date, locale: Locale): string {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const d = date.getUTCDate();
  return locale === 'zh' ? `${y}年${m + 1}月${d}日` : `${MONTHS[m]} ${d}, ${y}`;
}

/** Estimated reading time: ~200 latin words or ~400 CJK chars per minute. */
export function readingMinutes(mod: MdModule): number {
  const raw = mod.rawContent?.() ?? '';
  const text = raw.replace(/```[\s\S]*?```/g, ' ');
  const cjk = (text.match(/[一-鿿]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z0-9]+/g) ?? []).length;
  return Math.max(1, Math.round(latin / 200 + cjk / 400));
}

/** Same-first-tag posts first (newest first), topped up with other recent posts. */
export function relatedPosts(post: Post, pool: Post[], n = 3): Post[] {
  const rest = pool.filter((p) => p.url !== post.url);
  const tag = post.tags[0];
  const same = tag ? rest.filter((p) => p.tags.includes(tag)) : [];
  const sameSet = new Set(same);
  return [...same, ...rest.filter((p) => !sameSet.has(p))].slice(0, n);
}

export function excerpt(mod: MdModule): string {
  const raw = mod.rawContent?.() ?? '';
  const cleaned = raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^<head>[\s\S]*?<\/head>$/m, '');
  // Skip headings, admonitions, tables, html, quotes, images, code, list
  // items, and imports — but NOT prose that merely starts with a [link].
  return cleaned
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block && !/^(#|:{3}|\||<|>|!\[|`|\* |- |\d+\. |import )/.test(block))
    .map((block) => block
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim())
    .find((block) => block.length >= 40) ?? '';
}

function plainDescription(mod: MdModule): string {
  return (mod.frontmatter.description ?? excerpt(mod)).replace(/`([^`\n]+)`/g, '$1');
}

export interface Post {
  url: string;
  slug: string;
  title: string;
  description: string;
  date: Date;
  dateStr: string;
  /** locale-formatted display date ("Jul 10, 2026" / "2026年7月10日"); '' when undated */
  dateHuman: string;
  tags: string[];
  image?: string;
  author?: string;
  /** Stable source identity used to pair real EN/ZH blog translations. */
  translationKey?: string;
  mod: MdModule;
}

// NOTE: import.meta.glob patterns must be literals (Vite static analysis).
type MdMap = { [key: string]: MdModule };
const blogEnModules = import.meta.glob('/content/blog-en/**/*.md', { eager: true }) as MdMap;
const blogZhModules = import.meta.glob('/content/blog-zh/**/*.md', { eager: true }) as MdMap;
const learningModules = import.meta.glob('/content/learning-center/*.md', { eager: true }) as MdMap;
const articleModules = import.meta.glob('/content/articles/*.md', { eager: true }) as MdMap;
const docsGeneralModules = import.meta.glob('/content/docs-general/**/*.md', { eager: true }) as MdMap;
const docsApisixEn = import.meta.glob('/content/docs-apisix-en/**/*.md', { eager: true }) as MdMap;
const docsApisixZh = import.meta.glob('/content/docs-apisix-zh/**/*.md', { eager: true }) as MdMap;
const docsIngressEn = import.meta.glob('/content/docs-ingress-controller-en/**/*.md', { eager: true }) as MdMap;
const docsIngressZh = import.meta.glob('/content/docs-ingress-controller-zh/**/*.md', { eager: true }) as MdMap;
const docsHelmEn = import.meta.glob('/content/docs-helm-chart-en/**/*.md', { eager: true }) as MdMap;
const docsDockerEn = import.meta.glob('/content/docs-docker-en/**/*.md', { eager: true }) as MdMap;
const docsDockerZh = import.meta.glob('/content/docs-docker-zh/**/*.md', { eager: true }) as MdMap;
const docsJavaEn = import.meta.glob('/content/docs-java-plugin-runner-en/**/*.md', { eager: true }) as MdMap;
const docsGoEn = import.meta.glob('/content/docs-go-plugin-runner-en/**/*.md', { eager: true }) as MdMap;
const docsPythonEn = import.meta.glob('/content/docs-python-plugin-runner-en/**/*.md', { eager: true }) as MdMap;

const sidebarConfigs = import.meta.glob('/content/docs-*/config.json', { eager: true }) as { [key: string]: any };

/** Git ref each project's docs were synced from (written by sync-content.mjs). */
const docRefs = (Object.values(
  import.meta.glob('/content/doc-refs.json', { eager: true }) as { [key: string]: any },
)[0]?.default ?? {}) as { [key: string]: string };

/**
 * "Edit this page" URL for an upstream project doc. Uses the ref the content
 * was actually synced from — sub-projects are cloned at a release tag, and
 * default branches differ (master vs main) — and `pathId`, the source-relative
 * path, since a frontmatter slug can move the URL away from the filename.
 */
export function docEditUrl(project: string, repo: string, entry: DocEntry): string {
  const ref = docRefs[project] ?? 'master';
  return `https://github.com/apache/${repo}/edit/${ref}/docs/${entry.sourceLocale}/latest/${entry.pathId}.md`;
}

/** Sub-projects served under /docs/<key>/ via the generic route. */
export const SUBPROJECTS: { [key: string]: { en: MdMap; zh?: MdMap; repo: string } } = {
  'ingress-controller': { en: docsIngressEn, zh: docsIngressZh, repo: 'apisix-ingress-controller' },
  'helm-chart': { en: docsHelmEn, repo: 'apisix-helm-chart' },
  docker: { en: docsDockerEn, zh: docsDockerZh, repo: 'apisix-docker' },
  'java-plugin-runner': { en: docsJavaEn, repo: 'apisix-java-plugin-runner' },
  'go-plugin-runner': { en: docsGoEn, repo: 'apisix-go-plugin-runner' },
  'python-plugin-runner': { en: docsPythonEn, repo: 'apisix-python-plugin-runner' },
};

function baseName(file: string): string {
  return file.split('/').pop()!.replace(/\.md$/, '');
}

function toTags(fm: { [key: string]: any }): string[] {
  const tags = fm.tags ?? [];
  return Array.isArray(tags) ? tags.map(String) : [String(tags)];
}

/** Docusaurus blog URL rule: /blog/YYYY/MM/DD/<slug>/ from the file path date. */
function blogPost(path: string, mod: MdModule, locale: Locale): Post | null {
  const m = path.match(/blog-(?:en|zh)\/(\d{4})\/(\d{2})\/(\d{2})\/(.+)\.md$/);
  if (!m) return null;
  const [, y, mo, d, name] = m;
  const fmSlug: string | undefined = mod.frontmatter.slug;
  // Docusaurus blog URL rules, verified against the live sitemap:
  //  - frontmatter slug containing "/" replaces the whole path;
  //  - otherwise the filename is used AS-IS (case and spaces preserved —
  //    see /blog/2023/09/08/APISIX-integrates-with-Coraza/).
  // A leading "/" in the slug would double up in the URL (Docusaurus
  // normalizeUrl collapses it; see the 2021-06-03 firsthand-experience post).
  const slug = (fmSlug ?? name).replace(/^\/+/, '');
  const urlPath = slug.includes('/') ? slug : `${y}/${mo}/${d}/${slug}`;
  return {
    url: `${localePrefix(locale)}/blog/${urlPath}/`,
    slug: urlPath,
    title: mod.frontmatter.title ?? name,
    description: plainDescription(mod),
    date: new Date(`${y}-${mo}-${d}T00:00:00Z`),
    dateStr: `${y}-${mo}-${d}`,
    dateHuman: humanDate(new Date(`${y}-${mo}-${d}T00:00:00Z`), locale),
    tags: toTags(mod.frontmatter),
    image: mod.frontmatter.image,
    author: mod.frontmatter.author
      ?? (Array.isArray(mod.frontmatter.authors) ? mod.frontmatter.authors[0]?.name : undefined),
    translationKey: String(
      mod.frontmatter.translationKey
      ?? mod.frontmatter.translation_key
      ?? `${y}/${mo}/${d}/${name}`,
    ).toLowerCase(),
    mod,
  };
}

function flatPost(path: string, mod: MdModule, urlBase: string, locale: Locale): Post {
  const slug = mod.frontmatter.slug ?? baseName(path);
  const date = mod.frontmatter.date ? new Date(mod.frontmatter.date) : new Date(0);
  return {
    url: `${localePrefix(locale)}${urlBase}/${slug}/`,
    slug,
    title: mod.frontmatter.title ?? slug,
    description: plainDescription(mod),
    date,
    // Undated posts sort last (epoch) but must not DISPLAY "1970-01-01".
    dateStr: mod.frontmatter.date ? date.toISOString().slice(0, 10) : '',
    dateHuman: mod.frontmatter.date ? humanDate(date, locale) : '',
    tags: toTags(mod.frontmatter),
    image: mod.frontmatter.image,
    author: mod.frontmatter.author,
    mod,
  };
}

const byDateDesc = (a: Post, b: Post) => (
  b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title)
);

export function getBlogPosts(locale: Locale): Post[] {
  const modules = locale === 'zh' ? blogZhModules : blogEnModules;
  return Object.entries(modules)
    .map(([p, mod]) => blogPost(p, mod, locale))
    .filter((p): p is Post => !!p)
    .sort(byDateDesc);
}

/**
 * Learning-center articles. The content is English-only, so these always
 * resolve to English URLs — the Chinese listing links straight to them.
 *
 * We used to publish /zh/learning-center/<slug>/ as well, serving the English
 * body under lang="zh-CN" with a title identical to the English page and a
 * self-referential canonical. That produced 18 near-duplicate competitors to
 * the site's most valuable commercial pages, and told browsers the page was
 * already Chinese so they would not offer to translate it. A reader is better
 * served by an honest English URL.
 */
export function getLearningPosts(): Post[] {
  return Object.entries(learningModules)
    .map(([p, mod]) => flatPost(p, mod, '/learning-center', 'en'))
    .sort(byDateDesc);
}

export function getArticles(locale: Locale): Post[] {
  return Object.entries(articleModules)
    .map(([p, mod]) => flatPost(p, mod, '/articles', locale))
    .sort(byDateDesc);
}

export function paginate(posts: Post[], perPage = POSTS_PER_PAGE): Post[][] {
  const pages: Post[][] = [];
  for (let i = 0; i < posts.length; i += perPage) pages.push(posts.slice(i, i + perPage));
  return pages.length ? pages : [[]];
}

export function tagSlug(tag: string): string {
  return tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function groupByTag(posts: Post[]): Map<string, { label: string; posts: Post[] }> {
  const map = new Map<string, { label: string; posts: Post[] }>();
  posts.forEach((post) => {
    post.tags.forEach((tag) => {
      const slug = tagSlug(tag);
      if (!map.has(slug)) map.set(slug, { label: tag, posts: [] });
      map.get(slug)!.posts.push(post);
    });
  });
  return map;
}

/* ---------------- docs ---------------- */

export interface DocEntry {
  id: string; // URL id after frontmatter slug/id overrides (e.g. "FAQ", "plugins/limit-count")
  /** Pure path-derived id — the key sidebar config.json entries refer to. */
  pathId: string;
  /**
   * Locale of the file this page was actually rendered from. A zh page falls
   * back to the English source when no translation exists, and an "Edit this
   * page" link built from the rendered locale would then point at a file that
   * does not exist upstream.
   */
  sourceLocale: Locale;
  /** True only when the corresponding Chinese file contains translated prose. */
  hasTranslation: boolean;
  url: string;
  title: string;
  description: string;
  /** Cross-site canonical inherited from the English source when a translated page omits it. */
  canonical?: string;
  mod: MdModule;
}

function normalizedDocProse(mod: MdModule): string {
  return (mod.rawContent?.() ?? '')
    .replace(/^---[\s\S]*?---\s*/m, '')
    .replace(/<!--[^]*?-->/g, ' ')
    .replace(/```[^]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#*_>|{}()[\]-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** A copied English file is not a translation merely because it exists in zh/. */
export function isMeaningfulTranslation(en: MdModule, zh?: MdModule): boolean {
  if (!zh) return false;
  if (zh.frontmatter.translated === false) return false;
  if (zh.frontmatter.translated === true) return true;
  const enText = normalizedDocProse(en);
  const zhText = normalizedDocProse(zh);
  if (!zhText || zhText === enText) return false;
  return (zhText.match(/[\u3400-\u9fff]/g) ?? []).length >= 20;
}

function docId(path: string, root: string, fm?: { [key: string]: any }): string {
  const rel = path.slice(path.indexOf(root) + root.length + 1).replace(/\.md$/, '');
  const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/') + 1) : '';
  // Docusaurus URL precedence: frontmatter slug (root-relative if it starts
  // with "/", else relative to the doc's directory) > frontmatter id > filename.
  if (fm?.slug) {
    const s = String(fm.slug);
    return s.startsWith('/') ? s.slice(1) : `${dir}${s}`;
  }
  if (fm?.id) return `${dir}${fm.id}`;
  return rel;
}

function docTitle(mod: MdModule, id: string): string {
  return mod.frontmatter.title ?? id.split('/').pop()!;
}

/**
 * Site-level metadata for a small set of high-value docs whose upstream
 * titles are implementation-oriented or too generic for search results.
 * These overrides affect the current Astro docs surface only; the synced
 * source files remain untouched so the next docs refresh does not erase the
 * intent mapping. Chinese translations only use explicitly localized overrides.
 */
const SEO_DOC_OVERRIDES: { [key: string]: { title?: string; description: string } } = {
  'apisix/batch-processor': {
    description: 'Configure batch processing for Apache APISIX log plugins. Set batch size, buffer duration, retry delays and limits on pending entries.',
  },
  'apisix/debug-function': {
    description: 'Trace HTTP 5xx errors to the API gateway or upstream service using the X-APISIX-Upstream-Status response header and sample requests.',
  },
  'apisix/discovery': {
    description: 'Connect Apache APISIX to a service registry, configure Eureka discovery for upstream nodes and inspect discovery data with the Control API.',
  },
  'apisix/external-plugin': {
    description: 'Learn how Apache APISIX communicates with external plugin runners and how to execute plugins written in other languages in the API gateway.',
  },
  'apisix/xrpc': {
    description: 'Configure xRPC in Apache APISIX for TCP protocols. Explore dynamic routing, fault injection, logging, metrics and custom protocol support.',
  },
  'java-plugin-runner/hot-reloading': {
    description: 'Reload Java plugin filters in Apache APISIX as source files change. Configure the runner paths, update a filter and check the next request.',
  },
  'zh/apisix/tutorials/cache-api-responses': {
    description: '在 Apache APISIX 路由上配置 proxy-cache 插件，只缓存 GET 请求的 HTTP 200 响应。重复请求同一接口，查看 Apisix-Cache-Status 响应头，了解 MISS、HIT 和 EXPIRED 分别代表什么。',
  },
  'zh/apisix/tutorials/manage-api-consumers': {
    description: '在 Apache APISIX 中创建 API 消费者和消费者组，使用 key-auth 插件验证身份，通过 limit-count 插件为单个消费者和不同套餐的消费者组设置请求次数上限。切换 API 密钥，验证超限请求是否返回 HTTP 403。',
  },
  'zh/apisix/tutorials/protect-api': {
    description: '学习如何在 Apache APISIX API 网关上为已发布的路由启用限流插件，控制单位时间内的请求量，并通过实际请求验证超限处理和响应结果。',
  },
  'zh/apisix/plugins/tencent-cloud-cls': {
    description: '在 Apache APISIX API 网关上配置 tencent-cloud-cls 插件，将请求日志推送到腾讯云日志服务，验证上报结果并管理日志采集。',
  },
  'apisix/examples/plugins-hmac-auth-generate-signature': {
    title: 'HMAC Authentication Signature Examples',
    description: 'Generate request signatures for the Apache APISIX hmac-auth plugin with examples in Python, Java, Go, Ruby, JavaScript, PHP, Lua and Shell.',
  },
  'apisix/upgrade-guide-from-2.15.x-to-3.0.0': {
    title: 'Upgrade the API Gateway from 2.15.x to 3.0.0',
    description: 'Plan an Apache APISIX upgrade from 2.15.x to 3.0.0 and review changes to packages, dependencies, deployment modes and configuration.',
  },
  'ingress-controller/upgrade-guide': {
    title: 'Kubernetes Ingress Controller Upgrade Guide',
    description: 'Check data plane compatibility, architecture changes and configuration updates before upgrading the Apache APISIX Ingress Controller.',
  },
  'ingress-controller/developer-guide': {
    title: 'Ingress Controller Developer Guide',
    description: 'Set up a development environment for the Apache APISIX Ingress Controller and run the controller against a Kubernetes cluster.',
  },
  'java-plugin-runner/installation-guide': {
    title: 'Install the Java Plugin Runner',
    description: 'Install the Apache APISIX Java Plugin Runner, configure the runner and register a custom Java plugin filter with Spring.',
  },
  'go-plugin-runner/developer-guide': {
    title: 'Go Plugin Runner Developer Guide',
    description: 'Build the Apache APISIX Go Plugin Runner with make, start it on a Unix socket with APISIX_LISTEN_ADDRESS and run the test suite.',
  },
  'go-plugin-runner/getting-started': {
    title: 'Get Started with the Go Plugin Runner',
    description: 'Check Go and Apache APISIX compatibility, install the Go Plugin Runner and configure the API gateway to run and debug plugins.',
  },
  'python-plugin-runner/developer-guide': {
    title: 'Python Plugin Runner Developer Guide',
    description: 'Develop and debug Python plugins for Apache APISIX. Check plugin directory conventions, test your code and explore the runner protocol.',
  },
  'python-plugin-runner/getting-started': {
    title: 'Get Started with the Python Plugin Runner',
    description: 'Install the Python Plugin Runner, connect it to the Apache APISIX API gateway, configure a route and test your first request.',
  },
  'apisix/FAQ': {
    title: 'Apache APISIX FAQ: API Gateway Questions',
    description: 'Answers to common Apache APISIX questions about API gateway routing, authentication, plugins, configuration, and troubleshooting.',
  },
  'apisix/http3': {
    title: 'HTTP/3 and QUIC in Apache APISIX',
    description: 'Learn how Apache APISIX supports HTTP/3 and QUIC, including transport behavior, TLS requirements, and configuration considerations.',
  },
  'apisix/mtls': {
    title: 'mTLS Authentication & Client Certificates',
    description: 'Configure mutual TLS (mTLS) client certificate authentication in Apache APISIX for client-to-gateway routes, upstream services, and the Admin API.',
  },
  'apisix/tutorials/client-to-apisix-mtls': {
    title: 'Client-to-Gateway mTLS Certificate Setup',
    description: 'Configure client-to-gateway mutual TLS (mTLS) in Apache APISIX with OpenSSL CA, server, and client X.509 certificates and SNI SSL verification.',
  },
  'apisix/grpc-proxy': {
    title: 'gRPC Gateway Proxy over HTTP/2 & gRPCS',
    description: 'Configure Apache APISIX to proxy gRPC and TLS-encrypted gRPCS services over encrypted or plaintext HTTP/2 routes and verify calls with grpcurl.',
  },
  'apisix/plugins/lago': {
    title: 'Lago Plugin',
    description: 'Configure the Apache APISIX Lago plugin to report API usage and billing events to Lago.',
  },
  'apisix/plugins/ext-plugin-post-resp': {
    title: 'ext-plugin-post-resp',
    description: 'Configure ext-plugin-post-resp to run an external response-phase plugin through the Apache APISIX Plugin Runner.',
  },
  'ingress-controller/concepts/gateway-api': {
    title: 'Kubernetes Gateway API with APISIX Ingress Controller',
    description: 'Use Kubernetes Gateway API resources with the Apache APISIX Ingress Controller to manage gateways, listeners, routes, and backend services.',
  },
  'ingress-controller/reference/apisix-ingress-controller/annotation': {
    title: 'APISIX Ingress Controller Annotation Reference',
    description: 'Reference for APISIX Ingress Controller annotations, including routing, CORS, proxy, and request behavior settings.',
  },
};

function docMetadata(
  key: string,
  mod: MdModule,
  locale: Locale,
  hasTranslation: boolean,
  id: string,
): { title: string; description: string } {
  const authored = {
    title: docTitle(mod, id),
    description: plainDescription(mod),
  };
  // A translated page owns its own title and description. If Chinese falls
  // back to English, use the English SEO mapping rather than the raw filename.
  const localizedKey = locale === 'zh' && hasTranslation ? `zh/${key}` : key;
  return { ...authored, ...SEO_DOC_OVERRIDES[localizedKey] };
}

export function getGeneralDocs(locale: Locale): DocEntry[] {
  return Object.entries(docsGeneralModules)
    .filter(([p]) => !p.endsWith('sidebars.json'))
    .map(([p, mod]) => {
      const id = docId(p, 'docs-general', mod.frontmatter);
      return {
        id,
        pathId: docId(p, 'docs-general'),
        // docs/general lives in this repo and has no per-locale source split.
        sourceLocale: 'en' as Locale,
        hasTranslation: false,
        url: `${localePrefix(locale)}/docs/general/${id}/`,
        title: docTitle(mod, id),
        description: plainDescription(mod),
        mod,
      };
    });
}

/** APISIX docs (current version). ZH entries fall back to EN content. */
export function getApisixDocs(locale: Locale): DocEntry[] {
  const zh = new Map(Object.entries(docsApisixZh).map(([p, mod]) => [docId(p, 'docs-apisix-zh'), mod]));
  return Object.entries(docsApisixEn).map(([p, mod]) => {
    const id = docId(p, 'docs-apisix-en');
    const pathId = docId(p, 'docs-apisix-en');
    const zhMod = zh.get(pathId);
    const hasTranslation = isMeaningfulTranslation(mod, zhMod);
    const translated = locale === 'zh' && hasTranslation ? zhMod : undefined;
    const effective = translated ?? mod;
    const metadata = docMetadata(`apisix/${id}`, effective, locale, hasTranslation, id);
    const canonical = effective.frontmatter.canonical ?? mod.frontmatter.canonical;
    return {
      id,
      pathId,
      sourceLocale: translated ? 'zh' : 'en',
      hasTranslation,
      url: `${localePrefix(locale)}/docs/apisix/${id}/`,
      title: metadata.title,
      description: metadata.description,
      canonical,
      mod: effective,
    };
  });
}

/** Docs for one sub-project; zh falls back to en content at zh URLs. */
export function getSubprojectDocs(project: string, locale: Locale): DocEntry[] {
  const { en, zh } = SUBPROJECTS[project];
  const rootName = `docs-${project}-`;
  const zhMap = new Map(Object.entries(zh ?? {}).filter(([p]) => !p.endsWith('config.json'))
    .map(([p, mod]) => [docId(p, `${rootName}zh`), mod]));
  return Object.entries(en)
    .filter(([p]) => !p.endsWith('config.json'))
    .map(([p, mod]) => {
      const id = docId(p, `${rootName}en`, mod.frontmatter);
      const pathId = docId(p, `${rootName}en`);
      const zhMod = zhMap.get(pathId);
      const hasTranslation = isMeaningfulTranslation(mod, zhMod);
      const translated = locale === 'zh' && hasTranslation ? zhMod : undefined;
      const effective = translated ?? mod;
      const metadata = docMetadata(`${project}/${id}`, effective, locale, hasTranslation, id);
      const canonical = effective.frontmatter.canonical ?? mod.frontmatter.canonical;
      return {
        id,
        pathId,
        sourceLocale: (translated ? 'zh' : 'en') as Locale,
        hasTranslation,
        url: `${localePrefix(locale)}/docs/${project}/${id}/`,
        title: metadata.title,
        description: metadata.description,
        canonical,
        mod: effective,
      };
    });
}

export function getSubprojectSidebar(project: string): SidebarNode[] {
  const cfg = Object.entries(sidebarConfigs).find(([p]) => p.includes(`docs-${project}-en/config.json`))?.[1];
  const sidebar = cfg?.default?.sidebar ?? cfg?.sidebar;
  if (!sidebar) return getSubprojectDocs(project, 'en').map((d) => ({ id: d.id }));
  const normalize = (item: any): SidebarNode => {
    if (typeof item === 'string') return { id: item };
    if (item.type === 'doc') return { id: item.id };
    return { label: item.label, items: (item.items ?? []).map(normalize) };
  };
  return sidebar.map(normalize);
}

/** Version label a sub-project's docs were synced at, e.g. "0.5". */
export function subprojectVersion(project: string): string | undefined {
  // Ingress release branches are the source of truth; its config.json still
  // reports 0.3.0 even when the synced docs come from v2.2.0.
  const ingressRef = project === 'ingress-controller' ? docRefs[project] : undefined;
  const ingressRelease = ingressRef?.match(/^v(\d+\.\d+\.\d+)$/);
  if (ingressRelease) return ingressRelease[1];
  const cfg = Object.entries(sidebarConfigs).find(([p]) => p.includes(`docs-${project}-en/config.json`))?.[1];
  return (cfg?.default?.version ?? cfg?.version) as string | undefined;
}

export interface SidebarNode {
  label?: string;
  id?: string;
  items?: SidebarNode[];
}

// Resolve the apisix sidebar config from the already-globbed config set rather
// than a static import, so the homepage-only build (which ships no synced
// content/) still compiles. Missing config -> empty sidebar, version 'current'.
const apisixCfgEntry = Object.entries(sidebarConfigs)
  .find(([p]) => p.includes('docs-apisix-en/config.json'))?.[1];
const apisixCfg = ((apisixCfgEntry as any)?.default ?? apisixCfgEntry ?? {}) as any;

export function getApisixSidebar(): SidebarNode[] {
  const normalize = (item: any): SidebarNode => {
    if (typeof item === 'string') return { id: item };
    if (item.type === 'doc') return { id: item.id };
    return { label: item.label, items: (item.items ?? []).map(normalize) };
  };
  return (apisixCfg.sidebar ?? []).map(normalize);
}

export const APISIX_DOCS_VERSION: string = apisixCfg.version ?? 'current';

/**
 * Archived APISIX versions, newest first. These stay on the Docusaurus build
 * under /docs/apisix/<version>/; listing them keeps the archive reachable from
 * the migrated current-version pages.
 */
export const APISIX_ARCHIVED_VERSIONS: string[] = (() => {
  const cur = APISIX_DOCS_VERSION.replace(/^v/, '').split('.').slice(0, 2).join('.');
  const versions: string[] = apisixCfg.versions ?? [];
  return versions.filter((v) => v !== cur).reverse();
})();

/** An entry in the docs version picker. */
export interface VersionEntry {
  label: string;
  href: string;
  current?: boolean;
}

/**
 * First leaf of a sidebar tree — the project's landing doc id. Verified to
 * reproduce config/docs.js's firstDocPath for all seven projects, and for
 * apisix it yields the trap-free "getting-started/README".
 */
export function sidebarLandingId(nodes: SidebarNode[]): string | undefined {
  return nodes.reduce<string | undefined>((found, node) => {
    if (found || node.id) return found ?? node.id;
    return node.items ? sidebarLandingId(node.items) : undefined;
  }, undefined);
}

/**
 * Insert a version segment into the landing doc's version-less URL.
 *
 * This replaces linking the version ROOT (".../3.15/"), which has no
 * index.html — ASF httpd answers 403 through Options -Indexes. Linking
 * ".../3.15/getting-started/" is equally wrong: .htaccess:160 301s it to the
 * LATEST version, silently defeating the switch. Only the full landing path
 * is safe.
 *
 * Returns undefined when landingUrl does not sit under versionBase; the
 * caller drops that entry. src/ degrades and never throws — the deploy.yml
 * assertion is what fails loudly.
 */
export function versionedLandingHref(
  versionBase: string,
  version: string,
  landingUrl: string,
): string | undefined {
  if (!landingUrl.startsWith(versionBase)) return undefined;
  return `${versionBase}${version}/${landingUrl.slice(versionBase.length)}`;
}

/**
 * Projects Docusaurus does not version-publish. With no versions.json it
 * serves their docs straight from /docs/<project>/ and emits no next/ tree,
 * so an unreleased entry would link to a 403. Astro syncs only the latest
 * release and cannot observe this, hence the explicit list.
 */
export const NO_NEXT_DOCS = new Set(['helm-chart']);
