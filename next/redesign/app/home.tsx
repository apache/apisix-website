import { DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import {
  ArrowUpRight,
  ArrowRight,
  Blocks,
  ShieldCheck,
  Sparkles,
  Route,
  SlidersHorizontal,
  FileJson,
  Waypoints,
  Network,
  Layers3,
  ChartNoAxesCombined,
  KeyRound,
  Cable,
  BookOpen,
  SquareTerminal,
} from 'lucide-react';
import { GatewayMap } from './gateway-map';
import { SearchButton, TaskBrowser } from './interactive';
import { start, ingress, readPage, pluginCount } from './content';

const paths = [
  ['/docs/apisix/getting-started/configure-routes/', 'Configure a route', '配置第一条路由'],
  ['/docs/apisix/getting-started/key-authentication/', 'Key authentication', '密钥认证'],
  ['/docs/apisix/getting-started/rate-limiting/', 'Rate limiting', '请求限流'],
  ['/docs/apisix/plugins/ai-proxy/', 'AI Proxy', 'AI 模型代理'],
  ['/docs/ingress-controller/concepts/gateway-api/', 'Gateway API', 'Gateway API'],
  ['/docs/apisix/admin-api/', 'Admin API', 'Admin API'],
];
export function shortcuts(zh: boolean) {
  return paths.map(([url, en, cn], i) => ({
    type: 'page' as const,
    name: zh ? cn : en,
    url: (zh ? '/zh' : '') + url,
    icon: [
      <Route key="r" />,
      <ShieldCheck key="s" />,
      <SlidersHorizontal key="l" />,
      <Sparkles key="a" />,
      <Network key="n" />,
      <FileJson key="f" />,
    ][i],
  }));
}

function tasks(zh: boolean) {
  const api = '/docs/apisix/';
  const kube = '/docs/ingress-controller/';
  const task = (
    icon: typeof Route,
    url: string,
    en: string,
    cn: string,
    hint: string,
    hintCN: string,
  ) => ({ icon, url: (zh ? '/zh' : '') + url, title: zh ? cn : en, desc: zh ? hintCN : hint });
  return [
    {
      name: zh ? 'API 管理' : 'APIs',
      items: [
        task(
          Route,
          paths[0][0],
          'Create a route',
          '创建路由',
          'Match a path and send requests to an upstream.',
          '匹配请求路径并转发至上游服务。',
        ),
        task(
          KeyRound,
          paths[1][0],
          'Require an API key',
          '配置密钥认证',
          'Identify and authenticate API consumers.',
          '识别调用方并验证 API 密钥。',
        ),
        task(
          SlidersHorizontal,
          paths[2][0],
          'Limit requests',
          '限制请求速率',
          'Set request quotas for individual consumers.',
          '为不同调用方设置请求配额。',
        ),
        task(
          ChartNoAxesCombined,
          api + 'tutorials/observe-your-api/',
          'Monitor your APIs',
          '监控 API',
          'Inspect traffic, latency and errors.',
          '查看请求量、延迟和错误情况。',
        ),
      ],
    },
    {
      name: zh ? 'AI 网关' : 'AI Gateway',
      items: [
        task(
          Sparkles,
          paths[3][0] + (zh ? '#示例' : '#examples'),
          'Connect a model',
          '接入模型',
          'Proxy a request to an LLM provider.',
          '通过 AI Proxy 转发大模型请求。',
        ),
        task(
          Waypoints,
          api + 'plugins/ai-proxy-multi/',
          'Route across models',
          '配置多模型路由',
          'Balance requests and configure retries.',
          '在多个模型间分配流量并配置重试。',
        ),
        task(
          SlidersHorizontal,
          api + 'plugins/ai-rate-limiting/',
          'Limit token usage',
          '限制 Token 用量',
          'Apply a token budget over a time window.',
          '设置指定时间窗口内的 Token 配额。',
        ),
        task(
          Cable,
          api + 'plugins/openapi-to-mcp/',
          'Expose MCP tools',
          '发布 MCP 工具',
          'Turn an OpenAPI operation into an MCP tool.',
          '将 OpenAPI 接口转换为 MCP 工具。',
        ),
      ],
    },
    {
      name: 'Kubernetes',
      items: [
        task(
          Layers3,
          kube + 'install/',
          'Install with Helm',
          '通过 Helm 安装',
          'Deploy the controller to your cluster.',
          '在集群中部署 Ingress Controller。',
        ),
        task(
          Network,
          paths[4][0],
          'Understand Gateway API',
          '了解 Gateway API',
          'Connect Gateways, routes and Services.',
          '了解网关、路由与服务的关系。',
        ),
        task(
          Route,
          kube + 'getting-started/configure-routes/',
          'Publish a Service',
          '暴露服务',
          'Forward incoming requests to a Service.',
          '将集群外部请求转发至 Service。',
        ),
        task(
          BookOpen,
          kube + 'reference/apisix-ingress-controller/examples/',
          'Browse configuration examples',
          '查阅配置示例',
          'Find YAML for common routing scenarios.',
          '查看常见路由场景的 YAML 配置。',
        ),
      ],
    },
    {
      name: zh ? '开发参考' : 'Reference',
      items: [
        task(
          FileJson,
          paths[5][0],
          'Admin API',
          'Admin API',
          'Manage gateway resources over HTTP.',
          '通过 HTTP 接口管理网关资源。',
        ),
        task(
          SquareTerminal,
          api + 'apisix-variable/',
          'APISIX variables',
          'APISIX 变量',
          'Look up request and response variables.',
          '查找请求和响应相关变量。',
        ),
        task(
          Blocks,
          api + 'plugin-develop/',
          'Develop a plugin',
          '开发插件',
          'Add custom behavior to APISIX.',
          '为 APISIX 添加自定义处理逻辑。',
        ),
        task(
          Layers3,
          api + 'deployment-modes/',
          'Deployment modes',
          '部署模式',
          'Choose how to distribute configuration.',
          '选择适用的配置分发方式。',
        ),
      ],
    },
  ];
}

export function Home({ zh }: { zh: boolean }) {
  const lang = zh ? '/zh' : '';
  const count = pluginCount(readPage(lang + '/plugins/').groups!);
  const version = (path: string) =>
    readPage(lang + path).versions[0]?.title.replace(/^APISIX /, 'v');
  const projects = [
    {
      mark: <img src="/assets/apisix.svg" alt="" width="25" />,
      name: 'Apache APISIX',
      url: start,
      tag: version(start),
      desc: zh
        ? '安装网关，创建路由，为 API 和 AI 流量配置安全与访问策略。'
        : 'Install the gateway, create routes and secure your API and AI traffic.',
      action: zh ? '快速入门' : 'Get started',
    },
    {
      mark: <img src="/assets/kubernetes.svg" alt="" width="26" />,
      name: 'Ingress Controller',
      url: ingress,
      tag: version(ingress),
      desc: zh
        ? '通过 Ingress、Gateway API 和 APISIX 自定义资源管理集群入口。'
        : 'Expose Kubernetes services with Ingress, Gateway API and APISIX resources.',
      action: zh ? '了解 Ingress' : 'Explore Ingress',
    },
    {
      mark: <Blocks size={25} />,
      name: zh ? '插件中心' : 'Plugin Hub',
      url: '/plugins/',
      tag: count + (zh ? ' 个插件' : ' plugins'),
      desc: zh
        ? '按功能查找插件，查看配置参数、使用示例和验证方法。'
        : 'Find plugins by capability, then check parameters and examples.',
      action: zh ? '浏览插件' : 'Browse plugins',
    },
  ];
  return (
    <>
      <section className="welcome">
        <GatewayMap />
        <div className="hero-copy">
          <div className="eyebrow">
            <span />
            {zh ? '开发者指南' : 'Developer guides'}
          </div>
          <DocsTitle>{zh ? 'Apache APISIX 文档' : 'APISIX Documentation'}</DocsTitle>
          <p>
            {zh
              ? '从第一条路由到多模型调度，查找你需要的指南和配置。'
              : 'Route APIs, connect AI models and manage Kubernetes traffic with Apache APISIX.'}
          </p>
          <SearchButton zh={zh} />
          <div className="popular">
            <span>{zh ? '常用' : 'Popular'}</span>
            {[2, 3, 4].map((i) => (
              <a key={i} href={lang + paths[i][0]}>
                {paths[i][zh ? 2 : 1]}
              </a>
            ))}
          </div>
        </div>
      </section>
      <div className="projects" id="projects">
        {projects.map(({ mark, name, url, tag, desc, action }) => (
          <a key={name} href={lang + url}>
            <div>
              <i>{mark}</i>
              <span>{tag}</span>
            </div>
            <h2>{name}</h2>
            <p>{desc}</p>
            <strong>
              {action}
              <ArrowRight size={15} />
            </strong>
          </a>
        ))}
      </div>
      <TaskBrowser
        title={zh ? '按任务查找' : 'Explore by task'}
        groups={tasks(zh).map(({ name, items }) => ({
          name,
          body: (
            <div className="tasks">
              {items.map(({ icon: Icon, url, title, desc }) => (
                <a key={url} href={url}>
                  <Icon size={20} />
                  <div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </div>
          ),
        }))}
      />
    </>
  );
}
