# 开源 AI 网关与 MCP 工具 | Apache APISIX

Apache APISIX 开源 AI 网关统一管理业务 API、大模型和 MCP 工具。复用认证与监控，按需组合模型路由、令牌配额、提示词防护和响应缓存。

让应用和智能体通过同一个开源 AI 网关访问业务 API、大模型和 MCP 工具。沿用现有认证和监控，按需开启模型路由、提示词防护与令牌限额。

[快速接入](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#%E7%A4%BA%E4%BE%8B)

[探索 AI 能力](https://apisix.apache.org/zh/ai-gateway/#features)

[120 网关插件](https://apisix.apache.org/zh/plugins/)

[13 AI 与 MCP 插件](https://apisix.apache.org/zh/plugins/#AI)

[5 模型请求格式](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#%E8%AF%B7%E6%B1%82%E5%8D%8F%E8%AE%AE%E6%A3%80%E6%B5%8B)

[Apache 2.0 开源许可证](https://www.apache.org/licenses/LICENSE-2.0)

[接入模型服务 ↗](https://apisix.apache.org/zh/ai-gateway/#providers)

[OpenAI](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#%E4%BB%A3%E7%90%86%E5%88%B0-openai)

[Anthropic](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#%E4%BB%A3%E7%90%86%E5%88%B0-anthropic)

[DeepSeek](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#%E4%BB%A3%E7%90%86%E5%88%B0-deepseek)

[Azure OpenAI](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#%E4%BB%A3%E7%90%86%E5%88%B0-azure-openai)

[Amazon Bedrock](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#%E4%BB%A3%E7%90%86%E5%88%B0-amazon-bedrock)

为什么选择 APISIX

## 为正在使用的网关加上 AI 能力。

### 同一身份，两种用量控制

让应用沿用 APISIX 中的调用方身份。即使多个团队访问同一模型入口，也能分别设置令牌配额。

[查看调用方配额示例](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/#%E6%8C%89%E6%B6%88%E8%B4%B9%E8%80%85%E8%BF%9B%E8%A1%8C%E8%B4%9F%E8%BD%BD%E5%9D%87%E8%A1%A1%E5%92%8C%E9%80%9F%E7%8E%87%E9%99%90%E5%88%B6)

### 从 OpenAPI 操作到工具调用

从可信的 OpenAPI 文档生成工具。APISIX 直接提供 MCP 服务，在调用工具前执行路由级认证和限流。

[查看 OpenAPI 转 MCP](https://apisix.apache.org/zh/docs/apisix/plugins/openapi-to-mcp/#%E9%80%9A%E8%BF%87-streamable-http-%E6%8F%90%E4%BE%9B-api)

### 定位一次慢请求

在 Prometheus 中查看 HTTP 延迟、令牌用量和流式请求的首令牌耗时。发现某条路由变慢时，可在 Jaeger 检查采样请求。

[查看链路追踪示例](https://apisix.apache.org/zh/blog/2026/12/13/ai-gateway-opentelemetry-tracing/)

### 一个入口，两个模型服务

首个请求完成后，OpenAI 返回的用量为 31 个令牌，超过示例中该实例的 10 个令牌配额。

配置配额回退后，在同一 60 秒窗口内，APISIX 将下一个请求转发至 DeepSeek。应用仍然调用原来的地址。

[查看配额回退示例](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/#%E9%85%8D%E7%BD%AE%E5%AE%9E%E4%BE%8B%E4%BC%98%E5%85%88%E7%BA%A7%E5%92%8C%E9%80%9F%E7%8E%87%E9%99%90%E5%88%B6)

AI 能力

## 每条路由，按需组合。

模型路由、安全策略和可观测性可以在同一条路由上组合。展开查看实现方式，或[按需求选择插件](https://apisix.apache.org/zh/ai-gateway/#plugin-reference)。

### 按意图选择模型 根据提示词语义，为不同任务匹配模型。

使用加权轮询或一致性哈希，或根据提示词与各实例示例的相似度配置语义路由。

[多 LLM 负载均衡](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/)

### 应对上游故障 指定哪些上游错误可以触发备用服务。

针对指定的上游故障配置有限次数的重试和回退策略，无需更改应用访问端点。

[重试与回退](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/)

### 控制令牌用量 即使网关有多个节点，也能为调用方共享配额。

使用本地或 Redis 计数器记录提供商返回的 token 用量，并在配置额度耗尽后拒绝后续请求。

[Token 限流](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/)

### 过滤提示词 在输入抵达模型前检查提示词。

使用 Prompt Guard 配置允许与拒绝规则，并按需组合模板、装饰或内容审核插件。

[提示词与内容控制](https://apisix.apache.org/zh/docs/apisix/plugins/ai-prompt-guard/)

### 复用模型回答 从 Redis 返回缓存结果，减少重复推理。

与 ai-proxy 或 ai-proxy-multi 配合，使用 Redis 支持的精确匹配和可选语义匹配缓存完整的 LLM 响应。

[AI 响应缓存](https://apisix.apache.org/zh/docs/apisix/plugins/ai-cache/)

### 连接智能体工具 让 MCP 客户端使用已有的业务接口。

APISIX 在网关进程内提供 MCP 服务。按访问策略对操作分组，让同一路由上的工具共享认证和限流规则。

[OpenAPI → MCP](https://apisix.apache.org/zh/docs/apisix/plugins/openapi-to-mcp/)

### 引入知识库上下文 使用 Azure AI Search 检索知识，为模型补充上下文。

使用 Azure AI Search 检索相关内容，将结果补充到发给 Azure OpenAI 的请求中。

[AI RAG](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rag/)

### 审查输入与输出 使用 Lakera Guard 检查提示词和模型响应。

与 ai-proxy 或 ai-proxy-multi 配合，使用 Lakera Guard v2 API 检查模型请求、响应或两者。

[Lakera Guard 集成](https://apisix.apache.org/zh/docs/apisix/plugins/ai-lakera-guard/)

### 看清模型用量 按模型查看令牌消耗与请求延迟。

启用 AI 代理日志后，记录模型、延迟、token 用量和首 token 响应时间等摘要。

[Token 可观测性](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

## 按需求选择 AI 插件

- 需求 · APISIX 插件 · 工作方式

- 接入模型 · [ai-proxy](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/) · 代理发往 OpenAI、Anthropic 或兼容 OpenAI 接口的请求。 [接入 LocalAI](https://apisix.apache.org/zh/cookbooks/localai-chat-completions/)

- 在多个模型间路由 · [ai-proxy-multi](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/) · 在多个实例间分配请求，或按提示词相似度选择模型。

- 限制令牌用量 · [ai-rate-limiting](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/) · 按提供商返回的令牌用量计数，额度用尽后拒绝后续请求。 [用 Redis 共享配额](https://apisix.apache.org/zh/cookbooks/redis-shared-token-quota/)

- 补充检索上下文 · [ai-rag](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rag/) · 将 Azure AI Search 的检索结果加入 Azure OpenAI 请求。

- 过滤提示词 · [ai-prompt-guard](https://apisix.apache.org/zh/docs/apisix/plugins/ai-prompt-guard/) · 用正则表达式匹配提示词，放行或拦截请求。

- 复用模型响应 · [ai-cache](https://apisix.apache.org/zh/docs/apisix/plugins/ai-cache/) · 用 Redis 缓存模型响应，按精确匹配或语义匹配复用。 [配置缓存](https://apisix.apache.org/zh/cookbooks/redis-ai-cache/)

- 审核请求与响应 · [ai-lakera-guard](https://apisix.apache.org/zh/docs/apisix/plugins/ai-lakera-guard/) · 通过 Lakera Guard v2 API 检查提示词和模型输出。

[查看全部 13 个 AI 与 MCP 插件](https://apisix.apache.org/zh/plugins/#AI)

自托管 · Apache 2.0

## 在现有基础设施上部署 APISIX。

从独立实例到 Kubernetes 集群，自主选择网关的运行环境和配置管理方式。

[独立部署 用本地文件管理路由和 AI 策略，无需运行 etcd。](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#standalone)

[控制面与数据面分离 在控制面集中管理配置，由数据面处理实际请求。](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#decoupled)

[Kubernetes 通过 APISIX Ingress Controller 使用 Ingress 或 Gateway API 资源。](https://apisix.apache.org/zh/docs/ingress-controller/overview/)

腾讯云 TI-ONE 机器学习平台在 Kubernetes 上使用 APISIX，统一处理 HTTP、gRPC 和 WebSocket 流量。

[阅读 2021 年平台架构案例](https://apisix.apache.org/zh/blog/2021/09/16/tencent-cloud/)

进一步了解

## 常见问题

### AI 网关与 API 网关有什么区别？

API 网关负责服务请求的路由和安全控制。AI 网关进一步支持模型选择、提示词检查和令牌计数。APISIX 通过[插件](https://apisix.apache.org/zh/plugins/#AI)处理两类流量。

### 可以接入哪些模型提供商？

[ai-proxy 插件文档](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)列出了 OpenAI、DeepSeek、Anthropic、Gemini 等提供商和兼容接口。可为各个提供商匹配相应的请求格式。

### 什么情况下应使用 ai-proxy-multi？

当同一条路由需要在多个模型实例之间分配请求，或希望在提供商不可用时切换到备用模型，可以使用 [ai-proxy-multi](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/)。

### 多个网关节点能共享令牌配额吗？

可以。本地计数器按节点独立计数。使用 [ai-rate-limiting](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/) 配置 Redis 后可以跨节点共享计数。

### Redis 不可用时，令牌限额还生效吗？

[ai-rate-limiting](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/) 使用 Redis 计数时，若 Redis 不可用，默认会阻止请求。将 allow_degradation 设为 true 后，网关会在 Redis 恢复前放行请求，期间跳过这项配额检查。

### 如何限制模型流式响应的总时长？

在 [ai-proxy](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/) 中，timeout 分别作用于连接、发送和读取操作。用 max_stream_duration_ms 限制流式响应的总时长。若连接在结束事件到达前关闭，客户端应将响应视为不完整。

### 能否只统计令牌用量，不记录提示词？

在 [ai-proxy](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/) 中开启 logging.summaries，记录模型、耗时和令牌用量。保持 logging.payloads 关闭，插件写入访问日志的字段就不包含请求和响应正文。错误日志与其他日志插件需单独检查。

### 什么是 AI 网关？

AI 网关解析

AI 网关是位于应用与模型提供商之间的流量控制层，让团队可以集中为模型请求配置提供商接入、路由、用量限制、提示词处理和遥测能力。

APISIX 在网关统一管理模型路由、令牌配额与监控。应用团队可以专注于用户授权、工具选择、智能体工作流编排和模型质量评估。

[了解 AI 网关如何工作](https://apisix.apache.org/zh/blog/2025/03/06/what-is-an-ai-gateway/)

[比较 AI 网关与 API 网关](https://apisix.apache.org/zh/blog/2025/03/21/ai-gateway-vs-api-gateway-differences-explained/)

### 统一管理 API 与 AI 流量

一个网关，两类流量

在接入 LLM 流量的同时，继续使用团队熟悉的路由、安全、可观测和运维体系。

Apache APISIX

### 开源部署控制

在自主管理的基础设施中运行 Apache 2.0 许可的网关，并通过开放插件模型进行扩展。

100+

### 网关能力

覆盖认证、流量控制、可观测、Serverless 和 AI 的插件。

### 开放的 AI 插件生态

按需组合 AI 插件，实现提供商接入、路由、token 控制、检索增强、提示词处理、内容审核和网关日志。

### 连接应用与模型的统一控制点

架构

### 连接云端和自托管模型

模型选择

通过 AI Proxy 接入 OpenAI、DeepSeek、Anthropic 等提供商。使用兼容 OpenAI 的端点连接其他云端和自托管模型，按路由选择模型服务。

[了解 AI 网关能力](https://apisix.apache.org/zh/blog/2025/02/24/apisix-ai-gateway-features/)

[什么是 AI 网关？](https://apisix.apache.org/zh/blog/2025/03/06/what-is-an-ai-gateway/)

[阅读 AI 网关学习指南（英文）](https://apisix.apache.org/learning-center/mcp-protocol-ai-gateway/)

[查看 AI 代理插件文档](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

[用 Grafana 监控 AI 网关路由](https://apisix.apache.org/zh/cookbooks/ai-gateway-grafana/)

### 如何控制令牌用量？

在已配置模型代理的路由上启用 ai-rate-limiting。示例为每个节点设置每 60 秒 1,000 个令牌的配额。跨过配额的请求可以完成，后续请求会收到 HTTP 429。

[查看完整插件配置](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/)

```
{
  "ai-rate-limiting": {
    "limit": 1000,
    "time_window": 60,
    "limit_strategy": "total_tokens",
    "rejected_code": 429
  }
}
```

## 用 APISIX 接入第一个模型。

[接入模型](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#%E4%BB%A3%E7%90%86%E5%88%B0-openai)

[在 GitHub 上查看 ↗](https://github.com/apache/apisix)
