import { icon, artwork, capability, finish } from './components.mjs';

export default function page({ counts, t, prefix }) {
  const title = t(
    'Open Source API Gateway for Dynamic Routing | Apache APISIX',
    '开源 API 网关与动态路由 | Apache APISIX',
  );
  const description = t(
    `Route HTTP, gRPC and WebSocket traffic with Apache APISIX. Shift traffic between releases, update policies without a restart and combine ${counts.plugins} gateway plugins.`,
    `开源 API 网关 Apache APISIX 统一管理 HTTP、gRPC 和 WebSocket 流量。动态调整灰度比例和路由策略，按需组合认证、限流、可观测性等 ${counts.plugins} 个插件。`,
  );
  const content = /* HTML */ `<section class="opening">
      <div class="wrap front">
        <div class="position">
          <h1>
            <span class="kicker">${t('Apache APISIX API Gateway', 'Apache APISIX API 网关')}</span
            >${t('Shift traffic.', '动态分流，')}<br /><em
              >${t('Skip the restart.', '无需重启网关。')}</em
            >
          </h1>
          <p class="pitch">
            ${t(
              'Connect HTTP, gRPC and WebSocket services through one open source API gateway. Roll out a new backend, tune rate limits and update access policies while APISIX serves requests.',
              '通过开源 API 网关连接 HTTP、gRPC 和 WebSocket 服务。灰度放量、调整限流规则、更新认证策略，都可以在网关运行时完成。',
            )}
          </p>
          <div class="buttons">
            <a class="btn red" href="${prefix}/docs/apisix/getting-started/README/"
              >${t('Get started', '快速开始')}${icon('arrow', 18)}</a
            ><a class="btn line" href="#why-apisix"
              >${t('Try a rollout', '体验灰度发布')}${icon('down', 17)}</a
            >
          </div>
        </div>
        <div
          aria-label="${t(
            'APISIX applies traffic policies to web, mobile and partner requests across HTTP, gRPC and WebSocket.',
            'APISIX 为网页、移动端和合作伙伴的请求执行流量策略，连接 HTTP、gRPC 和 WebSocket 服务。',
          )}"
          class="fabric"
          role="img"
        >
          ${artwork('wiring')}
          <div class="face lhs hi">
            <div class="tile">${icon('apps', 29)}</div>
            <span>${t('Web apps', '网页应用')}</span>
          </div>
          <div class="face lhs mid">
            <div class="tile">${icon('phone', 29)}</div>
            <span>${t('Mobile apps', '移动应用')}</span>
          </div>
          <div class="face lhs lo">
            <div class="tile">${icon('terminal', 29)}</div>
            <span>${t('Partners', '合作伙伴')}</span>
          </div>
          <div class="processor">
            <div class="plate">
              <img alt="" height="25" src="/assets/apisix.svg" width="28" />APISIX
            </div>
            <div class="policies">
              <div>${icon('auth', 18)}<span>${t('Authentication', '身份认证')}</span><i></i></div>
              <div>${icon('quota', 18)}<span>${t('Rate limits', '请求限流')}</span><i></i></div>
              <div>${icon('route', 18)}<span>${t('Dynamic routing', '动态路由')}</span><i></i></div>
              <div>
                ${icon('productLayers', 18)}<span>${t('Load balancing', '负载均衡')}</span><i></i>
              </div>
              <div>${icon('metrics', 18)}<span>${t('Tracing', '链路追踪')}</span><i></i></div>
            </div>
          </div>
          <div class="face rhs hi">
            <div class="tile">${icon('api', 29)}</div>
            <span>HTTP APIs</span>
          </div>
          <div class="face rhs mid">
            <div class="tile">${icon('box', 29)}</div>
            <span>gRPC</span>
          </div>
          <div class="face rhs lo">
            <div class="tile">${icon('stream', 29)}</div>
            <span>WebSocket</span>
          </div>
        </div>
      </div>
      <div class="evidence wrap">
        <a href="${prefix}/plugins/"
          ><b>${counts.plugins}</b
          ><span>${t('Gateway plugins', '个网关插件')}${icon('arrow', 15)}</span></a
        ><a href="#deployment"
          ><b>3</b><span>${t('Deployment modes', '种部署模式')}${icon('arrow', 15)}</span></a
        ><a href="#customer"
          ><b>1M QPS</b
          ><span>${t('HONOR cluster case study', '荣耀单集群案例')}${icon('arrow', 15)}</span></a
        ><a href="https://www.apache.org/licenses/LICENSE-2.0"
          ><b>Apache 2.0</b
          ><span>${t('Open-source license', '开源许可证')}${icon('arrow', 15)}</span></a
        >
      </div>
    </section>

    <section class="reuse" id="why-apisix">
      <div class="wrap stage">
        <div class="choices">
          <p class="kicker">${t('Why Apache APISIX', '为什么选择 APISIX')}</p>
          <h2>${t('A safer path to your next release.', '发布新版本，<br/>先从小流量开始。')}</h2>
          <div aria-label="${t('Use cases', '应用场景')}" class="case-buttons" role="group">
            <button
              aria-controls="case-rollout"
              aria-pressed="true"
              data-view="rollout"
              type="button"
            >
              ${icon('route', 22)}${t('Roll out a new version', '灰度发布新版本')}${icon(
                'arrow',
                20,
              )}</button
            ><button aria-controls="case-keys" aria-pressed="false" data-view="keys" type="button">
              ${icon('key', 22)}${t('Stop unauthorized calls', '拒绝未授权的请求')}${icon(
                'arrow',
                20,
              )}</button
            ><button
              aria-controls="case-protocol"
              aria-pressed="false"
              data-view="protocol"
              type="button"
            >
              ${icon('stream', 22)}${t('Bridge HTTP and gRPC', '打通 HTTP 与 gRPC')}${icon(
                'arrow',
                20,
              )}</button
            ><button
              aria-controls="case-limits"
              aria-pressed="false"
              data-view="limits"
              type="button"
            >
              ${icon('quota', 22)}${t('Protect a busy service', '保护高负载服务')}${icon(
                'arrow',
                20,
              )}
            </button>
          </div>
        </div>
        <div class="scenes">
          <article class="scene" id="case-rollout">
            <h3>${t('How much traffic should v2 get?', '给新版本多少流量？')}</h3>
            <div class="rollout">
              <div class="release-pair">
                <div>${icon('box', 23)}<span>Orders v2</span><b id="v2-weight">10%</b></div>
                <div>${icon('box', 23)}<span>Orders v1</span><b id="v1-weight">90%</b></div>
              </div>
              <div class="track">
                <input
                  aria-label="${t('Target share for Orders v2', 'Orders v2 目标比例')}"
                  aria-valuetext="10%"
                  id="share"
                  max="100"
                  min="0"
                  step="1"
                  type="range"
                  value="10"
                />
              </div>
              <div class="split-actions">
                <label for="share">${t('Target share for v2', 'v2 目标比例')}</label
                ><button data-value="0" type="button">${t('Roll back', '回退')}</button
                ><button data-value="50" type="button">50%</button
                ><button data-value="100" type="button">100%</button>
              </div>
            </div>
            <p>
              ${t(
                'Drag the slider to preview the target split for /orders. Increase the share for v2 as you roll out the new release.',
                '拖动滑块，预览 /orders 在两个版本间的目标流量比例。随着发布推进，逐步提高 v2 的权重。',
              )}
            </p>
            <a href="${prefix}/docs/apisix/plugins/traffic-split/"
              >${t('See weighted routing', '查看分流策略')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-keys">
            <h3>${t('Reject a missing key at the edge', '在网关拦截缺少密钥的请求')}</h3>
            <div aria-hidden="true" class="chain">
              ${artwork('requests')}
              <div class="point">
                <div>${icon('apps', 29)}</div>
                <b>${t('Client', '客户端')}</b><small>GET /ip</small>
              </div>
              <div class="point">
                <div>${icon('auth', 29)}</div>
                <b>APISIX</b><small>${t('Missing key', '缺少密钥')}</small>
              </div>
              <div class="point">
                <div>${icon('guard', 29)}</div>
                <b>401</b><small>${t('Unauthorized', '拒绝访问')}</small>
              </div>
            </div>
            <p>
              ${t(
                'Enable key authentication on /ip. APISIX rejects a missing or invalid key with a 401 response before the request reaches the service. A valid key lets the call through.',
                '为 /ip 开启密钥认证。密钥缺失或无效时，APISIX 直接返回 401，请求不会进入后端服务。提供有效密钥后即可放行。',
              )}
            </p>
            <a href="${prefix}/docs/apisix/getting-started/key-authentication/"
              >${t('Try key authentication', '体验密钥认证')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-protocol">
            <h3>${t('A JSON response from a gRPC service', '让 gRPC 服务返回 JSON')}</h3>
            <div aria-hidden="true" class="chain">
              ${artwork('requests')}
              <div class="point">
                <div>${icon('apps', 29)}</div>
                <b>HTTP</b><small>GET /echo</small>
              </div>
              <div class="point">
                <div>${icon('route', 29)}</div>
                <b>APISIX</b><small>grpc-transcode</small>
              </div>
              <div class="point">
                <div>${icon('box', 29)}</div>
                <b>gRPC</b><small>EchoService</small>
              </div>
            </div>
            <p>
              ${t(
                'Keep the HTTP interface your clients use. With the protobuf definition, service and method configured, APISIX translates the request into a gRPC call and converts the response to JSON.',
                '客户端沿用 HTTP 接口。配置 protobuf 定义、服务和方法之后，APISIX 将请求转成 gRPC 调用，再把响应转换成 JSON。',
              )}
            </p>
            <a href="${prefix}/docs/apisix/plugins/grpc-transcode/"
              >${t('Explore gRPC transcoding', '了解 gRPC 转码')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-limits">
            <h3>${t('Give each client its own allowance', '为不同调用方分配独立额度')}</h3>
            <div aria-hidden="true" class="chain">
              ${artwork('requests')}
              <div class="point">
                <div>${icon('key', 29)}</div>
                <b>${t('Consumer', '调用方')}</b><small>${t('API key', '密钥身份')}</small>
              </div>
              <div class="point">
                <div>${icon('quota', 29)}</div>
                <b>limit-count</b><small>${t('Per consumer', '独立计数')}</small>
              </div>
              <div class="point">
                <div>${icon('api', 29)}</div>
                <b>${t('Upstream', '后端服务')}</b><small>/orders</small>
              </div>
            </div>
            <p>
              ${t(
                'Rate limit by consumer name on an authenticated route. Use a Redis counter when several gateway nodes need to enforce the same allowance for a client.',
                '在需要认证的路由上，按调用方名称统计请求数。多台网关需要共用同一份额度时，可以将计数器放在 Redis 中。',
              )}
            </p>
            <a href="${prefix}/docs/apisix/plugins/limit-count/"
              >${t('Explore consumer limits', '了解调用方限流')}${icon('arrow', 17)}</a
            >
          </article>
        </div>
      </div>
    </section>

    <section class="explore wrap" id="features">
      <div class="centerpiece">
        <p class="kicker">${t('Gateway capabilities', 'API 网关能力')}</p>
        <h2>${t('One gateway for every API team.', '同一个网关，按需组合策略。')}</h2>
      </div>
      <div class="mosaic">
        ${capability(
          'api-reload',
          t('Update live routes', '在线更新路由'),
          t(
            'Change paths and traffic rules without a restart.',
            '修改转发路径和流量规则，无需重启网关。',
          ),
          t(
            'APISIX supports dynamic rewrites, traffic splits and health checks. In file-driven Standalone mode, it can load new rules from local files without replacing workers.',
            'APISIX 可动态更新路径重写、分流策略和健康检查。文件驱动的独立模式还支持在保留工作进程的同时加载新规则。',
          ),
          `${prefix}/docs/apisix/deployment-modes/#standalone`,
          t('Learn more', '深入了解'),
        )}${capability(
          'api-weighted',
          t('Release in stages', '逐步放量'),
          t(
            'Try a new backend with a fraction of requests.',
            '先让少量请求访问新后端，再逐步扩大范围。',
          ),
          t(
            'Match a subset of requests and distribute them by upstream weight. Change the weights to expand the rollout or send traffic back to the original service.',
            '根据条件筛选请求，再按上游权重分配。调整权重即可扩大新版本流量，或切回原有服务。',
          ),
          t('/docs/apisix/plugins/traffic-split/', '/zh/docs/apisix/plugins/traffic-split/'),
          t('Learn more', '深入了解'),
        )}${capability(
          'api-protocol',
          t('Translate HTTP to gRPC', '转换 HTTP 与 gRPC'),
          t('Offer HTTP access to a protobuf service.', '让 HTTP 客户端直接访问 gRPC 服务。'),
          t(
            'Configure the gRPC method and protobuf definition in APISIX. The gateway maps the HTTP request to that method and sends a JSON response to the client.',
            '在 APISIX 中指定 gRPC 方法与 protobuf 定义，将 HTTP 请求映射为相应的方法调用，再向客户端返回 JSON。',
          ),
          t('/docs/apisix/plugins/grpc-transcode/', '/zh/docs/apisix/plugins/grpc-transcode/'),
          t('Learn more', '深入了解'),
        )}${capability(
          'api-discovery',
          t('Discover new instances', '自动发现服务实例'),
          t('Route by service name with Consul.', '通过 Consul 按服务名寻找后端节点。'),
          t(
            'Configure the Consul discovery integration and point an upstream at a registered service. The list of server addresses comes from the registry.',
            '接入 Consul 后，在上游指定已注册的服务名。网关从注册中心获取服务地址，路由无需逐个写入服务器 IP。',
          ),
          t('/docs/apisix/discovery/consul/', '/zh/docs/apisix/discovery/consul/'),
          t('Learn more', '深入了解'),
        )}${capability(
          'api-tls',
          t('Set TLS by hostname', '按域名配置 TLS'),
          t(
            'Choose TLS versions independently for each SNI.',
            '为不同域名指定各自允许的 TLS 版本。',
          ),
          t(
            'Set allowed protocol versions on individual SSL resources. You can change the per-SNI configuration dynamically.',
            '在各个 SSL 资源中配置允许的协议版本。按 SNI 动态调整协议版本，让不同域名按自己的节奏升级 TLS。',
          ),
          t('/docs/apisix/ssl-protocol/', '/zh/docs/apisix/ssl-protocol/'),
          t('Learn more', '深入了解'),
        )}${capability(
          'observability',
          t('Find slow routes', '定位慢路由'),
          t(
            'Track requests and response times in Prometheus.',
            '在 Prometheus 中查看请求量和延迟。',
          ),
          t(
            'Enable the Prometheus plugin to compare request latency by route and identify where to investigate an upstream slowdown.',
            '通过 Prometheus 插件按路由比较请求延迟，定位需要进一步排查的上游服务。',
          ),
          t('/docs/apisix/plugins/prometheus/', '/zh/docs/apisix/plugins/prometheus/'),
          t('Learn more', '深入了解'),
        )}
      </div>
      <a class="more" href="${prefix}/plugins/"
        >${t('Browse all 120 plugins', '浏览全部 120 个插件')}${icon('arrow', 18)}</a
      >
    </section>

    <section class="deployment" id="deployment">
      <div class="wrap">
        <div class="centerpiece">
          <p class="kicker">${t('Deployment', '部署方式')}</p>
          <h2>${t('Run APISIX on your terms.', '按现有架构部署 APISIX。')}</h2>
          <p>
            ${t(
              'Start with one instance, separate control from traffic, or manage routes from local files.',
              '单实例起步，独立扩展数据面，或用本地文件管理路由。',
            )}
          </p>
        </div>
        <div class="deploy-modes">
          <a href="${prefix}/docs/apisix/deployment-modes/#traditional"
            ><img
              alt=""
              height="134"
              loading="lazy"
              src="/marketing/labs/api-traditional.svg"
              width="320"
            /><span><b>${t('Traditional', '传统模式')}</b>${icon('arrow', 18)}</span>
            <p>
              ${t(
                'Run the control plane and data plane together on each APISIX instance.',
                '控制面和数据面运行在同一个 APISIX 实例上。',
              )}
            </p></a
          ><a href="${prefix}/docs/apisix/deployment-modes/#decoupled"
            ><img
              alt=""
              height="134"
              loading="lazy"
              src="/marketing/labs/decoupled.svg"
              width="320"
            /><span><b>${t('Decoupled', '分离模式')}</b>${icon('arrow', 18)}</span>
            <p>
              ${t(
                'Keep management on separate nodes while data plane instances serve requests.',
                '使用独立节点管理配置，数据面实例专注于处理流量。',
              )}
            </p></a
          ><a href="${prefix}/docs/apisix/deployment-modes/#standalone"
            ><img
              alt=""
              height="134"
              loading="lazy"
              src="/marketing/labs/standalone.svg"
              width="320"
            /><span><b>${t('Standalone', '独立模式')}</b>${icon('arrow', 18)}</span>
            <p>
              ${t(
                'Load routes from local YAML or JSON files without an etcd cluster.',
                '从本地 YAML 或 JSON 文件加载路由，无需维护 etcd 集群。',
              )}
            </p></a
          >
        </div>
        <section class="deployment-notes" id="resilience">
          <h3>${t('How APISIX handles outages', '依赖服务中断时的网关行为')}</h3>
          <ul>
            <li>
              <strong>${t('Control plane', '控制面不可用')}</strong>
              <p>
                ${t(
                  'In decoupled mode, data planes keep serving loaded routes if the control plane goes offline. Changes through the Admin API must wait for recovery.',
                  '分离模式下，数据面继续按已加载的路由处理请求。控制面恢复后，才能通过 Admin API 发布变更。',
                )}
              </p>
              <a href="${prefix}/docs/apisix/deployment-modes/#decoupled"
                >${t('Separate the two planes', '配置控制面与数据面分离')}</a
              >
            </li>
            <li>
              <strong>${t('etcd connectivity', 'etcd 连接中断')}</strong>
              <p>
                ${t(
                  'Running instances keep their in-memory routes and retry the connection. Updates pause. A cold start needs etcd by default, so restore connectivity before restarting.',
                  '运行中的实例保留内存里的路由并重试连接，配置同步暂停。冷启动默认需要读取 etcd，建议恢复连接后再重启实例。',
                )}
              </p>
              <a
                href="https://github.com/apache/apisix/blob/9c5ca93c1d332f305a55df654754cbef151fbbfb/apisix/core/config_etcd.lua#L1209-L1250"
                >${t('See how APISIX loads routes', '查看启动时加载配置的源码')}</a
              >
            </li>
            <li>
              <strong>${t('Redis rate limits', 'Redis 限流计数失败')}</strong>
              <p>
                ${t(
                  'If Redis counters fail, limit-count returns HTTP 500 by default. Set allow_degradation to true only for routes that can accept requests without this limit.',
                  'Redis 计数失败时，limit-count 默认返回 HTTP 500。对允许临时跳过这项限流的路由，可设置 allow_degradation 为 true。',
                )}
              </p>
              <a href="${prefix}/docs/apisix/plugins/limit-count/"
                >${t('Configure limit-count', '配置 limit-count')}</a
              >
            </li>
          </ul>
        </section>
        <aside class="fieldnote" id="customer">
          <div class="proof-title">
            ${icon('productLayers', 29)}<b>${t('HONOR', '荣耀 HONOR')}</b>
          </div>
          <div>
            <p>
              ${t(
                'In Q4 2024, HONOR reached one million queries per second on a single cluster of its customized APISIX gateway.',
                '2024 年第四季度，荣耀基于 APISIX 定制的网关在单个生产集群达到每秒 100 万次查询。',
              )}
            </p>
            <a href="${prefix}/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/"
              >${t('Read the 2025 case study', '阅读 2025 年客户案例')}${icon('arrow', 16)}</a
            >
          </div>
        </aside>
      </div>
    </section>

    <section class="questions-v4 wrap" id="faq">
      <div class="reference-group">
        <div>
          <p class="kicker">${t('Learn more', '进一步了解')}</p>
          <h2>${t('Frequently asked questions', '常见问题')}</h2>
        </div>
        <div class="reading">
          <div class="answers">
            <details>
              <summary>
                ${t(
                  'Which changes can I make without restarting APISIX?',
                  '哪些变更不需要重启 APISIX？',
                )}${icon('down', 18)}
              </summary>
              <p>
                ${t(
                  'Traffic splits, health checks, plugin reloads and request rewrites can change dynamically. You can also adjust TLS versions per hostname on individual SSL resources.',
                  '流量分配、健康检查、插件重载和请求重写均支持动态调整。还可以在各个 SSL 资源中按域名动态调整 TLS 版本。',
                )}
              </p>
              <a class="text-link" href="${prefix}/docs/apisix/FAQ/"
                >${t('Learn more →', '深入了解 →')}</a
              >
            </details>
            <details>
              <summary>
                ${t('How does weighted routing work?', '分流权重如何生效？')}${icon('down', 18)}
              </summary>
              <p>
                ${t(
                  'APISIX distributes matching requests by relative weight. Give v1 a weight of 9 and v2 a weight of 1 to target 10% of traffic for v2.',
                  'APISIX 按相对权重分配匹配的请求。将 v1 和 v2 的权重分别设为 9 和 1，v2 的目标流量占比就是 10%。',
                )}
              </p>
              <a class="text-link" href="${prefix}/docs/apisix/plugins/traffic-split/"
                >${t('Learn more →', '深入了解 →')}</a
              >
            </details>
            <details>
              <summary>
                ${t('Can I manage routes from Kubernetes?', '能用 Kubernetes 管理路由吗？')}${icon(
                  'down',
                  18,
                )}
              </summary>
              <p>
                ${t(
                  'Yes. The APISIX Ingress Controller translates Ingress, Gateway API and APISIX custom resources into gateway configuration.',
                  '可以。APISIX Ingress Controller 会将 Ingress、Gateway API 和 APISIX 自定义资源转换成网关配置。',
                )}
              </p>
              <a class="text-link" href="${prefix}/ingress-controller/"
                >${t('Learn more →', '深入了解 →')}</a
              >
            </details>
            <details>
              <summary>
                ${t(
                  'Can the same gateway handle LLM requests?',
                  '能用同一网关转发大模型请求吗？',
                )}${icon('down', 18)}
              </summary>
              <p>
                ${t(
                  'Yes. APISIX AI plugins add model routing, token limits and prompt controls to the gateway that already serves your APIs.',
                  '可以。通过 APISIX 的 AI 插件，可在现有网关上为大模型请求增加模型路由、令牌限额和提示词防护。',
                )}
              </p>
              <a class="text-link" href="${prefix}/ai-gateway/"
                >${t('Learn more →', '深入了解 →')}</a
              >
            </details>
          </div>
        </div>
      </div>
    </section>

    ${finish(
      t('Put your first API behind APISIX.', '用 APISIX 接入第一个 API。'),
      t(
        '/docs/apisix/getting-started/configure-routes/',
        '/zh/docs/apisix/getting-started/configure-routes/',
      ),
      t('Create a route', '创建路由'),
      'https://github.com/apache/apisix',
      t('View on GitHub ↗', '在 GitHub 上查看 ↗'),
    )}`;
  return { title, description, content };
}
