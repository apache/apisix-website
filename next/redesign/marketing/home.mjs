import { icon } from './components.mjs';

export default function page({ counts, t, prefix, comparison }) {
  const title = t(
    'Apache APISIX - Open Source API Gateway & AI Gateway',
    '开源 API 网关与 AI 网关，统一管理服务与模型流量 | Apache APISIX',
  );
  const description = t(
    'Route, secure and monitor APIs and LLM traffic with Apache APISIX, an open source API gateway and AI gateway with 100+ plugins and Kubernetes support.',
    'Apache APISIX 是开源 API 网关与 AI 网关，支持动态路由、身份认证、负载均衡、模型代理和令牌配额，可在 Kubernetes 上部署。',
  );
  const content = /* HTML */ `<section class="hero wrap" id="overview">
      <div class="intro">
        <p class="asf-badge">
          <span class="pulse"></span>${t(
            'Apache Software Foundation top-level project',
            'Apache 软件基金会顶级项目',
          )}
        </p>
        <h1>
          ${t(
            'The open-source <em>API Gateway</em> &amp; <em>AI Gateway</em>',
            '开源 API 网关<br/>与 <em>AI 网关</em>',
          )}
        </h1>
        <p class="lead">
          ${t(
            'Update routes without restarting Apache APISIX. Use one gateway to authenticate API and AI traffic, limit requests to services and set token budgets for models.',
            'Apache APISIX 无需重启即可更新路由。API 和模型可共用认证策略，分别按请求数和 Token 用量限流。',
          )}
        </p>
        <div class="buttons">
          <a class="btn red" href="${prefix}/docs/apisix/getting-started/README/"
            >${t('Get started', '快速开始')}${icon('arrow', 18)}</a
          >
          <a class="btn line" href="${prefix}/plugins/"
            >${icon('plugin', 19)}${t('Browse 100+ plugins', '浏览 100+ 插件')}</a
          >
        </div>
      </div>
      <figure class="topology">
        <div class="network" role="img" aria-labelledby="deployment-flow">
          <p class="sr" id="deployment-flow">
            ${t(
              'In a decoupled deployment, the APISIX control plane accepts configuration through the Admin API and stores it in etcd. Data plane nodes watch for changes and update routes without restarting. They apply plugins to requests from clients and AI agents, forward traffic to services and AI models, and provide metrics and traces.',
              '在分离部署模式下，APISIX 控制面通过 Admin API 将配置写入 etcd。数据面节点监听配置变更，无需重启即可更新路由。节点对客户端和智能体的请求执行插件策略，将请求转发给后端服务和 AI 模型，并提供监控指标和链路追踪数据。',
            )}
          </p>
          <div class="peers sources">
            <span>${icon('apps', 21)}${t('Clients', '客户端')}</span>
            <span>${icon('agents', 21)}${t('AI agents', '智能体')}</span>
          </div>

          <div class="plane dataplane">
            <strong>
              <img src="/assets/apisix.svg" width="25" height="22" alt="" />
              APISIX ${t('data plane', '数据面')}
            </strong>
            <div class="core">${t('Dynamic routing · Load balancing', '动态路由 · 负载均衡')}</div>
            <b>${t('100+ plugins', '100+ 插件')}</b>
            <div class="plugin-grid">
              <span>${icon('auth', 18)}${t('Authentication', '身份认证')}</span>
              <span>${icon('quota', 18)}${t('Rate limiting', '请求限流')}</span>
              <span>${icon('ai', 18)}${t('AI proxy', '模型代理')}</span>
              <span>${icon('layers', 18)}${t('Token quotas', 'Token 配额')}</span>
            </div>
            <div class="runtime">NGINX + LuaJIT</div>
          </div>
          <div class="peers targets">
            <span>${icon('cube', 21)}${t('Services', '后端服务')}</span>
            <span>${icon('model', 21)}${t('AI models', 'AI 模型')}</span>
          </div>

          <div class="operators">${icon('terminal', 21)}CLI &amp; CI/CD</div>
          <div class="plane controlplane">
            <strong>${t('Control plane', '控制面')}</strong>
            <div>Admin API</div>
            <div>${icon('database', 18)}${t('etcd cluster', 'etcd 集群')}</div>
          </div>
          <span class="config-flow">${t('Config sync', '配置同步')}</span>

          <div class="plane telemetry">
            <strong>${t('Observability', '可观测性')}</strong>
            ${[
              ['icon-prometheus', 'Prometheus'],
              ['opentelemetry', 'OpenTelemetry'],
              ['grafana', 'Grafana'],
            ]
              .map(
                ([id, name]) =>
                  `<span><img src="/img/integrations/${id}.svg" width="20" height="20" alt="" />${name}</span>`,
              )
              .join('')}
          </div>
          <span class="signals">${t('Telemetry', '观测数据')}</span>
        </div>
        <figcaption>
          <a href="${prefix}/docs/apisix/deployment-modes/#decoupled"
            >${t('Decoupled deployment', '控制面与数据面分离部署')}${icon('arrow', 16)}</a
          >
        </figcaption>
      </figure>
    </section>

    <section class="stack">
      <div class="wrap">
        <div class="caption">${t('Works with your stack', '集成你的技术栈')}</div>
        <div class="brands">
          <a href="${prefix}/docs/apisix/discovery/kubernetes/" title="Kubernetes">
            <img alt="" height="32" src="/img/integrations/kubernetes.svg" width="32" />
            <span>Kubernetes</span> </a
          ><a href="${prefix}/docs/apisix/plugins/prometheus/" title="Prometheus">
            <img alt="" height="32" src="/img/integrations/icon-prometheus.svg" width="32" />
            <span>Prometheus</span> </a
          ><a href="${prefix}/integrations/grafana/" title="Grafana">
            <img alt="" height="32" src="/img/integrations/grafana.svg" width="32" />
            <span>Grafana</span> </a
          ><a href="${prefix}/docs/apisix/plugins/kafka-logger/" title="Apache Kafka">
            <img alt="" height="32" src="/img/integrations/icon-kafka-logger.svg" width="32" />
            <span>Apache Kafka</span> </a
          ><a href="${prefix}/integrations/redis/" title="Redis">
            <img alt="" height="32" src="/img/integrations/redis.svg" width="32" />
            <span>Redis</span> </a
          ><a href="${prefix}/docs/apisix/plugins/opentelemetry/" title="OpenTelemetry">
            <img alt="" height="32" src="/img/integrations/opentelemetry.svg" width="32" />
            <span>OpenTelemetry</span>
          </a>
        </div>
      </div>
    </section>

    <section class="wrap section" id="workloads">
      <span class="kicker">${t('Use cases', '使用场景')}</span>
      <h2 id="${t('what-are-you-routing', '你要转发哪种请求')}">
        ${t('What are you routing?', '你要转发哪种请求？')}
      </h2>
      <p class="sub">
        ${t(
          'Choose a workload to see how APISIX routes an API request, limits token usage or connects a Kubernetes service.',
          '选择一种场景，查看如何转发 API 请求、限制模型用量或接入 Kubernetes 服务。',
        )}
      </p>
      <div class="switcher">
        <button aria-controls="mode-0" aria-pressed="true" data-panel="mode-0">
          ${icon('routes', 19)}${t('API Gateway', 'API 网关')}</button
        ><button aria-controls="mode-1" aria-pressed="false" data-panel="mode-1">
          ${icon('ai', 19)}${t('AI Gateway', 'AI 网关')}</button
        ><button
          aria-controls="mode-2"
          aria-pressed="false"
          data-panel="mode-2"
          aria-label="Kubernetes Ingress"
        >
          ${icon('layers', 19)}<span>Kubernetes</span> Ingress
        </button>
      </div>
      <div class="example" id="mode-0">
        <div>
          <h3>${t('Route a request to a service', '转发到后端服务')}</h3>
          <p>
            ${t(
              'Requests to /get go to httpbin.org on port 80. Add more upstream nodes to distribute requests using round robin.',
              '将 /get 请求转发到 httpbin.org 的 80 端口。添加更多上游节点后，网关会按轮询策略分配请求。',
            )}
          </p>
          <a class="more" href="${prefix}/api-gateway/"
            >${t('Explore API Gateway', '了解 API 网关')}${icon('arrow', 16)}</a
          >
          <a
            class="more"
            href="${t(
              '/docs/apisix/getting-started/README/#configure-your-first-route',
              '/zh/docs/apisix/getting-started/configure-routes/',
            )}"
            >${t('Create your first route', '配置第一条路由')}${icon('arrow', 16)}</a
          >
        </div>
        <div class="code">
          <div>
            ${icon('term', 16)} ${t('Route', '路由')} · JSON<button data-copy type="button">
              ${icon('copy', 15)}<span>${t('Copy', '复制')}</span>
            </button>
          </div>
          <pre><code class="language-json">{
  <span class="field">"uri"</span>: <span class="value">"/get"</span>,
  <span class="field">"upstream"</span>: {
    <span class="field">"type"</span>: <span class="value">"roundrobin"</span>,
    <span class="field">"nodes"</span>: {
      <span class="field">"httpbin.org:80"</span>: 1
    }
  }
}</code></pre>
        </div>
      </div>
      <div class="example" hidden id="mode-1">
        <div>
          <h3>${t('Set a token budget', '设置模型令牌配额')}</h3>
          <p>
            ${t(
              'Add this plugin to an ai-proxy route. Each gateway node has a budget of 1,000 tokens per 60 seconds. Once the budget is spent, later requests receive HTTP 429 until the window resets.',
              '在 ai-proxy 路由的 plugins 中添加这段配置。每个网关节点每 60 秒有 1,000 个 Token 的配额，按模型返回的用量计数。配额用尽后，后续请求会收到 HTTP 429，直到下个窗口开始。',
            )}
          </p>
          <a class="more" href="${prefix}/ai-gateway/"
            >${t('Explore AI Gateway', '了解 AI 网关')}${icon('arrow', 16)}</a
          >
          <a
            class="more"
            href="${prefix}/docs/apisix/plugins/ai-rate-limiting/#${t(
              'apply-rate-limiting-with-ai-proxy',
              '与-ai-proxy-一起应用速率限制',
            )}"
            >${t('See the full configuration', '查看完整配置')}${icon('arrow', 16)}</a
          >
        </div>
        <div class="code">
          <div>
            ${icon('term', 16)} ${t('Plugin excerpt', '插件片段')} · JSON<button
              data-copy
              type="button"
            >
              ${icon('copy', 15)}<span>${t('Copy', '复制')}</span>
            </button>
          </div>
          <pre><code class="language-json">{
  <span class="field">"ai-rate-limiting"</span>: {
    <span class="field">"limit"</span>: 1000,
    <span class="field">"time_window"</span>: 60,
    <span class="field">"limit_strategy"</span>: <span class="value">"total_tokens"</span>,
    <span class="field">"rejected_code"</span>: 429
  }
}</code></pre>
        </div>
      </div>
      <div class="example" hidden id="mode-2">
        <div>
          <h3>${t('Route traffic with HTTPRoute', '通过 HTTPRoute 转发流量')}</h3>
          <p>
            ${t(
              'Define the path and backend in a Kubernetes resource. The Ingress Controller translates those rules for APISIX.',
              '由 Ingress Controller 将 Kubernetes 的路径和后端规则转换为网关配置。',
            )}
          </p>
          <a class="more" href="${prefix}/ingress-controller/"
            >${t('Explore Ingress Controller', '了解 Ingress Controller')}${icon('arrow', 16)}</a
          >
        </div>
        <div class="code">
          <div>
            ${icon('term', 16)} HTTPRoute · ${t('rules excerpt', 'rules 片段')}<button
              data-copy
              type="button"
            >
              ${icon('copy', 15)}<span>${t('Copy', '复制')}</span>
            </button>
          </div>
          <pre><code class="language-yaml">rules:
  - matches:
      - path:
          type: PathPrefix
          value: /get
    backendRefs:
      - name: httpbin
        port: 80</code></pre>
        </div>
      </div>
    </section>

    <section class="section proof-band">
      <div class="wrap stories">
        <span class="kicker">${t('Case studies', '用户案例')}</span>
        <h2 id="apisix-in-production">${t('APISIX in production', 'APISIX 生产实践')}</h2>
        <div>
          <a href="${prefix}/blog/2025/05/07/apisix-gateway-practice-in-tencent-timi/"
            ><strong>Tencent Games</strong
            ><span
              >${t(
                'How TiMi Studio Group deploys game gateways on Kubernetes with GitOps',
                '天美工作室群如何用 GitOps 在 Kubernetes 上部署游戏网关',
              )}</span
            >${icon('corner', 18)}</a
          ><a href="${prefix}/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/"
            ><strong>HONOR</strong
            ><span
              >${t(
                'How HONOR reached 1 million QPS on one gateway cluster in Q4 2024',
                '荣耀如何在 2024 年第四季度实现单集群每秒 100 万次请求',
              )}</span
            >${icon('corner', 18)}</a
          ><a href="/blog/2023/06/02/lenovo-uses-apisix/"
            ><strong>Lenovo</strong
            ><span
              >${t(
                'How Lenovo combined decentralized gateways with a shared developer portal',
                '联想如何用统一开发者门户管理分布式网关（英文）',
              )}</span
            >${icon('corner', 18)}</a
          >
        </div>
      </div>
    </section>

    <section class="section alt ai-gateway" id="ai-gateway">
      <div class="container">
        <p class="badge">AI Gateway</p>
        <h2
          id="${t('the-same-gateway-now-for-your-llm-traffic', '同一个网关-现在服务你的-llm-流量')}"
        >
          ${t('The same gateway, now for your LLM traffic', '用同一个网关管理 API 和大模型流量')}
        </h2>
        <p class="sub">
          ${t(
            'Route requests to OpenAI, Anthropic and OpenAI-compatible endpoints. Reuse your API authentication and monitoring for model traffic.',
            '接入 OpenAI、Anthropic 和兼容 OpenAI 的模型服务，沿用现有 API 的认证与监控体系。',
          )}
        </p>
        <p class="chip-row">
          <span class="flow-step"
            ><span class="chip flow">${t('AI apps &amp; agents', 'AI 应用与智能体')}</span
            ><span class="arrow">→</span></span
          >
          <span class="flow-step"
            ><span class="chip flow strong">Apache APISIX</span><span class="arrow">→</span></span
          >
          <span class="chip">OpenAI</span><span class="chip">Anthropic</span
          ><span class="chip">AWS Bedrock</span><span class="chip">DeepSeek</span
          ><span class="chip">Ollama</span><span class="chip">${t('and more', '更多模型')}</span>
        </p>
        <div class="grid-3">
          <a class="card" href="${prefix}/docs/apisix/plugins/ai-proxy/"
            >${icon('ai', 24)}
            <h3>${t('Multi-LLM proxy', '多模型接入')}</h3>
            <p>
              ${t(
                'Connect cloud and self-hosted models through one gateway.',
                '通过一个网关连接云端和自托管模型。',
              )}
            </p></a
          ><a class="card" href="${prefix}/docs/apisix/plugins/ai-proxy-multi/"
            >${icon('routes', 24)}
            <h3>${t('LLM load balancing', '模型负载均衡')}</h3>
            <p>
              ${t(
                'Distribute traffic across providers and models for throughput and resilience.',
                '在多个提供商和模型之间分配请求。',
              )}
            </p></a
          ><a class="card" href="${prefix}/docs/apisix/plugins/ai-proxy-multi/"
            >${icon('layers', 24)}
            <h3>${t('Retry &amp; fallback', '重试与切换')}</h3>
            <p>
              ${t(
                'Choose which upstream failures trigger a retry or a switch to a backup model.',
                '指定哪些上游故障会触发重试或切换到备用模型。',
              )}
            </p></a
          ><a
            class="card"
            href="${prefix}/docs/apisix/plugins/ai-rate-limiting/#${t(
              'load-balance-and-rate-limit-by-consumers',
              '按消费者进行负载均衡和速率限制',
            )}"
            >${icon('shield', 24)}
            <h3>${t('Token rate limiting', '令牌限流')}</h3>
            <p>
              ${t(
                'Set a token allowance for each consumer and track provider-reported usage.',
                '按调用方设置令牌额度，根据模型返回的用量计数。',
              )}
            </p></a
          ><a class="card" href="${prefix}/docs/apisix/plugins/ai-prompt-guard/"
            >${icon('plugin', 24)}
            <h3>${t('Prompt security', '提示词防护')}</h3>
            <p>
              ${t(
                'Check prompts against allow and deny patterns before forwarding them to the model.',
                '在转发给模型之前，按允许和拒绝规则检查提示词。',
              )}
            </p></a
          ><a class="card" href="${prefix}/docs/apisix/plugins/ai-prompt-template/"
            >${icon('cube', 24)}
            <h3>${t('Prompt transformation', '提示词模板')}</h3>
            <p>
              ${t(
                'Apply predefined prompt templates before requests reach the configured LLM provider.',
                '自动为模型请求应用预设的提示词模板。',
              )}
            </p></a
          >
        </div>
        <p style="margin-top:2rem">
          <a class="cta-link" href="${prefix}/ai-gateway/"
            >${t('Explore the AI Gateway →', '了解 AI 网关 →')}</a
          >
        </p>
      </div>
    </section>

    <section class="section arch" id="architecture">
      <div class="container">
        <div>
          <p class="kicker">${t('Architecture', '架构')}</p>
          <h2
            id="${t('dynamic-by-design-built-on-nginx-and-etcd', '为动态而生-基于-nginx-与-etcd')}"
          >
            ${t(
              'How does APISIX update routes without a restart?',
              'APISIX 如何在不重启的情况下更新路由？',
            )}
          </h2>
          <p class="sub">
            ${t(
              'In a decoupled deployment, NGINX continues to handle connections while APISIX updates routing rules across the cluster.',
              '在分离部署模式下，APISIX 在线同步集群的路由规则，NGINX 持续处理连接。',
            )}
          </p>
        </div>
        <div class="update-flow">
          <ol>
            <li>
              ${t('Submit a route change through the Admin API.', '通过 Admin API 提交路由变更。')}
            </li>
            <li>
              ${t(
                'The control plane writes the new configuration to etcd.',
                '控制面将新配置写入 etcd。',
              )}
            </li>
            <li>
              ${t(
                'Data plane nodes pick up the change and update routes in memory.',
                '数据面节点监听变更，在内存中更新路由。',
              )}
            </li>
          </ol>
          <a class="more" href="${prefix}/docs/apisix/deployment-modes/"
            >${t('Compare deployment modes', '对比部署模式')}${icon('arrow', 16)}</a
          >
          <a class="more" href="/img/architecture.svg"
            >${t('View the full architecture diagram (SVG)', '查看完整架构图（英文 SVG）')}${icon(
              'arrow',
              16,
            )}</a
          >
        </div>
      </div>
    </section>

    <section class="section" id="why-apisix">
      <div class="container">
        <h2
          id="${t('building-for-large-scale-high-value-systems', '适用于超大规模-复杂的业务系统')}"
        >
          ${t('What can you extend with APISIX plugins?', 'APISIX 插件能扩展哪些能力？')}
        </h2>
        <p class="sub">
          ${t(
            'Authenticate requests on a route, set rate limits per consumer and trace calls to upstream services. Write custom plugins for your own policies.',
            '在路由上启用认证，按调用方设置限流策略，追踪对上游服务的请求。还可以编写自定义插件实现业务策略。',
          )}
        </p>
        <div class="why-block">
          <h3>${t('Explore the plugin catalog', '浏览插件中心')}</h3>
          <p>
            ${t(
              'Look up a plugin by name or filter by category to find configuration examples.',
              '按名称搜索或按类别筛选插件，查看参数说明和配置示例。',
            )}
          </p>
          <a class="cta-link" href="${prefix}/plugins/"
            >${t('Browse plugins →', '查看全部插件 →')}</a
          >
          <p>
            ${t(' Evaluating open-source options?   ', ' 正在评估开源方案？   ')}<a
              class="cta-link"
              href="${t(
                '/learning-center/open-source-api-gateway-comparison/',
                '/zh/comparisons/',
              )}"
              >${t(' Compare open source API gateways → ', ' 查看 API 网关对比与选型内容 → ')}</a
            >
          </p>
        </div>
        <div class="measures">
          <ul class="stat-row" role="list">
            <li class="stat">
              <strong>${counts.plugins}</strong>
              <span>${t('open-source plugins', '开源插件')}</span>
            </li>
            <li class="stat">
              <strong>${counts.ai}</strong><span>${t('AI plugins', 'AI 插件')}</span>
            </li>
            <li class="stat">
              <strong>3</strong><span>${t('deployment modes', '部署模式')}</span>
            </li>
            <li class="stat">
              <strong>Apache 2.0</strong><span>${t('license', '开源协议')}</span>
            </li>
          </ul>
          <p>
            ${t(
              'Compare throughput and latency with the same hardware, plugins and traffic profile. ',
              '在相同的硬件、插件和流量条件下比较吞吐量与延迟。 ',
            )}<a href="${comparison}#how-to-compare-performance"
              >${t('APISIX vs Kong performance testing ↗', 'APISIX 与 Kong 性能测试方法 ↗')}</a
            >
          </p>
        </div>
      </div>
    </section>

    <section class="section alt integrations">
      <div class="container">
        <h2 id="${t('integrates-with-your-stack', '与你的技术栈无缝集成')}">
          ${t('Integrates with your stack', '与你的技术栈无缝集成')}
        </h2>
        <p class="sub">
          ${t(
            'Connect APISIX to your observability, security, service discovery, and AI tools through 100+ plugins.',
            '通过 100+ 插件，将 APISIX 接入你的可观测、安全、服务发现与 AI 工具。',
          )}
        </p>
        <div class="chip-row logos">
          <a class="chip" href="${prefix}/docs/apisix/plugins/prometheus/" title="Prometheus">
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-prometheus.svg"
              width="30"
            />
            <span>Prometheus</span> </a
          ><a class="chip" href="${prefix}/integrations/grafana/" title="Grafana">
            <img alt="" height="30" loading="lazy" src="/img/integrations/grafana.svg" width="30" />
            <span>Grafana</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/datadog/" title="Datadog">
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-datadog.svg"
              width="30"
            />
            <span>Datadog</span> </a
          ><a
            class="chip"
            href="${prefix}/docs/apisix/plugins/opentelemetry/"
            title="OpenTelemetry"
          >
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/opentelemetry.svg"
              width="30"
            />
            <span>OpenTelemetry</span> </a
          ><a
            class="chip"
            href="${prefix}/docs/apisix/plugins/skywalking/"
            title="Apache SkyWalking"
          >
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-skywalking.svg"
              width="30"
            />
            <span>Apache SkyWalking</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/zipkin/" title="Zipkin">
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-zipkin.svg"
              width="30"
            />
            <span>Zipkin</span> </a
          ><a
            class="chip"
            href="${prefix}/docs/apisix/plugins/elasticsearch-logger/"
            title="Elasticsearch"
          >
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/elasticsearch.svg"
              width="30"
            />
            <span>Elasticsearch</span> </a
          ><a
            class="chip"
            href="${prefix}/docs/apisix/plugins/clickhouse-logger/"
            title="ClickHouse"
          >
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/clickhouse.svg"
              width="30"
            />
            <span>ClickHouse</span> </a
          ><a
            class="chip"
            href="${prefix}/docs/apisix/plugins/google-cloud-logging/"
            title="Google Cloud"
          >
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-google-cloud-logging.svg"
              width="30"
            />
            <span>Google Cloud</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/kafka-logger/" title="Apache Kafka">
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-kafka-logger.svg"
              width="30"
            />
            <span>Apache Kafka</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/grpc-transcode/" title="gRPC">
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-grpc-transcode.svg"
              width="30"
            />
            <span>gRPC</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/discovery/kubernetes/" title="Kubernetes">
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/kubernetes.svg"
              width="30"
            />
            <span>Kubernetes</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/discovery/consul/" title="Consul">
            <img alt="" height="30" loading="lazy" src="/img/integrations/consul.svg" width="30" />
            <span>Consul</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/architecture-design/apisix/" title="NGINX">
            <img alt="" height="30" loading="lazy" src="/img/integrations/nginx.svg" width="30" />
            <span>NGINX</span> </a
          ><a class="chip" href="${prefix}/integrations/redis/" title="Redis">
            <img alt="" height="30" loading="lazy" src="/img/integrations/redis.svg" width="30" />
            <span>Redis</span> </a
          ><a
            class="chip"
            href="${prefix}/docs/apisix/plugins/openid-connect/"
            title="OpenID Connect"
          >
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-openid-connect.svg"
              width="30"
            />
            <span>OpenID Connect</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/authz-keycloak/" title="Keycloak">
            <img
              alt=""
              height="30"
              loading="lazy"
              src="/img/integrations/icon-authz-keycloak.svg"
              width="30"
            />
            <span>Keycloak</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/authz-casbin/" title="Casbin">
            <img alt="" height="30" loading="lazy" src="/img/integrations/casbin.png" width="30" />
            <span>Casbin</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/terminology/secret/" title="HashiCorp Vault">
            <img alt="" height="30" loading="lazy" src="/img/integrations/vault.svg" width="30" />
            <span>HashiCorp Vault</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/ai-proxy/" title="OpenAI">
            <span>OpenAI</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/ai-proxy/" title="Anthropic">
            <span>Anthropic</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/ai-proxy/" title="AWS Bedrock">
            <span>AWS Bedrock</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/ai-proxy/" title="DeepSeek">
            <span>DeepSeek</span> </a
          ><a class="chip" href="${prefix}/docs/apisix/plugins/ai-proxy/" title="Ollama">
            <span>Ollama</span>
          </a>
        </div>
        <p style="margin-top:2rem">
          <a class="cta-link" href="${prefix}/integrations/"
            >${t('Explore integrations →', '浏览集成 →')}</a
          >
        </p>
      </div>
    </section>

    <section class="wrap section capabilities">
      <h2>${t('API gateway capabilities', 'API 网关核心能力')}</h2>
      <div class="pillar">
        <div>
          <p class="kicker">${t('Performance', '性能')}</p>
          <h3 id="${t('ultimate-performance', '极致的性能体验')}">
            ${t('Match routes quickly', '快速匹配路由')}
          </h3>
        </div>
        <p>
          ${t(
            'APISIX uses a radix tree to match requests to routes. An etcd watch keeps routing rules in sync across gateway nodes.',
            'APISIX 使用基数树匹配路由，通过监听 etcd 变更在网关节点之间同步规则。',
          )}
        </p>
        <a class="more" href="${prefix}/docs/apisix/router-radixtree/"
          >${t('Route matching', '路由匹配')}${icon('arrow', 16)}</a
        >
      </div>
      <div class="pillar">
        <div>
          <p class="kicker">${t('Security', '安全')}</p>
          <h3 id="${t('shield-against-the-malicious', '阻拦恶意程序')}">
            ${t('Control access to each API', '按 API 控制访问权限')}
          </h3>
        </div>
        <p>
          ${t(
            'Authenticate callers with API keys, JWTs or OpenID Connect. Use Keycloak for authorization and configure CORS for browser access.',
            '通过 API 密钥、JWT 或 OpenID Connect 验证调用方身份，使用 Keycloak 管理授权，并为浏览器访问配置 CORS。',
          )}
        </p>
        <a class="more" href="${prefix}/docs/apisix/plugins/openid-connect/"
          >OpenID Connect${icon('arrow', 16)}</a
        >
      </div>
      <div class="pillar">
        <div>
          <p class="kicker">${t('Extensibility', '可扩展性')}</p>
          <h3 id="${t('scales-with-your-users', '与用户一起扩容')}">
            ${t('Customize load balancing', '自定义负载均衡策略')}
          </h3>
        </div>
        <p>
          ${t(
            'Extend APISIX with custom plugins, match requests with your own routing logic and choose how to balance traffic across service instances.',
            '用自定义插件扩展网关能力，通过路由规则筛选请求，并选择适合服务的负载均衡算法。',
          )}
        </p>
        <a class="more" href="${prefix}/docs/apisix/terminology/upstream/"
          >${t('Upstreams', '上游配置')}${icon('arrow', 16)}</a
        >
      </div>
      <div class="pillar">
        <div>
          <p class="kicker">${t('Traffic management', '流量管理')}</p>
          <h3 id="${t('save-dev-time-design-what-matters', '热更新-节省开发时间')}">
            ${t('Update routing rules as traffic flows', '在线调整流量权重')}
          </h3>
        </div>
        <p>
          ${t(
            'Adjust traffic weights and reload plugins while APISIX serves requests. Health checks and circuit breakers help protect upstream services.',
            '在线调整流量权重、热加载插件。使用健康检查和服务熔断保护后端服务。',
          )}
        </p>
        <a class="more" href="${prefix}/docs/apisix/plugins/traffic-split/"
          >${t('Traffic splitting', '流量分配')}${icon('arrow', 16)}</a
        >
      </div>
      <div class="pillar">
        <div>
          <p class="kicker">${t('Multi-platform and protocol', '多平台、多协议')}</p>
          <h3 id="${t('create-once-run-anywhere', '一次创建-随处运行')}">
            ${t('Connect different protocols', '连接不同协议的服务')}
          </h3>
        </div>
        <p>
          ${t(
            'Apache APISIX can run on bare metal or Kubernetes, giving teams deployment flexibility across infrastructure environments. It supports HTTP-to-gRPC transcoding, WebSocket, gRPC, Dubbo, MQTT proxy, and ARM64.',
            'Apache APISIX 可运行于裸机和 Kubernetes，为团队在不同基础设施环境中部署网关提供灵活性。它支持 HTTP 到 gRPC 转换、WebSocket、gRPC、Dubbo、MQTT 代理和 ARM64。',
          )}
        </p>
        <a class="more" href="${prefix}/docs/apisix/plugins/grpc-transcode/"
          >${t('gRPC transcoding', 'gRPC 转码')}${icon('arrow', 16)}</a
        >
      </div>
    </section>

    <section class="section" id="start">
      <h2 class="visually-hidden" id="${t('get-started-with-apache-apisix', '快速开始')}">
        ${t('Get started with Apache APISIX', '快速开始')}
      </h2>
      <div class="container grid-3 pathways">
        <a class="card" href="${prefix}/api-gateway/#case-rollout"
          >${icon('routes', 24)}
          <h3>${t('Try a canary release', '体验灰度发布')}</h3>
          <p>
            ${t(
              'Start with 10% of traffic on a new version and adjust the split between releases.',
              '先让新版本接收 10% 的流量，再调整两个版本之间的流量权重。',
            )}
          </p>
          <p class="card-link">${t('Adjust the traffic split →', '调整流量比例 →')}</p></a
        ><a
          class="card"
          href="${t('/learning-center/what-is-an-api-gateway/', '/zh/learning-center/')}"
          >${icon('book', 24)}
          <h3>${t('Understand API gateways', '学习核心概念')}</h3>
          <p>
            ${t(
              'Learn how an API gateway routes, secures, and observes traffic, and where Apache APISIX fits.',
              'API 网关、AI 网关、限流限速、mTLS、Kubernetes 等。',
            )}
          </p>
          <p class="card-link">${t('Read the API gateway guide →', '进入学习中心 →')}</p></a
        ><a class="card" href="${prefix}/blog/tags/case-studies/"
          >${icon('people', 24)}
          <h3>${t('Case studies', '用户案例')}</h3>
          <p>
            ${t(
              'See how teams run Apache APISIX in production at scale.',
              '看看各团队如何在生产环境大规模运行 Apache APISIX。',
            )}
          </p>
          <p class="card-link">${t('Read case studies →', '阅读用户案例 →')}</p></a
        >
      </div>
    </section>

    <section class="wrap section questions" id="common-questions">
      <div>
        <span class="kicker">FAQ</span>
        <h2 id="${t('frequently-asked-questions', '常见问题')}">
          ${t('Frequently asked questions', '常见问题')}
        </h2>
      </div>
      <div class="answers">
        <details>
          <summary>
            ${t('What is Apache APISIX?', 'Apache APISIX 是什么？')}${icon('chevron', 18)}
          </summary>
          <p>
            ${t(
              'Apache APISIX is an open source API gateway and AI gateway. It matches incoming requests to routes, applies configured plugins and forwards traffic to upstream services. See the ',
              'Apache APISIX 是开源 API 网关和 AI 网关。它根据路由匹配请求、执行配置的插件并将流量转发到上游服务。参阅',
            )}<a href="${prefix}/docs/apisix/architecture-design/apisix/"
              >${t('request lifecycle', '网关架构')}</a
            >${t('.', '。')}
          </p>
        </details>
        <details>
          <summary>
            ${t(
              'Can the same gateway handle APIs and LLMs?',
              '能否同时代理普通 API 和模型请求？',
            )}${icon('chevron', 18)}
          </summary>
          <p>
            ${t(
              'Yes. Use regular routes for your services and ',
              '可以。业务服务通过常规路由访问，模型请求使用 ',
            )}<a href="${prefix}/ai-gateway/">${t('AI Gateway plugins', 'AI 网关插件')}</a>${t(
              ' for model requests. Configure provider access, routing and token limits per use case.',
              '配置供应商、路由和令牌限额。',
            )}
          </p>
        </details>
        <details>
          <summary>
            ${t('Does APISIX require etcd?', 'APISIX 必须使用 etcd 吗？')}${icon('chevron', 18)}
          </summary>
          <p>
            ${t(
              'No. Traditional and decoupled deployments use etcd. In ',
              '不一定。传统部署和分离部署使用 etcd。',
            )}<a href="${prefix}/docs/apisix/deployment-modes/#standalone"
              >${t('standalone mode', '独立模式')}</a
            >${t(
              ', APISIX can load local YAML or JSON files or receive the full configuration through the Standalone Admin API. Both options work without etcd.',
              '无需 etcd，既可从本地 YAML 或 JSON 文件读取配置，也可通过 Standalone Admin API 接收全量配置。',
            )}
          </p>
        </details>
        <details>
          <summary>
            ${t('How can I try APISIX locally?', '如何在本地试用？')}${icon('chevron', 18)}
          </summary>
          <p>
            ${t('Follow the ', '按照')}<a href="${prefix}/docs/apisix/getting-started/README/"
              >${t('Docker quickstart', '快速入门')}</a
            >${t(
              '. Create a route through the Admin API on port 9180 and send a request through port 9080.',
              '启动网关，通过 9180 端口的 Admin API 创建路由，再向 9080 端口发送请求。',
            )}
          </p>
        </details>
      </div>
    </section>

    <section class="section alt endcta">
      <div class="container" style="text-align:center">
        <div aria-hidden="true" class="rocket">🚀</div>
        <h2 id="${t('try-apache-apisix-today', '即刻体验-apache-apisix')}">
          ${t('Try ', '即刻体验 ')}<span class="brand-mark">Apache APISIX</span>${t(
            ' today.',
            '。',
          )}
        </h2>
        <p style="margin-top:1.25rem">
          <a class="btn red" href="${prefix}/docs/apisix/getting-started/README/"
            >${t('Getting Started', '快速开始')}${icon('arrow', 18)}</a
          >
        </p>
      </div>
    </section>`;
  return { title, description, content };
}
