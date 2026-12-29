import { icon, artwork, capability, finish } from './components.mjs';

export default function page({ counts, t, prefix }) {
  const releaseUrl = `https://github.com/apache/apisix-ingress-controller/releases/tag/${counts.ingress}`;
  const title = t(
    'Kubernetes Ingress Controller and Gateway API | Apache APISIX',
    'Kubernetes Ingress Controller | Apache APISIX',
  );
  const description = t(
    'Publish Kubernetes Services with Apache APISIX Ingress Controller. Use Ingress, Gateway API or APISIX CRDs to share plugins and follow Pod changes.',
    '使用 Apache APISIX Ingress Controller，通过 Ingress、Gateway API 或 APISIX CRD 发布服务，共享插件策略，自动跟踪 Pod 变化。',
  );
  const content = /* HTML */ `<section class="opening">
      <div class="wrap front">
        <div class="position">
          <h1>
            <span class="kicker">Apache APISIX Ingress Controller</span>${t(
              'Kubernetes routes.',
              'K8s 声明路由，',
            )}<br /><em>${t('APISIX policies.', 'APISIX 管流量。')}</em>
          </h1>
          <p class="pitch">
            ${t(
              'Manage routes alongside your Kubernetes workloads. Use Ingress, Gateway API or APISIX custom resources to publish services, share authentication policies and follow Pods as they scale.',
              '把路由和应用一起发布。通过 Ingress、Gateway API 或 APISIX 自定义资源暴露服务，复用认证和限流策略。Pod 扩缩容时，控制器自动更新后端列表。',
            )}
          </p>
          <div class="buttons">
            <a
              class="btn red"
              href="${prefix}/docs/ingress-controller/getting-started/get-apisix-ingress-controller/"
              >${t('Install controller', '安装控制器')}${icon('arrow', 18)}</a
            ><a class="btn line" href="#why-apisix"
              >${t('Compare routes', '切换路由方式')}${icon('down', 17)}</a
            >
          </div>
        </div>
        <div
          aria-label="${t(
            'The controller translates Kubernetes resources into APISIX configuration. Client requests go through APISIX to the backend Pods.',
            '控制器将 Kubernetes 资源转换成 APISIX 配置。客户端请求经过 APISIX 转发至后端 Pod。',
          )}"
          class="fabric cluster"
          role="img"
        >
          ${artwork('controller')}
          <div class="sources">
            <div class="source">${icon('apps', 22)}Ingress</div>
            <div class="source">${icon('route', 22)}Gateway API</div>
            <div class="source">${icon('productLayers', 22)}APISIX CRDs</div>
          </div>
          <div class="controller">
            <img alt="" height="39" src="/assets/kubernetes.svg" width="39" />APISIX Ingress
            Controller
          </div>
          <span class="config-flow">${t('Sync configuration', '同步配置')}</span>
          <div class="face lhs">
            <div class="tile">${icon('apps', 22)}</div>
            <span>${t('Clients', '客户端')}</span>
          </div>
          <div class="processor">
            <div class="plate">
              <img alt="" height="25" src="/assets/apisix.svg" width="28" />APISIX
            </div>
          </div>
          <div class="face rhs">
            <div class="tile pods">${icon('api', 24)}${icon('api', 24)}${icon('api', 24)}</div>
            <span>${t('Service Pods', '后端 Pod')}</span>
          </div>
          <span class="request-flow">${t('Request traffic', '请求流量')}</span>
        </div>
      </div>
      <div class="evidence wrap">
        <a href="#case-formats"
          ><b>3</b
          ><span>${t('Ways to define routes', '种路由声明方式')}${icon('arrow', 15)}</span></a
        ><a
          href="${prefix}/docs/ingress-controller/concepts/gateway-api/#supported-kubernetes-gateway-api-resources"
          ><b>5</b
          ><span
            >${t('Gateway API route types', '类 Gateway API 路由')}${icon('arrow', 15)}</span
          ></a
        ><a href="${releaseUrl}"
          ><b>v${counts.ingress}</b
          ><span>${t('Controller release', '控制器版本说明')}${icon('arrow', 15)}</span></a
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
          <h2>${t('Give teams control of their routes.', '让应用团队<br/>自己管理路由。')}</h2>
          <div aria-label="${t('Use cases', '应用场景')}" class="case-buttons" role="group">
            <button
              aria-controls="case-formats"
              aria-pressed="true"
              data-view="formats"
              type="button"
            >
              ${icon('route', 22)}${t('Choose a routing API', '选择路由声明方式')}${icon(
                'arrow',
                20,
              )}</button
            ><button
              aria-controls="case-share"
              aria-pressed="false"
              data-view="share"
              type="button"
            >
              ${icon('auth', 22)}${t('Share an access policy', '共享访问策略')}${icon('arrow', 20)}</button
            ><button
              aria-controls="case-scale"
              aria-pressed="false"
              data-view="scale"
              type="button"
            >
              ${icon('box', 22)}${t('Follow Pods as they scale', '跟随 Pod 扩缩容')}${icon(
                'arrow',
                20,
              )}</button
            ><button
              aria-controls="case-status"
              aria-pressed="false"
              data-view="status"
              type="button"
            >
              ${icon('metrics', 22)}${t('Trace a failed sync', '定位配置同步失败')}${icon(
                'arrow',
                20,
              )}
            </button>
          </div>
        </div>
        <div class="scenes">
          <article class="scene" id="case-formats">
            <h3>${t('One service, three routing APIs', '一个服务，三种路由声明')}</h3>
            <div aria-label="${t('Route definition', '路由声明方式')}" class="change" role="group">
              <button
                aria-controls="format-Ingress"
                aria-pressed="true"
                data-format="Ingress"
                type="button"
              >
                Ingress</button
              ><button
                aria-controls="format-HTTPRoute"
                aria-pressed="false"
                data-format="HTTPRoute"
                type="button"
              >
                HTTPRoute</button
              ><button
                aria-controls="format-ApisixRoute"
                aria-pressed="false"
                data-format="ApisixRoute"
                type="button"
              >
                ApisixRoute
              </button>
            </div>
            <div aria-live="polite">
              <div class="format" data-name="Ingress" id="format-Ingress">
                <div class="format-name">Ingress</div>
                ${artwork('binding-left')}
                <div aria-hidden="true" class="journey">
                  <b>${icon('apps', 19)}GET /ip</b><i></i
                  ><b><img alt="" height="21" src="/assets/apisix.svg" width="21" />APISIX</b><i></i
                  ><b>${icon('api', 20)}httpbin</b>
                </div>
                <p>
                  ${t(
                    'Use an Ingress v1 path rule to send requests for /ip to the httpbin Service. Select the IngressClass managed by APISIX.',
                    '用 Ingress v1 声明路径 /ip，选择 APISIX 管理的 IngressClass，将请求交给 httpbin 服务。',
                  )}
                </p>
              </div>
              <div class="format" data-name="HTTPRoute" id="format-HTTPRoute">
                <div class="format-name">HTTPRoute</div>
                ${artwork('binding-center')}
                <div aria-hidden="true" class="journey">
                  <b>${icon('apps', 19)}GET /ip</b><i></i
                  ><b><img alt="" height="21" src="/assets/apisix.svg" width="21" />APISIX</b><i></i
                  ><b>${icon('api', 20)}httpbin</b>
                </div>
                <p>
                  ${t(
                    'Attach an HTTPRoute to a Gateway. A path match selects /ip and the backend reference points to the same httpbin Service.',
                    '将 HTTPRoute 绑定到 Gateway。路径规则匹配 /ip，后端引用指向同一个 httpbin 服务。',
                  )}
                </p>
              </div>
              <div class="format" data-name="ApisixRoute" id="format-ApisixRoute">
                <div class="format-name">ApisixRoute</div>
                ${artwork('binding-right')}
                <div aria-hidden="true" class="journey">
                  <b>${icon('apps', 19)}GET /ip</b><i></i
                  ><b><img alt="" height="21" src="/assets/apisix.svg" width="21" />APISIX</b><i></i
                  ><b>${icon('api', 20)}httpbin</b>
                </div>
                <p>
                  ${t(
                    'Match /ip in an ApisixRoute and select the httpbin Service. This APISIX resource also lets you attach plugins directly to the rule.',
                    '在 ApisixRoute 中匹配 /ip 并选择 httpbin 服务，还可以直接在这条规则上挂载 APISIX 插件。',
                  )}
                </p>
              </div>
            </div>
            <a href="${prefix}/docs/ingress-controller/getting-started/configure-routes/"
              >${t('Compare the three manifests', '对照三份资源清单')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-share">
            <h3>${t('One policy for multiple routes', '多条路由，共用一套策略')}</h3>
            <div aria-hidden="true" class="chain">
              ${artwork('requests')}
              <div class="point">
                <div>${icon('key', 29)}</div>
                <b>${t('API keys', 'API 密钥')}</b><small>key-auth</small>
              </div>
              <div class="point">
                <div>${icon('productLayers', 29)}</div>
                <b>PluginConfig</b><small>${t('Shared policy', '共享策略')}</small>
              </div>
              <div class="point">
                <div>${icon('route', 29)}</div>
                <b>HTTPRoutes</b><small>/orders · /cart</small>
              </div>
            </div>
            <p>
              ${t(
                'Define key authentication once in a PluginConfig. Reference it from the orders and cart HTTPRoutes so both teams use the same access policy.',
                '在 PluginConfig 中配置一次密钥认证。订单和购物车的 HTTPRoute 分别引用它，两个团队就能使用同一套访问策略。',
              )}
            </p>
            <a
              href="${prefix}/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-plugin-config"
              >${t('Explore shared plugins', '查看插件复用示例')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-scale">
            <h3>${t('Keep the Service name as Pods change', 'Pod 在变，服务名不变')}</h3>
            <div aria-hidden="true" class="chain">
              ${artwork('requests')}
              <div class="point">
                <div>${icon('api', 29)}</div>
                <b>Service</b><small>orders</small>
              </div>
              <div class="point">
                <div>${icon('productLayers', 29)}</div>
                <b>EndpointSlice</b><small>${t('New endpoints', '更新端点')}</small>
              </div>
              <div class="point">
                <div>${icon('box', 29)}</div>
                <b>APISIX</b><small>${t('Updated pool', '更新后端')}</small>
              </div>
            </div>
            <p>
              ${t(
                'When the orders Service gains new Pods, the controller watches changes to EndpointSlices and updates APISIX. Teams keep the route pointed at the Service.',
                '订单服务新增 Pod 时，控制器监听 EndpointSlice 变化，更新 APISIX 的后端列表。路由仍然引用原来的 Service。',
              )}
            </p>
            <a href="${prefix}/docs/ingress-controller/concepts/resources/"
              >${t('See how discovery works', '了解服务发现')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-status">
            <h3>${t('Find a rejected change in Kubernetes', '在 Kubernetes 中定位被拒的变更')}</h3>
            <div aria-hidden="true" class="chain">
              ${artwork('requests')}
              <div class="point">
                <div>${icon('productLayers', 29)}</div>
                <b>GatewayProxy</b><small>${t('Status', '查看状态')}</small>
              </div>
              <div class="point">
                <div>${icon('metrics', 29)}</div>
                <b>${t('Data plane', '数据面')}</b><small>DataPlaneAvailable</small>
              </div>
              <div class="point">
                <div>${icon('route', 29)}</div>
                <b>${t('Resource', '关联资源')}</b><small>SyncFailed</small>
              </div>
            </div>
            <p>
              ${t(
                'In controller 2.3.0, check DataPlaneAvailable on GatewayProxy for sync failures. When the controller can identify the rejected resource, it marks that resource with SyncFailed.',
                '在控制器 2.3.0 中，可通过 GatewayProxy 的 DataPlaneAvailable 条件查看同步异常。如果能确定哪项资源导致拒绝，控制器会在对应资源上标记 SyncFailed。',
              )}
            </p>
            <a href="${releaseUrl}"
              >${t('Read the 2.3.0 release notes', '查看 2.3.0 版本说明')}${icon('arrow', 17)}</a
            >
          </article>
        </div>
      </div>
    </section>

    <section class="explore wrap" id="features">
      <div class="centerpiece">
        <p class="kicker">${t('Kubernetes traffic management', 'Kubernetes 流量管理')}</p>
        <h2>${t('From a manifest to a running service.', '从一份清单到服务上线。')}</h2>
      </div>
      <div class="mosaic">
        ${capability(
          'kube-ingress',
          t('Keep Ingress rules', '沿用 Ingress 规则'),
          t('Publish a Service by host and path.', '按域名和路径开放集群内的服务。'),
          t(
            'Use native Ingress v1 and select the IngressClass for APISIX. Map provider-specific annotations to APISIX policies during migration.',
            '通过原生 Ingress v1 指定 APISIX 对应的 IngressClass。迁移时将原控制器专有的注解逐项映射到 APISIX 策略。',
          ),
          t(
            '/docs/ingress-controller/getting-started/configure-routes/',
            '/zh/docs/ingress-controller/getting-started/configure-routes/',
          ),
          t('Learn more', '深入了解'),
        )}${capability(
          'kube-httproute',
          t('Separate team roles', '划清团队职责'),
          t(
            'Let app teams attach routes to a shared Gateway.',
            '平台团队管理入口，应用团队独立发布路由。',
          ),
          t(
            'Platform engineers own listeners on the Gateway. Application owners can attach HTTPRoutes where the Gateway allows them.',
            '平台团队在 Gateway 上定义监听器，应用团队可在允许的范围内绑定 HTTPRoute。',
          ),
          t(
            '/docs/ingress-controller/concepts/gateway-api/',
            '/zh/docs/ingress-controller/concepts/gateway-api/',
          ),
          t('Learn more', '深入了解'),
        )}${capability(
          'kube-crd',
          t('Reuse plugin policies', '复用插件策略'),
          t('Share authentication across ApisixRoutes.', '多条 ApisixRoute 共用一套认证规则。'),
          t(
            'Reference an ApisixPluginConfig from multiple ApisixRoutes to manage access in one place. For HTTPRoute, use a PluginConfig extension reference.',
            '多条 ApisixRoute 可以引用同一个 ApisixPluginConfig。使用 HTTPRoute 时，应通过扩展引用指向 PluginConfig。',
          ),
          `${prefix}/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-plugin-config`,
          t('Learn more', '深入了解'),
        )}${capability(
          'kube-endpoints',
          t('Follow Pod changes', '跟踪后端变化'),
          t('Keep backend targets in sync as Pods change.', '随着 Pod 增减，自动调整转发目标。'),
          t(
            'The controller watches the Service’s EndpointSlices and updates APISIX upstream targets. The route can keep the same Service reference.',
            '控制器监听 Service 对应的 EndpointSlice，更新 APISIX 上游节点。路由中的 Service 引用可以保持不变。',
          ),
          t(
            '/docs/ingress-controller/concepts/resources/',
            '/zh/docs/ingress-controller/concepts/resources/',
          ),
          t('Learn more', '深入了解'),
        )}${capability(
          'api-weighted',
          t('Test a new release', '灰度发布新版本'),
          t(
            'Split requests between two Kubernetes Services.',
            '为两个版本的 Service 分配不同权重。',
          ),
          t(
            'Assign a weight to each backend reference in HTTPRoute or each backend in ApisixRoute. Relative weights let a new version start with a small share.',
            '用 HTTPRoute 的后端引用或 ApisixRoute 的后端权重，把小部分请求交给新版本，再逐步提高权重。',
          ),
          `${prefix}/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-weighted-services`,
          t('Learn more', '深入了解'),
        )}${capability(
          'kube-sync',
          t('Find sync errors', '查找同步错误'),
          t(
            'See a rejected change in Kubernetes status.',
            '直接在 Kubernetes 资源状态中查找异常。',
          ),
          t(
            'Controller 2.3.0 reports data plane availability on GatewayProxy. A rejected resource gets a SyncFailed reason when the controller can attribute the failure.',
            '控制器 2.3.0 在 GatewayProxy 上报告数据面可用性。同步失败且能确定具体资源时，对应资源会显示 SyncFailed。',
          ),
          releaseUrl,
          t('Learn more', '深入了解'),
        )}
      </div>
      <a class="more" href="${prefix}/docs/ingress-controller/overview/"
        >${t('Explore the Ingress Controller', '查看 Ingress Controller 概览')}${icon(
          'arrow',
          18,
        )}</a
      >
    </section>

    <section class="deployment" id="deployment">
      <div class="wrap">
        <div class="centerpiece">
          <p class="kicker">${t('Deployment', '部署方式')}</p>
          <h2>${t('From a route change to a live request.', '从发布路由到接收请求。')}</h2>
          <p>
            ${t(
              'Publish a route alongside your application. The controller syncs the change and APISIX routes each request.',
              '把路由与应用一起发布。控制器同步配置变更，APISIX 负责处理每次请求。',
            )}
          </p>
        </div>
        <div class="deploy-modes">
          <a
            href="${prefix}/docs/ingress-controller/concepts/deployment-architecture/#admin-api-mode"
            ><img
              alt=""
              height="134"
              loading="lazy"
              src="/marketing/labs/decoupled.svg"
              width="320"
            /><span><b>${t('Configuration sync', '配置同步')}</b>${icon('arrow', 18)}</span>
            <p>
              ${t(
                'In Admin API mode, the controller sends translated routes to APISIX, which stores them in etcd.',
                '在 Admin API 模式下，控制器将路由转换为网关配置，交给 APISIX 存入 etcd。',
              )}
            </p></a
          ><a href="${prefix}/docs/ingress-controller/getting-started/configure-routes/"
            ><img
              alt=""
              height="134"
              loading="lazy"
              src="/marketing/labs/kube-endpoints.svg"
              width="320"
            /><span><b>${t('Request routing', '请求转发')}</b>${icon('arrow', 18)}</span>
            <p>
              ${t(
                'APISIX applies the route’s plugins and forwards requests to the Pods behind the Service.',
                'APISIX 执行路由上的插件策略，将请求转发到 Service 对应的 Pod。',
              )}
            </p></a
          >
        </div>
        <section class="deployment-notes" id="gitops">
          <h3>${t('Release a route with GitOps', 'GitOps 发布与回滚')}</h3>
          <ol>
            <li>
              <strong>${t('Review the change', '审核发布')}</strong>
              <p>
                ${t(
                  'With both Services ready, change the HTTPRoute backend for /orders from orders-v1 to orders-v2. Review and merge the manifest change.',
                  '确认两个 Service 都已就绪，在 HTTPRoute 中把 /orders 的后端从 orders-v1 改为 orders-v2。评审后合并变更。',
                )}
              </p>
              <a href="${prefix}/docs/ingress-controller/getting-started/configure-routes/"
                >${t('See an HTTPRoute manifest', '查看 HTTPRoute 清单示例')}</a
              >
            </li>
            <li>
              <strong>${t('Sync the route', '同步路由')}</strong>
              <p>
                ${t(
                  'Sync the merged revision to Kubernetes with Argo CD. APISIX Ingress Controller watches the HTTPRoute and updates the gateway.',
                  '用 Argo CD 把合并后的版本同步到 Kubernetes。APISIX Ingress Controller 监听 HTTPRoute 变更并更新网关配置。',
                )}
              </p>
              <a href="https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/"
                >${t('Set up Argo CD auto-sync', '设置 Argo CD 自动同步')}</a
              >
            </li>
            <li>
              <strong>${t('Verify live traffic', '验证请求')}</strong>
              <p>
                ${t(
                  'Check GatewayProxy status for sync errors. Send GET /orders through APISIX and confirm the request appears in the orders-v2 logs.',
                  '检查 GatewayProxy 状态，确认没有同步错误。通过 APISIX 发送 GET /orders，在 orders-v2 的日志中找到这次请求。',
                )}
              </p>
              <a href="#case-status">${t('Trace a failed sync', '定位同步失败')}</a>
            </li>
            <li>
              <strong>${t('Roll back', '回滚复验')}</strong>
              <p>
                ${t(
                  'If the check fails, revert the route change in Git. Merge and sync the revert, then repeat the request and check the orders-v1 logs.',
                  '如果验证失败，在 Git 中撤销路由变更。合并并同步回滚提交后，再发一次请求，确认 orders-v1 已收到请求。',
                )}
              </p>
              <a href="https://git-scm.com/docs/git-revert"
                >${t('Use git revert', '使用 git revert')}</a
              >
            </li>
          </ol>
        </section>
        <aside class="fieldnote" id="customer">
          <div class="proof-title">${icon('productLayers', 29)}<b>Unity Group</b></div>
          <div>
            <p>
              ${t(
                'Unity Group lets e-commerce teams manage routes alongside their application manifests. The teams use APISIX metrics in Prometheus to build dashboards and alerts.',
                'Unity Group 的电商团队把路由和应用清单一起维护，并通过 Prometheus 收集 APISIX 指标，建立监控看板和告警。',
              )}
            </p>
            <a href="/blog/2023/04/07/apisix-unity-group-q&amp;a/"
              >${t('Read the 2023 case study', '阅读 2023 年客户案例（英文）')}${icon(
                'arrow',
                16,
              )}</a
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
                  'Which component handles application traffic?',
                  '哪个组件负责处理应用流量？',
                )}${icon('down', 18)}
              </summary>
              <p>
                ${t(
                  'APISIX proxies client requests to the backends. The controller watches Kubernetes resources and sends configuration updates to APISIX.',
                  'APISIX 接收客户端请求并转发到后端。控制器监听 Kubernetes 资源变化，向 APISIX 同步配置。',
                )}
              </p>
              <a
                class="text-link"
                href="${prefix}/docs/ingress-controller/concepts/deployment-architecture/"
                >${t('Learn more →', '深入了解 →')}</a
              >
            </details>
            <details>
              <summary>
                ${t('Can I keep my Ingress rules?', '可以沿用现有的 Ingress 规则吗？')}${icon(
                  'down',
                  18,
                )}
              </summary>
              <p>
                ${t(
                  'Yes. Use native Ingress v1 with the APISIX IngressClass and map annotations specific to your previous controller to APISIX policies.',
                  '可以。为原生 Ingress v1 指定 APISIX 对应的 IngressClass，并将原控制器专有的注解逐项映射到 APISIX 策略。',
                )}
              </p>
              <a
                class="text-link"
                href="${prefix}/docs/ingress-controller/getting-started/configure-routes/"
                >${t('Learn more →', '深入了解 →')}</a
              >
            </details>
            <details>
              <summary>
                ${t('Which Gateway API routes can I use?', '支持哪些 Gateway API 路由？')}${icon(
                  'down',
                  18,
                )}
              </summary>
              <p>
                ${t(
                  'HTTPRoute, GRPCRoute, TLSRoute, TCPRoute and UDPRoute are supported. Layer 4 routing requires Gateway API 1.6 or later.',
                  '支持 HTTPRoute、GRPCRoute、TLSRoute、TCPRoute 和 UDPRoute。四层路由要求 Gateway API 1.6 或更高版本。',
                )}
              </p>
              <a class="text-link" href="${prefix}/docs/ingress-controller/concepts/gateway-api/"
                >${t('Learn more →', '深入了解 →')}</a
              >
            </details>
            <details>
              <summary>
                ${t('How does routing follow new Pods?', '新增 Pod 后，路由如何跟随变化？')}${icon(
                  'down',
                  18,
                )}
              </summary>
              <p>
                ${t(
                  'The controller watches EndpointSlices and updates upstream targets as Pods change. The route keeps its Service reference.',
                  '控制器监听 EndpointSlice，随 Pod 增减更新上游节点。路由继续引用原有 Service。',
                )}
              </p>
              <a class="text-link" href="${prefix}/docs/ingress-controller/concepts/resources/"
                >${t('Learn more →', '深入了解 →')}</a
              >
            </details>
          </div>
        </div>
      </div>
    </section>

    ${finish(
      t('Publish your first Kubernetes Service.', '发布第一个 Kubernetes 服务。'),
      t(
        '/docs/ingress-controller/getting-started/configure-routes/',
        '/zh/docs/ingress-controller/getting-started/configure-routes/',
      ),
      t('Create a route', '创建路由'),
      'https://github.com/apache/apisix-ingress-controller',
      t('View on GitHub ↗', '在 GitHub 上查看 ↗'),
    )}`;
  return { title, description, content };
}
