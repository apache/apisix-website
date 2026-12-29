import { icon, artwork, capability, finish } from './components.mjs';

export default function page({ counts, t, prefix }) {
  const title = t(
    'Open Source AI Gateway for LLMs and Agents | Apache APISIX',
    '开源 AI 网关与 MCP 工具 | Apache APISIX',
  );
  const description = t(
    'Route LLM traffic and expose APIs as MCP tools with Apache APISIX AI Gateway. Reuse API authentication and monitoring, filter prompts and set token quotas.',
    'Apache APISIX 开源 AI 网关统一管理业务 API、大模型和 MCP 工具。复用认证与监控，按需组合模型路由、令牌配额、提示词防护和响应缓存。',
  );
  const content = /* HTML */ `<section class="opening">
      <div class="wrap front">
        <div class="position">
          <h1>
            <span class="kicker">Apache APISIX AI Gateway</span>${t('One gateway for', '一个网关，')}<br /><em
              >${t('APIs and AI.', '连接 API 与 AI。')}</em
            >
          </h1>
          <p class="pitch">
            ${t(
              'Connect applications and agents to your APIs, LLMs and MCP tools. Route across models, guard prompts and set token limits with the same open-source gateway that already protects your services.',
              '让应用和智能体通过同一个开源 AI 网关访问业务 API、大模型和 MCP 工具。沿用现有认证和监控，按需开启模型路由、提示词防护与令牌限额。',
            )}
          </p>
          <div class="buttons">
            <a
              class="btn red"
              href="${t('/docs/apisix/plugins/ai-proxy/#examples', '/zh/docs/apisix/plugins/ai-proxy/#示例')}"
              >${t('Get started', '快速接入')}${icon('arrow', 18)}</a
            ><a class="btn line" href="#features"
              >${t('Explore capabilities', '探索 AI 能力')}${icon('down', 17)}</a
            >
          </div>
        </div>
        <div
          aria-label="${t(
            'APISIX authenticates calls from applications, agents and developers and routes them to models, services and MCP tools.',
            'APISIX 对应用、智能体及开发者请求进行认证，再路由至模型、业务服务与 MCP 工具。',
          )}"
          class="fabric"
          role="img"
        >
          ${artwork('wiring')}
          <div class="face lhs hi">
            <div class="tile">${icon('apps', 29)}</div>
            <span>${t('Applications', '应用')}</span>
          </div>
          <div class="face lhs mid">
            <div class="tile">${icon('agents', 29)}</div>
            <span>${t('AI agents', '智能体')}</span>
          </div>
          <div class="face lhs lo">
            <div class="tile">${icon('terminal', 29)}</div>
            <span>${t('Developers', '开发者')}</span>
          </div>
          <div class="processor">
            <div class="plate"><img alt="" height="25" src="/assets/apisix.svg" width="28" />APISIX</div>
            <div class="policies">
              <div>${icon('auth', 18)}<span>${t('Authentication', '身份认证')}</span><i></i></div>
              <div>${icon('route', 18)}<span>${t('Model routing', '模型路由')}</span><i></i></div>
              <div>${icon('quota', 18)}<span>${t('Token quotas', '令牌配额')}</span><i></i></div>
              <div>${icon('guard', 18)}<span>${t('Prompt controls', '提示词防护')}</span><i></i></div>
              <div>${icon('metrics', 18)}<span>${t('Observability', '可观测性')}</span><i></i></div>
            </div>
          </div>
          <div class="face rhs hi">
            <div class="tile cloud">
              <img alt="" height="23" src="/marketing/models/openai_small.svg" width="23" /><img
                alt=""
                height="23"
                src="/marketing/models/anthropic.svg"
                width="23"
              /><img alt="" height="23" src="/marketing/models/deepseek.svg" width="23" /><img
                alt=""
                height="23"
                src="/marketing/models/bedrock.svg"
                width="23"
              />
            </div>
            <span>${t('AI models', 'AI 模型')}</span>
          </div>
          <div class="face rhs mid">
            <div class="tile">${icon('api', 29)}</div>
            <span>${t('Backend APIs', '业务 API')}</span>
          </div>
          <div class="face rhs lo">
            <div class="tile">${icon('mcp', 29)}</div>
            <span>${t('MCP tools', 'MCP 工具')}</span>
          </div>
        </div>
      </div>
      <div class="evidence wrap">
        <a href="${prefix}/plugins/"
          ><b>${counts.plugins}</b><span>${t('Gateway plugins ', '网关插件 ')}${icon('arrow', 15)}</span></a
        ><a href="${prefix}/plugins/#AI"
          ><b>${counts.ai}</b><span>${t('AI &amp; MCP plugins ', 'AI 与 MCP 插件 ')}${icon('arrow', 15)}</span></a
        ><a
          href="${t(
            '/docs/apisix/plugins/ai-proxy/#request-protocol-detection',
            '/zh/docs/apisix/plugins/ai-proxy/#请求协议检测',
          )}"
          ><b>5</b><span>${t('Model request formats ', '模型请求格式 ')}${icon('arrow', 15)}</span></a
        ><a href="https://www.apache.org/licenses/LICENSE-2.0"
          ><b>Apache 2.0</b><span>${t('Open-source license ', '开源许可证 ')}${icon('arrow', 15)}</span></a
        >
      </div>
      <div class="modelbar wrap">
        <a href="#providers">${t('Model providers ', '接入模型服务 ')}<span>↗</span></a
        ><a
          href="${t(
            '/docs/apisix/plugins/ai-proxy/#proxy-to-openai',
            '/zh/docs/apisix/plugins/ai-proxy/#代理到-openai',
          )}"
          ><img alt="" height="30" src="/marketing/models/openai_small.svg" width="30" />OpenAI</a
        >
        <a
          href="${t(
            '/docs/apisix/plugins/ai-proxy/#proxy-to-anthropic',
            '/zh/docs/apisix/plugins/ai-proxy/#代理到-anthropic',
          )}"
          ><img alt="" height="30" src="/marketing/models/anthropic.svg" width="30" />Anthropic</a
        >
        <a
          href="${t(
            '/docs/apisix/plugins/ai-proxy/#proxy-to-deepseek',
            '/zh/docs/apisix/plugins/ai-proxy/#代理到-deepseek',
          )}"
          ><img alt="" height="30" src="/marketing/models/deepseek.svg" width="30" />DeepSeek</a
        >
        <a
          href="${t(
            '/docs/apisix/plugins/ai-proxy/#proxy-to-azure-openai',
            '/zh/docs/apisix/plugins/ai-proxy/#代理到-azure-openai',
          )}"
          ><img alt="" height="30" src="/marketing/models/microsoft_azure.svg" width="30" />Azure OpenAI</a
        >
        <a
          href="${t(
            '/docs/apisix/plugins/ai-proxy/#proxy-to-amazon-bedrock',
            '/zh/docs/apisix/plugins/ai-proxy/#代理到-amazon-bedrock',
          )}"
          ><img alt="" height="30" src="/marketing/models/bedrock.svg" width="30" />Amazon Bedrock</a
        >
      </div>
    </section>

    <section class="reuse" id="why-apisix">
      <div class="wrap stage">
        <div class="choices">
          <p class="kicker">${t('Why Apache APISIX', '为什么选择 APISIX')}</p>
          <h2>${t('Bring AI to the gateway you already run.', '为正在使用的网关加上 AI 能力。')}</h2>
          <div aria-label="${t('Explore use cases', '选择场景')}" class="case-buttons" role="group">
            <button aria-controls="case-identity" aria-pressed="true" data-view="identity" type="button">
              ${icon('key', 22)}${t(' Keep your API keys ', ' 沿用现有 API 密钥 ')}${icon('arrow', 20)}</button
            ><button aria-controls="case-tools" aria-pressed="false" data-view="tools" type="button">
              ${icon('mcp', 22)}${t(' Turn APIs into MCP tools ', ' 把现有 API 变成 MCP 工具 ')}${icon(
                'arrow',
                20,
              )}</button
            ><button aria-controls="case-monitor" aria-pressed="false" data-view="monitor" type="button">
              ${icon('metrics', 22)}${t(' Keep your monitoring stack ', ' 复用现有监控体系 ')}${icon(
                'arrow',
                20,
              )}</button
            ><button aria-controls="case-backup" aria-pressed="false" data-view="backup" type="button">
              ${icon('route', 22)}${t(' Switch providers at a limit ', ' 配额耗尽时切换模型 ')}${icon(
                'arrow',
                20,
              )}
            </button>
          </div>
        </div>
        <div class="scenes">
          <article class="scene" id="case-identity">
            <h3>${t('One identity, two kinds of limits', '同一身份，两种用量控制')}</h3>
            <div aria-hidden="true" class="chain identity">
              ${artwork('route-lines')}
              <div class="point">
                <div>${icon('key', 29)}</div>
                <b>${t('API key', 'API 密钥')}</b><small>${t('APISIX consumer', '识别调用方')}</small>
              </div>
              <div class="point">
                <div>${icon('api', 29)}</div>
                <b>${t('Service API', '业务 API')}</b><small>${t('Count requests', '按请求次数限流')}</small>
              </div>
              <div class="point">
                <div>${icon('model', 29)}</div>
                <b>${t('Model API', '模型 API')}</b><small>${t('Count tokens', '按令牌用量限流')}</small>
              </div>
            </div>
            <p>
              ${t(
                'Give each application a token quota tied to its existing APISIX identity. Teams can share a model endpoint without sharing one allowance.',
                '让应用沿用 APISIX 中的调用方身份。即使多个团队访问同一模型入口，也能分别设置令牌配额。',
              )}
            </p>
            <a href="${prefix}/docs/apisix/plugins/ai-proxy-multi/#${t('load-balance-and-rate-limit-by-consumers', '按消费者进行负载均衡和速率限制')}"
              >${t('See per-consumer quotas ', '查看调用方配额示例 ')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-tools">
            <h3>${t('From an OpenAPI operation to a tool', '从 OpenAPI 操作到工具调用')}</h3>
            <div aria-hidden="true" class="chain tools">
              ${artwork('requests')}
              <div class="point">
                <div>${icon('agents', 29)}</div>
                <b>MCP client</b><small>tools/call</small>
              </div>
              <div class="point">
                <div>${icon('mcp', 29)}</div>
                <b>${t('MCP route', 'MCP 路由')}</b><small>${t('Auth + limits', '认证与限流')}</small>
              </div>
              <div class="point">
                <div>${icon('api', 29)}</div>
                <b>Petstore API</b><small>findPetsByStatus</small>
              </div>
            </div>
            <p>
              ${t(
                'Publish operations from a trusted OpenAPI document. APISIX runs the MCP server and applies authentication and rate limits to the route before tools are called.',
                '从可信的 OpenAPI 文档生成工具。APISIX 直接提供 MCP 服务，在调用工具前执行路由级认证和限流。',
              )}
            </p>
            <a href="${prefix}/docs/apisix/plugins/openapi-to-mcp/#${t('serve-an-api-over-streamable-http', '通过-streamable-http-提供-api')}"
              >${t('Explore OpenAPI to MCP ', '查看 OpenAPI 转 MCP ')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-monitor">
            <h3>${t('Follow a slow chat request', '定位一次慢请求')}</h3>
            <div aria-hidden="true" class="chain monitor">
              ${artwork('requests')}
              <div class="point">
                <div>${icon('metrics', 29)}</div>
                <b>Prometheus</b><small>${t('Route latency', '路由延迟')}</small>
              </div>
              <div class="point">
                <div>${icon('route', 29)}</div>
                <b>${t('Chat route', '对话路由')}</b><small>${t('Time window', '异常时间窗口')}</small>
              </div>
              <div class="point">
                <div>${icon('productLayers', 29)}</div>
                <b>Jaeger</b><small>${t('Sampled traces', '采样链路')}</small>
              </div>
            </div>
            <p>
              ${t(
                'Use Prometheus for HTTP latency, token counts and time to first token on streams. When a route slows down, inspect sampled requests in Jaeger.',
                '在 Prometheus 中查看 HTTP 延迟、令牌用量和流式请求的首令牌耗时。发现某条路由变慢时，可在 Jaeger 检查采样请求。',
              )}
            </p>
            <a href="/blog/2026/12/13/ai-gateway-opentelemetry-tracing/"
              >${t('Follow the tracing example ', '查看链路追踪示例 ')}${icon('arrow', 17)}</a
            >
          </article>
          <article class="scene" id="case-backup">
            <h3>${t('One endpoint, two providers', '一个入口，两个模型服务')}</h3>
            <div class="change">
              <button aria-pressed="true" data-request="0" aria-controls="request-0">
                ${t('First request', '首次请求')}</button
              ><button aria-pressed="false" data-request="1" aria-controls="request-1">
                ${t('Next request', '下一次请求')}
              </button>
            </div>
            <div aria-live="polite">
              <div class="dispatch" id="request-0">
                <div aria-hidden="true" class="journey">
                  ${icon('apps', 25)}<i></i
                  ><b><img alt="" height="22" src="/assets/apisix.svg" width="25" />APISIX</b><i></i
                  ><b><img alt="" height="25" src="/marketing/models/openai_small.svg" width="25" />OpenAI</b>
                </div>
                <p>
                  ${t(
                    'OpenAI reports 31 tokens after the first request completes. This exceeds the 10-token quota in the APISIX example.',
                    '首个请求完成后，OpenAI 返回的用量为 31 个令牌，超过示例中该实例的 10 个令牌配额。',
                  )}
                </p>
              </div>
              <div class="dispatch" id="request-1">
                <div aria-hidden="true" class="journey">
                  ${icon('apps', 25)}<i></i
                  ><b><img alt="" height="22" src="/assets/apisix.svg" width="25" />APISIX</b><i></i
                  ><b><img alt="" height="25" src="/marketing/models/deepseek.svg" width="25" />DeepSeek</b>
                </div>
                <p>
                  ${t(
                    'With quota fallback enabled, APISIX sends the next request in that 60-second window to DeepSeek. The application keeps the same endpoint.',
                    '配置配额回退后，在同一 60 秒窗口内，APISIX 将下一个请求转发至 DeepSeek。应用仍然调用原来的地址。',
                  )}
                </p>
              </div>
            </div>
            <a href="${prefix}/docs/apisix/plugins/ai-proxy-multi/#${t('configure-instance-priority-and-rate-limiting', '配置实例优先级和速率限制')}"
              >${t('View the quota example ', '查看配额回退示例 ')}${icon('arrow', 17)}</a
            >
          </article>
        </div>
      </div>
    </section>

    <section class="explore wrap" id="features">
      <div class="centerpiece">
        <p class="kicker">${t('AI capabilities', 'AI 能力')}</p>
        <h2>${t('Choose what each route needs.', '每条路由，按需组合。')}</h2>
        <p>
          ${t(
            'Combine model routing, security and observability on the same route. Explore a capability to see how it works.',
            '模型路由、安全策略和可观测性可以在同一条路由上组合。展开任一能力即可了解实现方式。',
          )}
        </p>
      </div>
      <div class="mosaic">
        ${capability(
          'routing',
          t('Route by intent', '按意图选择模型'),
          t(
            'Send similar prompts to the model that fits the task.',
            '根据提示词语义，为不同任务匹配模型。',
          ),
          t(
            'Use weighted round robin or consistent hashing, or configure semantic routing from prompt similarity to per-instance examples.',
            '使用加权轮询或一致性哈希，或根据提示词与各实例示例的相似度配置语义路由。',
          ),
          t('/docs/apisix/plugins/ai-proxy-multi/', '/zh/docs/apisix/plugins/ai-proxy-multi/'),
          t('Multi-LLM load balancing', '多 LLM 负载均衡'),
        )}${capability(
          'fallback',
          t('Keep requests moving', '应对上游故障'),
          t(
            'Retry selected failures with a backup provider.',
            '指定哪些上游错误可以触发备用服务。',
          ),
          t(
            'Configure bounded retries and fallback strategies for selected upstream failures without changing application endpoints.',
            '针对指定的上游故障配置有限次数的重试和回退策略，无需更改应用访问端点。',
          ),
          t('/docs/apisix/plugins/ai-proxy-multi/', '/zh/docs/apisix/plugins/ai-proxy-multi/'),
          t('Retry and fallback', '重试与回退'),
        )}${capability(
          'quota',
          t('Control token usage', '控制令牌用量'),
          t(
            'Give each consumer a limit, even across nodes.',
            '即使网关有多个节点，也能为调用方共享配额。',
          ),
          t(
            'Track provider-reported token usage with local or Redis-backed counters, then reject subsequent requests after the configured quota is consumed.',
            '使用本地或 Redis 计数器记录提供商返回的 token 用量，并在配置额度耗尽后拒绝后续请求。',
          ),
          t('/docs/apisix/plugins/ai-rate-limiting/', '/zh/docs/apisix/plugins/ai-rate-limiting/'),
          t('Token rate limiting', 'Token 限流'),
        )}${capability(
          'guard',
          t('Filter prompts', '过滤提示词'),
          t('Check input before it reaches the model.', '在输入抵达模型前检查提示词。'),
          t(
            'Apply allow and deny patterns with Prompt Guard, and compose separate plugins for templates, decoration, or moderation.',
            '使用 Prompt Guard 配置允许与拒绝规则，并按需组合模板、装饰或内容审核插件。',
          ),
          t('/docs/apisix/plugins/ai-prompt-guard/', '/zh/docs/apisix/plugins/ai-prompt-guard/'),
          t('Prompt and content controls', '提示词与内容控制'),
        )}${capability(
          'cache',
          t('Reuse answers', '复用模型回答'),
          t('Serve repeat questions from a Redis cache.', '从 Redis 返回缓存结果，减少重复推理。'),
          t(
            'With ai-proxy or ai-proxy-multi, cache completed LLM responses using Redis-backed exact matching and optional semantic matching.',
            '与 ai-proxy 或 ai-proxy-multi 配合，使用 Redis 支持的精确匹配和可选语义匹配缓存完整的 LLM 响应。',
          ),
          t('/docs/apisix/plugins/ai-cache/', '/zh/docs/apisix/plugins/ai-cache/'),
          t('AI response caching', 'AI 响应缓存'),
        )}${capability(
          'mcp',
          t('Connect agent tools', '连接智能体工具'),
          t('Expose existing endpoints to MCP clients.', '让 MCP 客户端使用已有的业务接口。'),
          t(
            'APISIX serves MCP in the gateway process. Authentication and rate limits apply to the route. Group operations by access policy so each tool gets the intended protection.',
            'APISIX 在网关进程内提供 MCP 服务。按访问策略对操作分组，让同一路由上的工具共享认证和限流规则。',
          ),
          t('/docs/apisix/plugins/openapi-to-mcp/', '/zh/docs/apisix/plugins/openapi-to-mcp/'),
          'OpenAPI → MCP',
        )}${capability(
          'rag',
          t('Ground answers in your data', '引入知识库上下文'),
          t(
            'Add context from your knowledge base with Azure AI Search.',
            '使用 Azure AI Search 检索知识，为模型补充上下文。',
          ),
          t(
            'Retrieve relevant passages with Azure AI Search and add them to the request sent to Azure OpenAI.',
            '使用 Azure AI Search 检索相关内容，将结果补充到发给 Azure OpenAI 的请求中。',
          ),
          t('/docs/apisix/plugins/ai-rag/', '/zh/docs/apisix/plugins/ai-rag/'),
          'AI RAG',
        )}${capability(
          'lakera',
          t('Inspect content', '审查输入与输出'),
          t(
            'Scan prompts and model responses with Lakera Guard.',
            '使用 Lakera Guard 检查提示词和模型响应。',
          ),
          t(
            'Pair ai-proxy or ai-proxy-multi with the Lakera Guard v2 API to inspect requests, responses or both.',
            '与 ai-proxy 或 ai-proxy-multi 配合，使用 Lakera Guard v2 API 检查模型请求、响应或两者。',
          ),
          t('/docs/apisix/plugins/ai-lakera-guard/', '/zh/docs/apisix/plugins/ai-lakera-guard/'),
          t('Lakera Guard integration', 'Lakera Guard 集成'),
        )}${capability(
          'observability',
          t('See model usage', '看清模型用量'),
          t('Track token usage and latency by model.', '按模型查看令牌消耗与请求延迟。'),
          t(
            'Record model, latency, token usage, and time-to-first-token summaries when AI proxy logging is enabled.',
            '启用 AI 代理日志后，记录模型、延迟、token 用量和首 token 响应时间等摘要。',
          ),
          t('/docs/apisix/plugins/ai-proxy/', '/zh/docs/apisix/plugins/ai-proxy/'),
          t('Token observability', 'Token 可观测性'),
        )}
      </div>
      <a class="more" href="${prefix}/plugins/#AI"
        >${t('Explore all 13 AI and MCP plugins', '查看全部 13 个 AI 与 MCP 插件')}${icon('arrow', 18)}</a
      >
    </section>

    <section class="deployment" id="deployment">
      <div class="wrap">
        <div class="centerpiece">
          <p class="kicker">${t('Self-hosted · Apache 2.0', '自托管 · Apache 2.0')}</p>
          <h2>${t('Run APISIX where your APIs live.', '在现有基础设施上部署 APISIX。')}</h2>
          <p>
            ${t(
              'Choose how to manage configuration and where to run the gateway. Keep control of your deployment as your AI workloads grow.',
              '从独立实例到 Kubernetes 集群，自主选择网关的运行环境和配置管理方式。',
            )}
          </p>
        </div>
        <div class="deploy-modes">
          <a href="${prefix}/docs/apisix/deployment-modes/#standalone"
            ><img alt="" height="134" loading="lazy" src="/marketing/labs/standalone.svg" width="320" /><span
              ><b>${t('Standalone', '独立部署')}</b>${icon('arrow', 18)}</span
            >
            <p>
              ${t(
                'Load routes and AI policies from local files without running etcd.',
                '用本地文件管理路由和 AI 策略，无需运行 etcd。',
              )}
            </p></a
          ><a href="${prefix}/docs/apisix/deployment-modes/#decoupled"
            ><img alt="" height="134" loading="lazy" src="/marketing/labs/decoupled.svg" width="320" /><span
              ><b>${t('Separate control and traffic', '控制面与数据面分离')}</b>${icon('arrow', 18)}</span
            >
            <p>
              ${t(
                'Manage configuration on a control plane while data planes serve requests.',
                '在控制面集中管理配置，由数据面处理实际请求。',
              )}
            </p></a
          ><a href="${prefix}/docs/ingress-controller/overview/"
            ><img alt="" height="134" loading="lazy" src="/marketing/labs/kubernetes.svg" width="320" /><span
              ><b>Kubernetes</b>${icon('arrow', 18)}</span
            >
            <p>
              ${t(
                'Use the APISIX Ingress Controller with Ingress or Gateway API resources.',
                '通过 APISIX Ingress Controller 使用 Ingress 或 Gateway API 资源。',
              )}
            </p></a
          >
        </div>
        <aside class="fieldnote">
          <div class="proof-title">
            ${icon('productLayers', 29)}<span>${t('Tencent Cloud ', '腾讯云 ')}<b>TI-ONE</b></span>
          </div>
          <div>
            <p>
              ${t(
                'Tencent Cloud used APISIX on Kubernetes to handle HTTP, gRPC and WebSocket traffic for its TI-ONE machine learning platform.',
                '腾讯云 TI-ONE 机器学习平台在 Kubernetes 上使用 APISIX，统一处理 HTTP、gRPC 和 WebSocket 流量。',
              )}
            </p>
            <a href="${prefix}/blog/2021/09/16/tencent-cloud/"
              >${t('Read the 2021 infrastructure story ', '阅读 2021 年平台架构案例 ')}${icon('arrow', 16)}</a
            >
          </div>
        </aside>
      </div>
    </section>

    <section class="questions-v4 wrap">
      <div class="reference-group">
        <div class="ref-choices">
          <p class="kicker">${t('Learn more', '进一步了解')}</p>
          <h2 id="${t('frequently-asked-questions', '常见问题')}">
            ${t('Frequently asked questions', '常见问题')}
          </h2>
          <div class="show-reading">
            <button aria-pressed="true" data-show="common-questions" aria-controls="common-questions">
              ${t('FAQ', '问答')}</button
            ><button aria-pressed="false" data-show="reference" aria-controls="reference">
              ${t('Technical details', '技术细节')}
            </button>
          </div>
        </div>
        <div class="reading">
          <div id="common-questions">
            <div class="answers">
              <details>
                <summary>
                  ${t(
                    'How is an AI gateway different from an API gateway?',
                    'AI 网关与 API 网关有什么区别？',
                  )}${icon('chevron', 18)}
                </summary>
                <p>
                  ${t(
                    'An API gateway routes and protects requests to services. An AI gateway adds model-specific operations such as choosing a provider, checking prompts and counting tokens. APISIX handles both using ',
                    'API 网关负责服务请求的路由和安全控制。AI 网关进一步支持模型选择、提示词检查和令牌计数。APISIX 通过',
                  )}<a href="${prefix}/plugins/#AI">${t('plugins', '插件')}</a>${t('.', '处理两类流量。')}
                </p>
              </details>
              <details>
                <summary>
                  ${t('Which LLM providers can I connect?', '可以接入哪些模型提供商？')}${icon('chevron', 18)}
                </summary>
                <p>
                  ${t(
                    'The <a href="/docs/apisix/plugins/ai-proxy/">ai-proxy documentation</a> lists OpenAI, DeepSeek, Azure, Anthropic, OpenRouter, Gemini, Vertex AI, Amazon Bedrock and other compatible endpoints. Match each provider to its request format.',
                    '<a href="/zh/docs/apisix/plugins/ai-proxy/">ai-proxy 插件文档</a>列出了 OpenAI、DeepSeek、Anthropic、Gemini 等提供商和兼容接口。可为各个提供商匹配相应的请求格式。',
                  )}
                </p>
              </details>
              <details>
                <summary>
                  ${t('When should I use ai-proxy-multi?', '什么情况下应使用 ai-proxy-multi？')}${icon(
                    'chevron',
                    18,
                  )}
                </summary>
                <p>
                  ${t(
                    'Use ',
                    '当同一条路由需要在多个模型实例之间分配请求，或希望在提供商不可用时切换到备用模型，可以使用 ',
                  )}<a href="${prefix}/docs/apisix/plugins/ai-proxy-multi/">ai-proxy-multi</a>${t(
                    ' to distribute requests across multiple instances. Choose a routing algorithm with the retry, fallback and health check behavior your service needs.',
                    '。',
                  )}
                </p>
              </details>
              <details>
                <summary>
                  ${t('Can several gateways share a token quota?', '多个网关节点能共享令牌配额吗？')}${icon(
                    'chevron',
                    18,
                  )}
                </summary>
                <p>
                  ${t(
                    'Yes. Local counters are separate on each node. Configure a shared ',
                    '可以。本地计数器按节点独立计数。使用 ',
                  )}<a
                    href="${t(
                      '/docs/apisix/plugins/ai-rate-limiting/#share-rate-limiting-counters-across-nodes-with-redis',
                      '/zh/docs/apisix/plugins/ai-rate-limiting/',
                    )}"
                    >${t('Redis counter', 'ai-rate-limiting')}</a
                  >${t(' for a quota across nodes.', ' 配置 Redis 后可以跨节点共享计数。')}
                </p>
              </details>
            </div>
          </div>
          <div class="references" id="reference">
            <details class="resource" id="what-is-an-ai-gateway">
              <summary>
                <h2${t('', ' id="什么是-ai-网关"')}>
                  ${t('What is an AI gateway?', '什么是 AI 网关？')}
                </h2>
                ${icon('plus', 19)}
              </summary>
              <div class="inside">
                <div>
                  <p class="kicker">${t('AI Gateway explained', 'AI 网关解析')}</p>
                  <p>
                    ${t(
                      'An AI gateway is a traffic control layer between applications and model providers. It gives teams one place to apply provider access, routing, usage limits, prompt processing, and telemetry to model requests.',
                      'AI 网关是位于应用与模型提供商之间的流量控制层，让团队可以集中为模型请求配置提供商接入、路由、用量限制、提示词处理和遥测能力。',
                    )}
                  </p>
                  <p>
                    ${t(
                      'APISIX handles model routing, token limits and telemetry at the gateway. Application teams control user permissions, select tools, orchestrate agent workflows and evaluate model quality.',
                      'APISIX 在网关统一管理模型路由、令牌配额与监控。应用团队可以专注于用户授权、工具选择、智能体工作流编排和模型质量评估。',
                    )}
                  </p>
                  <div class="context-links">
                    <a class="text-link" href="${prefix}/blog/2025/03/06/what-is-an-ai-gateway/"
                      >${t(' Understand how AI gateways work ', ' 了解 AI 网关如何工作 ')}<span
                        aria-hidden="true"
                        >→</span
                      >
                    </a>
                    <a
                      class="text-link"
                      href="${prefix}/blog/2025/03/21/ai-gateway-vs-api-gateway-differences-explained/"
                      >${t(' Compare AI gateways and API gateways ', ' 比较 AI 网关与 API 网关 ')}<span
                        aria-hidden="true"
                        >→</span
                      >
                    </a>
                  </div>
                </div>
              </div>
            </details>
            <details class="resource" id="platform">
              <summary>
                <h2 id="${t('manage-api-and-ai-traffic-together', '统一管理-api-与-ai-流量')}">
                  ${t('Manage API and AI traffic together', '统一管理 API 与 AI 流量')}
                </h2>
                ${icon('plus', 19)}
              </summary>
              <div class="inside">
                <div class="container">
                  <div class="section-heading">
                    <p class="kicker">${t('One gateway, two workloads', '一个网关，两类流量')}</p>
                    <p>
                      ${t(
                        'Keep the routing, security, observability, and operations model your teams already use while adding LLM traffic.',
                        '在接入 LLM 流量的同时，继续使用团队熟悉的路由、安全、可观测和运维体系。',
                      )}
                    </p>
                  </div>
                  <dl aria-label="${t('AI Gateway facts', 'AI 网关数据')}" class="hero-facts">
                    <div>
                      <dt>Apache 2.0</dt>
                      <dd>${t('open-source license', '开源许可证')}</dd>
                    </div>
                    <div>
                      <dt>100+</dt>
                      <dd>${t('gateway plugins', '网关插件')}</dd>
                    </div>
                    <div>
                      <dt>API + AI</dt>
                      <dd>${t('traffic in one gateway', '统一承载两类流量')}</dd>
                    </div>
                  </dl>
                  <div class="advantage-grid">
                    <article class="advantage primary">
                      <p class="metric">Apache APISIX</p>
                      <h3>${t('Open-source deployment control', '开源部署控制')}</h3>
                      <p>
                        ${t(
                          'Run the Apache 2.0-licensed gateway in infrastructure you control and extend it through its open plugin model.',
                          '在自主管理的基础设施中运行 Apache 2.0 许可的网关，并通过开放插件模型进行扩展。',
                        )}
                      </p>
                    </article>
                    <article class="advantage">
                      <p class="metric">100+</p>
                      <h3>${t('Gateway capabilities', '网关能力')}</h3>
                      <p>
                        ${t(
                          'Authentication, traffic control, observability, serverless, and AI plugins.',
                          '覆盖认证、流量控制、可观测、Serverless 和 AI 的插件。',
                        )}
                      </p>
                    </article>
                    <article class="advantage visual">
                      <h3>${t('Open AI plugin ecosystem', '开放的 AI 插件生态')}</h3>
                      <p>
                        ${t(
                          'Combine AI plugins for provider access, routing, token controls, retrieval augmentation, prompt processing, moderation, and gateway logging.',
                          '按需组合 AI 插件，实现提供商接入、路由、token 控制、检索增强、提示词处理、内容审核和网关日志。',
                        )}
                      </p>
                      <img
                        alt="${t('AI plugin icons', 'AI 插件图标')}"
                        height="51"
                        loading="lazy"
                        src="/img/ai-gateway/ai-llms.svg"
                        width="452"
                      />
                    </article>
                  </div>
                </div>
              </div>
            </details>
            <details class="resource" id="plugin-reference">
              <summary>
                <h2
                  id="${t(
                    'reliability-control-and-visibility-at-the-gateway',
                    '在网关层获得可靠性-控制力与可见性',
                  )}"
                >
                  ${t(
                    'Reliability, control, and visibility at the gateway',
                    '在网关层获得可靠性、控制力与可见性',
                  )}
                </h2>
                ${icon('plus', 19)}
              </summary>
              <div class="inside">
                <p class="kicker">${t('Built for production AI traffic', '为生产级 AI 流量而生')}</p>
                <p class="lead">
                  ${t(
                    'Use Apache APISIX as an open-source AI and LLM gateway for multi-provider proxying, load balancing, retries, token limits, prompt controls, RAG, and gateway-level observability.',
                    '使用 Apache APISIX 构建开源 AI 与 LLM 网关，提供多提供商代理、负载均衡、重试、token 限制、提示词控制、RAG 和网关层可观测能力。',
                  )}
                </p>
                <div class="capability-table-wrap">
                  <table class="capability-table">
                    <thead>
                      <tr>
                        <th scope="col">${t('Requirement', '需求')}</th>
                        <th scope="col">${t('APISIX plugin', 'APISIX 插件')}</th>
                        <th scope="col">${t('What it configures', '配置内容')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          ${t(' Connect to model providers ', ' 连接模型提供商 ')}<a
                            class="cookbook-link"
                            href="${prefix}/cookbooks/localai-chat-completions/"
                            >${t(' Proxy LocalAI chat completions ', ' 代理 LocalAI 聊天补全请求 ')}</a
                          >
                        </td>
                        <td>
                          <a href="${prefix}/docs/apisix/plugins/ai-proxy/"><code>ai-proxy</code></a>
                        </td>
                        <td>
                          ${t(
                            'Connect to OpenAI, Anthropic and OpenAI-compatible endpoints.',
                            '接入 OpenAI、Anthropic 和兼容 OpenAI 的服务。',
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>${t(' Route across model instances  ', ' 在模型实例间路由  ')}</td>
                        <td>
                          <a href="${prefix}/docs/apisix/plugins/ai-proxy-multi/"
                            ><code>ai-proxy-multi</code></a
                          >
                        </td>
                        <td>
                          ${t(
                            'Choose a load balancing or semantic routing algorithm to match your retry and health check requirements.',
                            '按重试和健康检查需求选择相应的负载均衡或语义路由算法。',
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          ${t(' Control token consumption ', ' 控制 token 消耗 ')}<a
                            class="cookbook-link"
                            href="${prefix}/cookbooks/redis-shared-token-quota/"
                            >${t(' Share a token quota with Redis ', ' 用 Redis 共享 token 配额 ')}</a
                          >
                        </td>
                        <td>
                          <a href="${prefix}/docs/apisix/plugins/ai-rate-limiting/"
                            ><code>ai-rate-limiting</code></a
                          >
                        </td>
                        <td>
                          ${t(
                            'Count provider-reported token usage and reject subsequent requests after the configured quota is consumed.',
                            '记录提供商返回的 token 用量，并在配置额度耗尽后拒绝后续请求。',
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>${t(' Add retrieval context  ', ' 增加检索上下文  ')}</td>
                        <td>
                          <a href="${prefix}/docs/apisix/plugins/ai-rag/"><code>ai-rag</code></a>
                        </td>
                        <td>
                          ${t(
                            'Add context from Azure AI Search to requests for Azure OpenAI.',
                            '为 Azure OpenAI 请求补充 Azure AI Search 检索到的上下文。',
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>${t(' Check prompt patterns  ', ' 检查提示词规则  ')}</td>
                        <td>
                          <a href="${prefix}/docs/apisix/plugins/ai-prompt-guard/"
                            ><code>ai-prompt-guard</code></a
                          >
                        </td>
                        <td>
                          ${t(
                            'Allow or deny requests using configured regular-expression patterns.',
                            '使用已配置的正则表达式规则允许或拒绝请求。',
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          ${t(' Cache completed responses ', ' 缓存完整响应 ')}<a
                            class="cookbook-link"
                            href="${prefix}/cookbooks/redis-ai-cache/"
                            >${t(' Cache LLM responses with Redis ', ' 用 Redis 缓存 LLM 响应 ')}</a
                          >
                        </td>
                        <td>
                          <a href="${prefix}/docs/apisix/plugins/ai-cache/"><code>ai-cache</code></a>
                        </td>
                        <td>
                          ${t(
                            'Pair with ai-proxy or ai-proxy-multi for Redis-backed exact and optional semantic caching.',
                            '与 ai-proxy 或 ai-proxy-multi 配合，实现 Redis 支持的精确缓存和可选语义缓存。',
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>${t(' Inspect prompts and responses  ', ' 检查提示词与模型响应  ')}</td>
                        <td>
                          <a href="${prefix}/docs/apisix/plugins/ai-lakera-guard/"
                            ><code>ai-lakera-guard</code></a
                          >
                        </td>
                        <td>
                          ${t(
                            'Pair with ai-proxy or ai-proxy-multi to scan requests and responses through the Lakera Guard v2 API.',
                            '与 ai-proxy 或 ai-proxy-multi 配合，通过 Lakera Guard v2 API 检查请求和响应。',
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
            <details class="resource" id="architecture">
              <summary>
                <h2 id="${t('a-control-point-between-applications-and-models', '连接应用与模型的统一控制点')}">
                  ${t('A control point between applications and models', '连接应用与模型的统一控制点')}
                </h2>
                ${icon('plus', 19)}
              </summary>
              <div class="inside">
                <p class="kicker">${t('Architecture', '架构')}</p>
                <picture>
                  <source
                    height="1352"
                    media="(max-width: 700px)"
                    srcset="/img/ai-gateway/architecture-mobile.png"
                    width="700"
                  />
                  <img
                    alt="${t('Apache APISIX AI Gateway architecture', 'Apache APISIX AI 网关架构')}"
                    class="architecture-image"
                    height="750"
                    loading="lazy"
                    src="/img/ai-gateway/architecture.png"
                    width="1200"
                  />
                </picture>
              </div>
            </details>
            <details class="resource" id="providers">
              <summary>
                <h2
                  id="${t(
                    'connect-supported-and-openai-compatible-providers',
                    '连接已支持及-openai-兼容的提供商',
                  )}"
                >
                  ${t('Connect cloud and self-hosted models', '连接云端和自托管模型')}
                </h2>
                ${icon('plus', 19)}
              </summary>
              <div class="inside">
                <div class="container provider-layout">
                  <div>
                    <p class="kicker">${t('Provider choice', '模型选择')}</p>
                    <p>
                      ${t(
                        'Connect providers such as OpenAI, DeepSeek and Anthropic with AI Proxy. Add hosted or self-managed models through OpenAI-compatible endpoints and choose a provider for each route.',
                        '通过 AI Proxy 接入 OpenAI、DeepSeek、Anthropic 等提供商。使用兼容 OpenAI 的端点连接其他云端和自托管模型，按路由选择模型服务。',
                      )}
                    </p>
                    <a class="text-link" href="${prefix}/blog/2025/02/24/apisix-ai-gateway-features/"
                      >${t(' See the AI Gateway capabilities ', ' 了解 AI 网关能力 ')}<span aria-hidden="true"
                        >→</span
                      >
                    </a>
                    <a class="text-link" href="${prefix}/blog/2025/03/06/what-is-an-ai-gateway/"
                      >${t(' What is an AI gateway? ', ' 什么是 AI 网关？ ')}<span aria-hidden="true">→</span>
                    </a>
                    <a class="text-link" href="/learning-center/mcp-protocol-ai-gateway/"
                      >${t(' Read the AI Gateway learning guide ', ' 阅读 AI 网关学习指南 ')}<span
                        aria-hidden="true"
                        >→</span
                      >
                    </a>
                    <a class="text-link" href="${prefix}/docs/apisix/plugins/ai-proxy/"
                      >${t(' Explore the AI proxy plugin docs ', ' 查看 AI 代理插件文档 ')}<span
                        aria-hidden="true"
                        >→</span
                      >
                    </a>
                    <a class="text-link" href="${prefix}/cookbooks/ai-gateway-grafana/"
                      >${t(' Monitor AI Gateway routes with Grafana ', ' 用 Grafana 监控 AI 网关路由 ')}<span
                        aria-hidden="true"
                        >→</span
                      >
                    </a>
                  </div>
                  <img
                    alt="${t('Supported LLM providers', '支持的 LLM 提供商')}"
                    height="462"
                    loading="lazy"
                    src="/img/ai-gateway/providers.avif"
                    width="633"
                  />
                </div>
              </div>
            </details>
            <details class="resource" id="mode-1">
              <summary>
                <h2 id="${t('how-do-i-limit-token-usage', '如何控制令牌用量')}">
                  ${t('How do I limit token usage?', '如何控制令牌用量？')}
                </h2>
                ${icon('plus', 19)}
              </summary>
              <div class="inside">
                <div class="token-example">
                  <div>
                    <p>
                      ${t(
                        'Add ai-rate-limiting to a route with an AI proxy. This example uses a local counter with a 1,000-token budget per 60 seconds. The request that crosses the limit can finish. Subsequent requests receive HTTP 429.',
                        '在已配置模型代理的路由上启用 ai-rate-limiting。示例为每个节点设置每 60 秒 1,000 个令牌的配额。跨过配额的请求可以完成，后续请求会收到 HTTP 429。',
                      )}
                    </p>
                    <a class="more" href="${prefix}/docs/apisix/plugins/ai-rate-limiting/"
                      >${t('See the full plugin configuration', '查看完整插件配置')}${icon('arrow', 16)}</a
                    >
                  </div>
                  <div class="code">
                    <div>
                      ${icon('term', 16)} Plugin excerpt · JSON<button data-copy type="button">
                        ${icon('copy', 15)}<span>${t('Copy', '复制')}</span>
                      </button>
                    </div>
                    <pre><code>{
  <span class="field">"ai-rate-limiting"</span>: {
    <span class="field">"limit"</span>: 1000,
    <span class="field">"time_window"</span>: 60,
    <span class="field">"limit_strategy"</span>: <span class="value">"total_tokens"</span>,
    <span class="field">"rejected_code"</span>: 429
  }
}</code></pre>
                  </div>
                </div>
              </div>
            </details>
          </div>
        </div>
      </div>
    </section>

    ${finish(
      t('Put your first model behind APISIX.', '用 APISIX 接入第一个模型。'),
      t(
        '/docs/apisix/plugins/ai-proxy/#proxy-to-openai',
        '/zh/docs/apisix/plugins/ai-proxy/#代理到-openai',
      ),
      t('Connect a model', '接入模型'),
      'https://github.com/apache/apisix',
      t('View on GitHub ↗', '在 GitHub 上查看 ↗'),
    )}`;
  return { title, description, content };
}
