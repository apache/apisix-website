import { icon, artwork, finish } from './components.mjs';

export default function page({ t, prefix }) {
  const title = t(
    'APISIX vs Kong · API Gateway Comparison | Apache APISIX',
    'APISIX vs Kong 开源 API 网关对比与迁移 | Apache APISIX',
  );
  const description = t(
    'Compare Apache APISIX and Kong API Gateway plugins, licensing, deployment and performance. See which plugins are open source and how to migrate to APISIX.',
    '对比 APISIX 与 Kong API 网关的开源插件、授权方式和配置更新机制，了解身份认证、灰度发布与令牌限额，并查看性能测试方法和迁移步骤。',
  );
  const content = /* HTML */ `<section class="opening">
      <div class="wrap front">
        <div class="position">
          <a class="kicker" href="${prefix}/comparisons/"
            >${t('API gateway comparison', 'API 网关对比')}</a
          >
          <h1>APISIX <em>vs</em> Kong</h1>
          <p class="pitch">
            ${t(
              'Apache APISIX includes open source plugins for OpenID Connect, request validation, Open Policy Agent authorization and weighted traffic splitting. Kong marks the four corresponding plugins as “Enterprise only”.',
              'Apache APISIX 开源版提供 OpenID Connect 身份认证、请求校验、OPA 授权和灰度分流。Kong 将对应的四个官方插件列为企业版专属。',
            )}
          </p>
          <div class="buttons">
            <a class="btn red" href="#apisix-vs-kong-at-a-glance"
              >${t('Compare plugins', '对比插件')}${icon('down', 18)}</a
            ><a class="btn line" href="#migration-considerations"
              >${t('Migrate from Kong', '从 Kong 迁移')}${icon('arrow', 17)}</a
            >
          </div>
        </div>
        <div
          aria-label="${t('Explore APISIX plugins', '探索 APISIX 插件')}"
          class="tower"
          role="group"
        >
          ${artwork('machine')}<a data-policy="0" href="#openid-connect" style="top:17.292%"
            >${icon('key', 19)}<span>${t('OpenID Connect', '身份认证')}</span>${icon(
              'corner',
              15,
            )}</a
          ><a data-policy="1" href="#request-validation" style="top:38.125%"
            >${icon('rules', 19)}<span>${t('Request validation', '请求校验')}</span>${icon(
              'corner',
              15,
            )}</a
          ><a data-policy="2" href="#opa" style="top:58.958%"
            >${icon('lock', 19)}<span>${t('OPA authorization', 'OPA 授权')}</span>${icon(
              'corner',
              15,
            )}</a
          ><a data-policy="3" href="#traffic-split" style="top:79.792%"
            >${icon('route', 19)}<span>${t('Traffic splitting', '灰度分流')}</span>${icon(
              'corner',
              15,
            )}</a
          >
        </div>
      </div>
    </section>

    <section class="matrix wrap" id="apisix-vs-kong-at-a-glance">
      <div class="lead-in">
        <div>
          <span class="kicker">${t('Plugin licensing', '插件授权')}</span>
          <h2>${t('Which plugins are open source?', '哪些插件开源可用？')}</h2>
        </div>
        <p>
          ${t(
            'APISIX 3.21.0 includes all six plugins under Apache 2.0. Explore each use case to see how it applies to an orders API.',
            'APISIX 3.21.0 在 Apache 2.0 许可下提供以下六个插件。展开使用场景，看看它们如何用于订单 API。',
          )}
        </p>
      </div>
      <table id="policies">
        <caption class="sr">
          ${t(
            'Apache APISIX 3.21.0 and Kong Gateway plugin availability',
            'Apache APISIX 3.21.0 与 Kong Gateway 官方插件授权对比',
          )}
        </caption>
        <thead>
          <tr>
            <th scope="col">${t('Use case', '使用场景')}</th>
            <th id="apache-apisix" scope="col">
              <img alt="" height="19" src="/assets/apisix.svg" width="23" />Apache APISIX
            </th>
            <th id="kong" scope="col">Kong Gateway</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              <details class="use" id="openid-connect">
                <summary>
                  ${icon('key', 20)}<span>${t('User authentication', '用户身份认证')}</span>${icon(
                    'plus',
                    16,
                  )}
                </summary>
                <p>
                  ${t(
                    'Sign shoppers in through an OpenID Connect provider and check access to the orders API.',
                    '接入 OpenID Connect 身份提供商，在网关验证访问订单 API 的用户身份。',
                  )}
                </p>
              </details>
            </th>
            <td>
              <a href="${prefix}/docs/apisix/plugins/openid-connect/"
                >openid-connect${icon('corner', 14)}</a
              ><span class="tier">${icon('check', 15)}${t('Open source', '开源')}</span>
            </td>
            <td>
              <a href="https://developer.konghq.com/plugins/openid-connect/"
                >OpenID Connect${icon('corner', 14)}</a
              ><span class="tier">${t('Enterprise only', '企业版')}</span>
            </td>
          </tr>
          <tr>
            <th scope="row">
              <details class="use" id="request-validation">
                <summary>
                  ${icon('rules', 20)}<span>${t('Request validation', '请求校验')}</span>${icon(
                    'plus',
                    16,
                  )}
                </summary>
                <p>
                  ${t(
                    'Require a product ID and a positive quantity before a new order reaches the backend.',
                    '订单进入后端前，在网关检查商品编号是否存在、数量是否大于零。',
                  )}
                </p>
              </details>
            </th>
            <td>
              <a href="${prefix}/docs/apisix/plugins/request-validation/"
                >request-validation${icon('corner', 14)}</a
              ><span class="tier">${icon('check', 15)}${t('Open source', '开源')}</span>
            </td>
            <td>
              <a href="https://developer.konghq.com/plugins/request-validator/"
                >Request Validator${icon('corner', 14)}</a
              ><span class="tier">${t('Enterprise only', '企业版')}</span>
            </td>
          </tr>
          <tr>
            <th scope="row">
              <details class="use" id="opa">
                <summary>
                  ${icon('lock', 20)}<span>${t(
                    'Policy checks with OPA',
                    'OPA 策略授权',
                  )}</span>${icon('plus', 16)}
                </summary>
                <p>
                  ${t(
                    'Ask Open Policy Agent whether the caller can approve an order for this store.',
                    '将调用方与门店信息交给 Open Policy Agent，判断用户能否审批这家门店的订单。',
                  )}
                </p>
              </details>
            </th>
            <td>
              <a href="${prefix}/docs/apisix/plugins/opa/">opa${icon('corner', 14)}</a
              ><span class="tier">${icon('check', 15)}${t('Open source', '开源')}</span>
            </td>
            <td>
              <a href="https://developer.konghq.com/plugins/opa/">OPA${icon('corner', 14)}</a
              ><span class="tier">${t('Enterprise only', '企业版')}</span>
            </td>
          </tr>
          <tr>
            <th scope="row">
              <details class="use" id="traffic-split">
                <summary>
                  ${icon('route', 20)}<span>${t('Canary releases', '灰度发布')}</span>${icon(
                    'plus',
                    16,
                  )}
                </summary>
                <p>
                  ${t(
                    'Send a 10% target share of matching orders to v2. Increase its weight as the new service rolls out.',
                    '将新版本的目标流量占比设为 10%，再调整权重，逐步把订单请求切到 v2。',
                  )}
                </p>
              </details>
            </th>
            <td>
              <a href="${prefix}/docs/apisix/plugins/traffic-split/"
                >traffic-split${icon('corner', 14)}</a
              ><span class="tier">${icon('check', 15)}${t('Open source', '开源')}</span>
            </td>
            <td>
              <a href="https://developer.konghq.com/plugins/canary/"
                >Canary Release${icon('corner', 14)}</a
              ><span class="tier">${t('Enterprise only', '企业版')}</span>
            </td>
          </tr>
          <tr>
            <th scope="row">
              <details class="use" id="ai-rate-limiting">
                <summary>
                  ${icon('quota', 20)}<span>${t('LLM token limits', '大模型令牌限额')}</span>${icon(
                    'plus',
                    16,
                  )}
                </summary>
                <p>
                  ${t(
                    'Give each consumer a token allowance for the assistant that answers order questions.',
                    '为订单查询助手的不同调用方分配独立的模型令牌额度。',
                  )}
                </p>
              </details>
            </th>
            <td>
              <a href="${prefix}/docs/apisix/plugins/ai-rate-limiting/"
                >ai-rate-limiting${icon('corner', 14)}</a
              ><span class="tier">${icon('check', 15)}${t('Open source', '开源')}</span>
            </td>
            <td>
              <a href="https://developer.konghq.com/plugins/ai-rate-limiting-advanced/"
                >AI Rate Limiting Advanced${icon('corner', 14)}</a
              ><span class="tier">${t('AI license required', '需 AI 授权')}</span>
            </td>
          </tr>
          <tr>
            <th scope="row">
              <details class="use" id="grpc-transcode">
                <summary>
                  ${icon('stream', 20)}<span>${t('HTTP to gRPC', 'HTTP 转 gRPC')}</span>${icon(
                    'plus',
                    16,
                  )}
                </summary>
                <p>
                  ${t(
                    'Keep the existing HTTP interface for shoppers as the orders service moves to gRPC.',
                    '订单后端改用 gRPC 时，客户端可以保留现有 HTTP 接口。',
                  )}
                </p>
              </details>
            </th>
            <td>
              <a href="${prefix}/docs/apisix/plugins/grpc-transcode/"
                >grpc-transcode${icon('corner', 14)}</a
              ><span class="tier">${icon('check', 15)}${t('Open source', '开源')}</span>
            </td>
            <td>
              <a href="https://developer.konghq.com/plugins/grpc-gateway/"
                >gRPC-Gateway${icon('corner', 14)}</a
              ><span class="tier">${t('Open source', '开源')}</span>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="catalog">
        <span>${t('Plugin catalogs', '插件目录')}</span
        ><a href="https://github.com/apache/apisix/blob/3.21.0/apisix/cli/config.lua#L209-L270"
          >APISIX 3.21.0 ${icon('corner', 14)}</a
        ><a href="https://github.com/apache/apisix/blob/3.21.0/LICENSE"
          >Apache 2.0 ${icon('corner', 14)}</a
        ><a href="https://developer.konghq.com/plugins/">Kong Plugin Hub ${icon('corner', 14)}</a
        ><a href="${prefix}/plugins/"
          >${t('Explore 120 APISIX plugins', '浏览 120 个 APISIX 插件')}${icon('arrow', 16)}</a
        >
      </div>
    </section>

    <section class="reuse" id="architecture-and-configuration">
      <div class="wrap stage" id="route-change">
        <div class="choices">
          <p class="kicker">${t('Architecture and configuration', '架构与配置')}</p>
          <h2 id="configuration-propagation">
            ${t('How does a route change go live?', '一次路由变更，怎样在集群生效？')}
          </h2>
          <p class="setup" id="operational-tradeoffs">
            ${t(
              'Move the orders API to v2. Choose a deployment model to follow the change from configuration to traffic.',
              '订单服务升级到 v2。切换部署方式，看看两个网关如何把变更传递到各个节点。',
            )}
          </p>
          <div
            aria-label="${t('Deployment mode', '部署模式')}"
            class="case-buttons"
            id="configuration-dependencies"
            role="group"
          >
            <button
              aria-controls="mode-cluster"
              aria-pressed="true"
              data-view="cluster"
              type="button"
            >
              ${icon('database', 21)}${t('Cluster updates', '集群动态更新')}${icon('arrow', 18)}</button
            ><button aria-controls="mode-file" aria-pressed="false" data-view="file" type="button">
              ${icon('folder', 21)}${t('File-based deployments', '文件驱动部署')}${icon(
                'arrow',
                18,
              )}</button
            ><button
              aria-controls="mode-planes"
              aria-pressed="false"
              data-view="planes"
              type="button"
            >
              ${icon('productLayers', 21)}${t(
                'Separate control and traffic',
                '控制面与数据面分离',
              )}${icon('arrow', 18)}
            </button>
          </div>
        </div>
        <div class="scenes">
          <article class="scene" id="mode-cluster">
            <h3>${t('A new backend for /orders', '为 /orders 切换后端')}</h3>
            <div class="delivery">
              <a
                href="https://github.com/apache/apisix/blob/3.21.0/apisix/core/config_etcd.lua#L198-L207"
                >Apache APISIX${icon('corner', 15)}</a
              >
              <div aria-hidden="true" class="pipeline">
                <span>Admin API</span><i></i><span>etcd watch</span><i></i
                ><span>${t('Gateways', '网关集群')}</span>
              </div>
              <p>
                ${t(
                  'Change the upstream once. In traditional mode, APISIX nodes watch etcd and apply the new route in memory while workers serve traffic.',
                  '传统模式下，通过 Admin API 修改上游后，各 APISIX 节点通过 etcd Watch 接收变更。工作进程在内存中更新路由，持续处理请求。',
                )}
              </p>
            </div>
            <div class="delivery">
              <a href="https://developer.konghq.com/gateway/traditional-mode/"
                >Kong Gateway${icon('corner', 15)}</a
              >
              <div aria-hidden="true" class="pipeline">
                <span>Admin API</span><i></i><span>PostgreSQL</span><i></i
                ><span>${t('Gateways', '网关集群')}</span>
              </div>
              <p>
                ${t(
                  'In traditional mode, Kong stores the change in PostgreSQL. Other nodes poll the database on a configured interval and refresh affected cache entries.',
                  '传统模式将变更写入 PostgreSQL。其他 Kong 节点按设定的间隔轮询数据库，刷新受影响的缓存。',
                )}
              </p>
            </div>
          </article>
          <article class="scene" id="mode-file">
            <h3>${t('Ship the change as a file', '用文件发布路由变更')}</h3>
            <div class="delivery">
              <a href="${prefix}/docs/apisix/deployment-modes/#standalone"
                >Apache APISIX${icon('corner', 15)}</a
              >
              <div aria-hidden="true" class="pipeline">
                <span>YAML / JSON</span><i></i><span>${t('File watch', '文件检测')}</span><i></i
                ><span>${t('Live route', '路由更新')}</span>
              </div>
              <p>
                ${t(
                  'Deliver the new configuration to each APISIX node. Standalone mode checks the local file every second by default and loads the change in place.',
                  '将配置文件分发到各节点。APISIX 独立模式默认每秒检查一次本地 YAML 或 JSON 文件，检测到变更后原地加载。',
                )}
              </p>
            </div>
            <div class="delivery">
              <a href="https://developer.konghq.com/gateway/db-less-mode/"
                >Kong Gateway${icon('corner', 15)}</a
              >
              <div aria-hidden="true" class="pipeline">
                <span>YAML / JSON</span><i></i><span>/config</span><i></i
                ><span>${t('Live route', '路由更新')}</span>
              </div>
              <p>
                ${t(
                  'Kong DB-less nodes load a declarative document at startup. For a live change, send the complete configuration to each node’s /config endpoint.',
                  'Kong DB-less 模式在启动时加载声明式配置。运行时更新可将完整配置提交到每个节点的 /config 接口。',
                )}
              </p>
            </div>
          </article>
          <article class="scene" id="mode-planes">
            <h3>${t('Manage routes across data planes', '统一管理多个数据面')}</h3>
            <div class="delivery">
              <a href="${prefix}/docs/apisix/deployment-modes/#decoupled"
                >Apache APISIX${icon('corner', 15)}</a
              >
              <div aria-hidden="true" class="pipeline">
                <span>${t('Control plane', '控制面')}</span><i></i><span>etcd</span><i></i
                ><span>${t('Data planes', '数据面')}</span>
              </div>
              <p>
                ${t(
                  'In decoupled mode, the APISIX control plane writes configuration to etcd. Data plane instances watch that store and serve API traffic.',
                  'APISIX 分离模式下，控制面把配置写入 etcd。数据面实例监听配置变更，负责转发 API 请求。',
                )}
              </p>
            </div>
            <div class="delivery">
              <a href="https://developer.konghq.com/gateway/hybrid-mode/"
                >Kong Gateway${icon('corner', 15)}</a
              >
              <div aria-hidden="true" class="pipeline">
                <span>${t('Control plane', '控制面')}</span><i></i
                ><span>${t('Config push', '配置推送')}</span><i></i
                ><span>${t('Data planes', '数据面')}</span>
              </div>
              <p>
                ${t(
                  'In self-managed hybrid mode, the Kong control plane manages the database and pushes configuration to connected data planes. Each data plane caches its configuration.',
                  'Kong 自托管混合模式由控制面连接数据库，并向已连接的数据面推送配置。各数据面在本地缓存配置。',
                )}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="platform wrap">
      <div class="centerpiece">
        <p class="kicker">${t('Extensibility', '扩展与集成')}</p>
        <h2>${t('How do the gateways fit your stack?', '如何接入现有技术栈？')}</h2>
      </div>
      <div class="trio">
        <article id="plugins-and-extensibility">
          <img alt="" height="134" loading="lazy" src="/marketing/labs/kube-crd.svg" width="320" />
          <h3>${t('Plugin development', '自定义插件')}</h3>
          <div>
            <a href="${prefix}/docs/apisix/plugin-develop/">APISIX${icon('corner', 13)}</a>
            <p>
              ${t(
                'Write Lua plugins or use runners for Java, Go and Python. Each runner executes in its own process.',
                '用 Lua 编写插件，也可通过独立进程运行 Java、Go 和 Python 插件。',
              )}
            </p>
          </div>
          <div>
            <a href="https://developer.konghq.com/custom-plugins/">Kong${icon('corner', 13)}</a>
            <p>
              ${t(
                'Develop plugins with Lua, Go, Python or JavaScript using Kong’s plugin development kits.',
                '用 Kong 插件开发套件编写 Lua、Go、Python 或 JavaScript 插件。',
              )}
            </p>
          </div>
        </article>
        <article id="protocol-support">
          <img
            alt=""
            height="134"
            loading="lazy"
            src="/marketing/labs/api-protocol.svg"
            width="320"
          />
          <h3>${t('Protocols', '多协议代理')}</h3>
          <div>
            <a href="${prefix}/docs/apisix/plugins/mqtt-proxy/">APISIX${icon('corner', 13)}</a>
            <p>
              ${t(
                'Route HTTP, gRPC, WebSocket, TCP and UDP. Use mqtt-proxy to balance MQTT connections.',
                '代理 HTTP、gRPC、WebSocket、TCP 和 UDP，通过 mqtt-proxy 为 MQTT 连接做负载均衡。',
              )}
            </p>
          </div>
          <div>
            <a href="https://developer.konghq.com/gateway/traffic-control/proxying/"
              >Kong${icon('corner', 13)}</a
            >
            <p>
              ${t(
                'Route HTTP, gRPC and TCP traffic. Use HTTP routes for WebSocket connections or WS routes for message processing.',
                '代理 HTTP、gRPC 和 TCP 流量。WebSocket 连接可复用 HTTP 路由，消息处理可使用 WS 路由。',
              )}
            </p>
          </div>
        </article>
        <article id="kubernetes-integration">
          <img
            alt=""
            height="134"
            loading="lazy"
            src="/marketing/labs/kubernetes.svg"
            width="320"
          />
          <h3>${t('Kubernetes routing', 'Kubernetes 路由')}</h3>
          <div>
            <a href="${prefix}/ingress-controller/">APISIX${icon('corner', 13)}</a>
            <p>
              ${t(
                'Use Ingress, Gateway API or ApisixRoute. Share plugin settings across routes with ApisixPluginConfig.',
                '使用 Ingress、Gateway API 或 ApisixRoute，通过 ApisixPluginConfig 在多条路由间复用插件配置。',
              )}
            </p>
          </div>
          <div>
            <a href="https://developer.konghq.com/kubernetes-ingress-controller/"
              >Kong${icon('corner', 13)}</a
            >
            <p>
              ${t(
                'Kong Ingress Controller translates Ingress, HTTPRoute and Kong custom resources into gateway configuration.',
                'Kong Ingress Controller 将 Ingress、HTTPRoute 和 Kong 自定义资源转换成网关配置。',
              )}
            </p>
          </div>
        </article>
      </div>
    </section>

    <section class="proof" id="how-to-compare-performance">
      <div class="wrap">
        <div class="number">
          <p class="kicker">${t('APISIX in production', 'APISIX 生产实践')}</p>
          <strong>1M <em>QPS</em></strong>
          <p>
            ${t(
              'HONOR reached one million queries per second on a single cluster of its customized APISIX gateway in Q4 2024.',
              '2024 年第四季度，荣耀基于 APISIX 定制的网关在单个生产集群达到每秒 100 万次查询。',
            )}
          </p>
          <a href="${prefix}/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/"
            >${t('Read the HONOR case study', '阅读荣耀实践案例')}${icon('corner', 15)}</a
          >
        </div>
        <div>
          <h2>
            ${t(
              'How do APISIX and Kong compare on performance?',
              '怎样对比 APISIX 与 Kong 的性能？',
            )}
          </h2>
          <p>
            ${t(
              'Replay the same orders workload on both gateways. Match CPU, memory, TLS, concurrency and payload size. Start with routing, then enable authentication, rate limiting and tracing.',
              '在两个网关上回放相同的订单请求。保持 CPU、内存、TLS、并发数和报文大小一致。先测纯路由，再加入认证、限流与链路追踪。',
            )}
          </p>
          <p>
            ${t(
              'After warm-up, compare throughput, errors and p50, p95 and p99 latency. Time how long a route change takes to reach every node.',
              '预热后记录吞吐量、错误率和 p50、p95、p99 延迟，再记录一次路由变更覆盖全部节点的时间。',
            )}
          </p>
          <div class="bench-links">
            <a href="${prefix}/docs/apisix/benchmark/"
              >${t('APISIX benchmark', 'APISIX 基准测试')}${icon('corner', 14)}</a
            ><a href="https://developer.konghq.com/gateway/performance/benchmarks/"
              >${t('Kong benchmark', 'Kong 基准测试')}${icon('corner', 14)}</a
            >
          </div>
        </div>
      </div>
    </section>

    <section class="move wrap" id="migration-considerations">
      <div>
        <p class="kicker">${t('Migration guide', '迁移指南')}</p>
        <h2>
          ${t(
            'Move from Kong to APISIX, one route at a time.',
            '从 Kong 迁移到 APISIX，从一条路由开始。',
          )}
        </h2>
        <a href="${prefix}/docs/apisix/getting-started/configure-routes/"
          >${t('Create an APISIX route', '创建第一条 APISIX 路由')}${icon('arrow', 17)}</a
        >
      </div>
      <div class="steps">
        <details open>
          <summary>
            <span>01</span>${t('Map one API and its policies', '梳理一条 API 及其策略')}${icon(
              'plus',
              19,
            )}
          </summary>
          <p>
            ${t(
              'Start with /orders. Map the Kong Route to an APISIX Route and the service destination to an Upstream. Match hosts, paths, methods and rewrite rules. Inventory consumers, credentials, certificates and plugins.',
              '从 /orders 开始，将 Kong Route 匹配条件映射到 APISIX Route，把服务目标映射到 Upstream。核对域名、路径、方法和重写规则，列出调用方、凭据、证书和插件。',
            )}
          </p>
        </details>
        <details>
          <summary>
            <span>02</span>${t('Replay requests in parallel', '并行验证请求')}${icon('plus', 19)}
          </summary>
          <p>
            ${t(
              'Run APISIX alongside Kong. Replay test orders against isolated backends and compare status codes, responses, logs and traces. Exercise invalid credentials, retries, timeouts, rate limits and upstream failure.',
              '并行运行两套网关。向隔离的后端回放测试订单，核对状态码、响应、日志和链路。覆盖凭据失效、重试、超时、限流和上游故障等场景。',
            )}
          </p>
        </details>
        <details>
          <summary>
            <span>03</span>${t('Shift traffic in stages', '分批切换流量')}${icon('plus', 19)}
          </summary>
          <p>
            ${t(
              'Use the load balancer in front of both gateways to send a small share to APISIX. Increase the share as latency and error rates meet your targets. Keep the previous pool available for rollback.',
              '在两套网关前的负载均衡器上，先把少量请求交给 APISIX。延迟和错误率达到目标后再逐步放量，保留原有后端池作为回退路径。',
            )}
          </p>
        </details>
      </div>
    </section>

    <section class="wrap questions-v4" id="compare-faq">
      <div class="reference-group">
        <div>
          <p class="kicker">${t('APISIX vs Kong', '网关选型')}</p>
          <h2 id="make-the-decision-with-your-own-requirements">
            ${t('Frequently asked questions', '常见问题')}
          </h2>
        </div>
        <div class="reading">
          <div class="answers">
            <details id="when-apisix-may-be-a-better-fit">
              <summary>
                ${t('When should I choose APISIX over Kong?', '什么场景适合选择 APISIX？')}${icon(
                  'down',
                  17,
                )}
              </summary>
              <p>
                ${t(
                  'Choose Apache APISIX for an Apache-governed gateway with OpenID Connect, OPA and traffic splitting in its open source distribution. Teams that release often can update routes and plugin policies while the gateway serves requests.',
                  '团队希望通过开源网关统一身份认证、OPA 授权和灰度分流时，可以选择 Apache 软件基金会旗下的 APISIX。发布频繁的团队还能在线更新路由和插件策略。',
                )}
              </p>
              <a class="text-link" href="${prefix}/api-gateway/"
                >${t('Explore APISIX API Gateway →', '了解 APISIX API 网关 →')}</a
              >
            </details>
            <details id="when-kong-may-be-a-better-fit">
              <summary>
                ${t(
                  'How does Kong fit an existing platform?',
                  '已有 Kong 的平台可以沿用哪些能力？',
                )}${icon('down', 17)}
              </summary>
              <p>
                ${t(
                  'Teams running Kong can build on existing Services, Routes, plugin configurations and release tools. Kong Konnect also offers a managed control plane for teams that want to delegate its operation.',
                  '已使用 Kong 的团队可复用现有的 Service、Route、插件配置和发布工具。需要托管控制面的团队也可使用 Kong Konnect。',
                )}
              </p>
              <a
                class="text-link"
                href="https://developer.konghq.com/gateway/deployment-topologies/"
                >${t('Kong deployment options →', 'Kong 部署方式 →')}</a
              >
            </details>
            <details id="standalone">
              <summary>
                ${t('Can I run Apache APISIX without etcd?', '如何用本地文件运行 APISIX？')}${icon(
                  'down',
                  17,
                )}
              </summary>
              <p>
                ${t(
                  'Yes. In file-driven Standalone mode, APISIX reads a complete local YAML or JSON file. Distribute the file to each node and end YAML configurations with #END. For centralized updates, use etcd with a backup and recovery plan.',
                  'APISIX 文件驱动的独立模式从本地读取完整的 YAML 或 JSON 配置。将文件分发到各个节点，YAML 配置以 #END 结尾。需要集中管理时，可选择 etcd 并安排备份与恢复。',
                )}
              </p>
              <a class="text-link" href="${prefix}/docs/apisix/deployment-modes/"
                >${t('APISIX deployment modes →', 'APISIX 部署模式 →')}</a
              >
            </details>
            <details id="kubernetes">
              <summary>
                ${t(
                  'Can I keep using Kubernetes Gateway API?',
                  '迁移后能继续用 Kubernetes Gateway API 吗？',
                )}${icon('down', 17)}
              </summary>
              <p>
                ${t(
                  'Both controllers support HTTPRoute. For APISIX, bind it to a Gateway and route to the same Kubernetes Service. Map controller-specific annotations and plugin references to the APISIX resources.',
                  '两款控制器都支持 HTTPRoute。在 APISIX 中将它绑定到 Gateway，继续引用原有的 Kubernetes Service。将控制器专属注解与插件引用映射为对应的 APISIX 资源。',
                )}
              </p>
              <a class="text-link" href="${prefix}/docs/ingress-controller/concepts/gateway-api/"
                >${t('Gateway API support matrix →', 'Gateway API 支持清单 →')}</a
              >
            </details>
            <details id="configuration-mapping">
              <summary>
                ${t(
                  'How do I convert a Kong configuration to APISIX?',
                  '如何把 Kong 配置转换成 APISIX 配置？',
                )}${icon('down', 17)}
              </summary>
              <p>
                ${t(
                  'Map Kong Services and Routes to APISIX routing and upstream resources. Translate the plugin settings and consumer credentials to the APISIX schemas. Use the embedded Dashboard or Admin API to manage the result.',
                  '将 Kong 的 Service 和 Route 映射到 APISIX 的路由与上游资源，再按 APISIX 的字段定义转换插件设置与调用方凭据。可通过内嵌 Dashboard 或 Admin API 管理配置。',
                )}
              </p>
              <a class="text-link" href="${prefix}/docs/apisix/dashboard/"
                >${t('APISIX Dashboard →', 'APISIX 控制台 →')}</a
              >
            </details>
          </div>
        </div>
      </div>
    </section>

    <div class="wrap related" id="related-articles">
      <a href="${prefix}/comparisons/">${t('All comparisons', '全部对比')}${icon('arrow', 15)}</a
      ><a href="/learning-center/open-source-api-gateway-comparison/"
        >${t('Open source gateways', '开源网关选型（英文）')}${icon('arrow', 15)}</a
      ><a href="/learning-center/apisix-vs-nginx/"
        >APISIX vs NGINX${t('', '（英文）')}${icon('arrow', 15)}</a
      ><a href="/learning-center/apisix-vs-envoy/"
        >APISIX vs Envoy${t('', '（英文）')}${icon('arrow', 15)}</a
      >
    </div>

    ${finish(
      t('Run your first API on APISIX.', '用 APISIX 接入第一个 API。'),
      t('/api-gateway/', '/zh/api-gateway/'),
      t('Explore API Gateway', '体验 API 网关'),
      t('/docs/apisix/getting-started/README/', '/zh/docs/apisix/getting-started/README/'),
      t('Get started', '快速开始'),
    )}`;
  return { title, description, content };
}
