import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { load } from 'cheerio';
import { docHref } from '../../src/lib/doc-href.mjs';

const ALIASES = {
  'limit-req':
    '限流 限速 请求限速 速率限制 rate limit rate limiting ratelimit throttling requests per second rps qps',
  'limit-count':
    '限流 限速 速率限制 配额 rate limit rate limiting ratelimit quota fixed window sliding window',
  'limit-conn': '并发限流 限流 concurrency limit rate limit',
  'ai-rate-limiting': 'AI 限流 速率限制 token quota',
  'ai-proxy': 'AI 网关 AI gateway 大模型 LLM OpenAI',
  'ai-proxy-multi': 'AI 负载均衡 多模型 model fallback provider failover',
  'openid-connect': '单点登录 身份认证 鉴权 OIDC SSO OAuth2 OAuth 2.0',
  'key-auth': 'API key authentication 密钥认证 认证 鉴权 API 密钥',
  'jwt-auth': 'JWT JSON web token authentication 身份认证 鉴权',
  'basic-auth': 'basic authentication 密码认证 用户名密码',
  'cas-auth': 'CAS SSO 单点登录',
  'saml-auth': 'SAML SSO 单点登录',
  'forward-auth': 'external authentication 外部认证 外部鉴权',
  'authz-keycloak': '授权 鉴权 authorization',
  cors: '跨域 CORS cross origin resource sharing',
  'api-breaker': '熔断 circuit breaker',
  'data-mask': '数据脱敏 sensitive data masking',
  'proxy-cache': '缓存 response cache',
  'proxy-buffering': 'SSE streaming 流式响应',
  'proxy-rewrite': '路径重写 请求头重写 URL rewrite',
  'proxy-mirror': '流量镜像 traffic mirroring',
  'traffic-split': '灰度发布 流量切分 canary release traffic splitting',
  'ip-restriction': 'IP 白名单 IP 黑名单 allowlist denylist',
  'ai-cache': 'AI 缓存 LLM cache',
  'ai-rag': '检索增强生成 知识库 retrieval augmented generation',
  'ai-prompt-guard': '提示词过滤 prompt guardrails',
  'ai-lakera-guard': '提示词注入 prompt injection',
  'openapi-to-mcp': 'MCP server Model Context Protocol',
  prometheus: '指标 监控 metrics monitoring',
  opentelemetry: 'OTel OTLP tracing 链路追踪',
  zipkin: 'tracing 链路追踪',
  skywalking: 'tracing 链路追踪',
  'ingress-controller/concepts/gateway-api': 'Kubernetes Gateway API HTTPRoute HTTP Route 网关接口',
  'ingress-controller/concepts/deployment-architecture': '部署架构 部署模式 独立模式',
  'ingress-controller/concepts/resources': '资源 自定义资源 CRD',
  'ingress-controller/install': '安装 Helm 安装部署',
  'ingress-controller/configure': '配置 控制器配置',
  'ingress-controller/developer-guide': '开发指南',
  'ingress-controller/upgrade-guide': '升级指南 升级',
  'ingress-controller/FAQ': '常见问题',
  'ingress-controller/getting-started/get-apisix-ingress-controller': '快速入门 快速开始',
  'ingress-controller/getting-started/load-balancing': '负载均衡 轮询',
  'ingress-controller/getting-started/rate-limiting': '限流 限速 请求限流 速率限制',
  'ingress-controller/getting-started/key-authentication': '密钥认证 身份认证 鉴权 key-auth',
  'ingress-controller/reference/apisix-ingress-controller/annotation': '注解 注解参考',
  'ingress-controller/reference/apisix-ingress-controller/api-reference':
    '自定义资源定义 API 参考 CRD',
  'ingress-controller/reference/apisix-ingress-controller/configuration-file': '配置文件 配置项',
  'ingress-controller/reference/apisix-ingress-controller/configuration-troubleshoot':
    '配置排错 故障排查 问题排查',
  'ingress-controller/reference/apisix-ingress-controller/examples': '配置示例',
  'apisix/getting-started/load-balancing': '负载均衡',
  'ingress-controller/getting-started/configure-routes': 'HTTPRoute 配置路由 Ingress ApisixRoute',
  'ingress-controller/overview': 'Ingress Controller Kubernetes K8s 入口控制器',
  plugins: 'Plugin hub 插件中心 插件 plugin catalog',
  'apisix/admin-api': 'Admin API 管理 API 管理接口',
  'apisix/getting-started/README': '入门 快速入门 快速开始 安装 quick start quickstart',
  'apisix/getting-started/rate-limiting': '限流 限速 速率限制 rate limit',
  'apisix/getting-started/configure-routes': '创建路由 create route',
};
const QUICK = [
  'apisix/getting-started/README',
  'ingress-controller/overview',
  'ai-proxy',
  'apisix/getting-started/configure-routes',
  'limit-req',
  'apisix/admin-api',
  'ingress-controller/install',
  'ingress-controller/concepts/gateway-api',
  'ingress-controller/getting-started/configure-routes',
  'apisix/deployment-modes',
  'apisix/installation-guide',
  'key-auth',
  'ai-proxy-multi',
  'openid-connect',
];

// Keep snippets short and omit code blocks from the on-demand search payload.
function sections(html) {
  if (!html) return [];
  const $ = load(html);
  $('.rd-snippet').remove();
  const result = [];
  $(':is(h2,h3,h4,h5,h6)[id], p, td:first-child, li:not(:has(p))').each((_, node) => {
    const title = $(node).text().replace(/\s+/g, ' ').trim();
    if (/^h\d$/.test(node.tagName)) {
      result.push([title, node.attribs.id, '']);
    } else if (result.length && title) {
      const last = result.at(-1);
      // Parameter names must remain searchable even after the snippet is full.
      if (node.tagName === 'td' && /^[a-z][\w.\[\]-]*$/i.test(title)) {
        (last[3] ??= []).push(title);
      }
      last[2] = (last[2] + ' ' + title).trim().slice(0, 170);
    }
  });
  return result;
}

const read = (name) => JSON.parse(readFileSync('generated/' + name + '.json', 'utf8'));
const write = (name, data) => writeFileSync('generated/' + name + '.json', JSON.stringify(data));
mkdirSync('generated/search', { recursive: true });
const pages = read('pages');
for (const lang of ['en', 'zh']) {
  const prefix = lang === 'zh' ? '/zh' : '';
  const hub = read(prefix + '/plugins/index');
  const plugins = new Map(hub.groups.flatMap((group) => group.plugins.map((p) => [p.url, p])));
  for (const p of plugins.values()) {
    const { originalTitle } = read(p.url + 'index');
    if (originalTitle && originalTitle !== p.name)
      ALIASES[p.name] = [ALIASES[p.name], originalTitle].filter(Boolean).join(' ');
  }
  if (lang === 'en') {
    write(
      'plugin-aliases',
      Object.fromEntries([...plugins.values()].map((p) => [p.name, ALIASES[p.name]])),
    );
  }
  const rows = [...pages.filter((p) => p.lang === lang), hub].map(({ path }) => {
    const doc = read(path + 'index');
    const plugin = plugins.get(path);
    const key =
      plugin?.name ||
      path
        .slice(prefix.length)
        .replace(/^\/(docs\/)?/, '')
        .replace(/\/$/, '');
    const scope =
      plugin || path === hub.path
        ? 'plugin'
        : path.includes('/ingress-controller/')
          ? 'ingress'
          : 'apisix';
    return {
      path: docHref(path),
      scope: /^(general|docker|helm-chart)\//.test(key) ? 'resource' : scope,
      project: doc.tree?.name,
      title: plugin?.name ?? doc.title,
      desc: plugin?.description ?? doc.description,
      // Scalar hides the fallback Markdown. Search its terms but open the visible explorer.
      headings: doc.openApiUrl ? [] : sections(doc.html),
      aliases: doc.openApiUrl
        ? [ALIASES[key], ...doc.toc.map(({ title }) => title)].filter(Boolean).join(' ')
        : (ALIASES[key] ?? ''),
      rank: QUICK.includes(key) ? QUICK.indexOf(key) : QUICK.length,
    };
  });
  rows.sort((a, b) => a.rank - b.rank);
  write(
    'search/' + lang,
    rows.map(({ rank, ...row }) => row),
  );
}
