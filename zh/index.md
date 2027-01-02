# 开源 API 网关与 AI 网关，统一管理服务与模型流量 | Apache APISIX

Apache APISIX 是开源 API 网关与 AI 网关，支持动态路由、身份认证、负载均衡、模型代理和令牌配额，可在 Kubernetes 上部署。

Apache APISIX 无需重启即可更新路由。API 和模型可共用认证策略，分别按请求数和 Token 用量限流。

[快速开始](https://apisix.apache.org/zh/docs/apisix/getting-started/README/)

[浏览 100+ 插件](https://apisix.apache.org/zh/plugins/)

在分离部署模式下，APISIX 控制面通过 Admin API 将配置写入 etcd。数据面节点监听配置变更，无需重启即可更新路由。节点对客户端和智能体的请求执行插件策略，将请求转发给后端服务和 AI 模型，并提供监控指标和链路追踪数据。

[控制面与数据面分离部署](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#decoupled)

[Kubernetes](https://apisix.apache.org/zh/docs/apisix/discovery/kubernetes/)

[Prometheus](https://apisix.apache.org/zh/docs/apisix/plugins/prometheus/)

[Grafana](https://apisix.apache.org/zh/integrations/grafana/)

[Apache Kafka](https://apisix.apache.org/zh/docs/apisix/plugins/kafka-logger/)

[Redis](https://apisix.apache.org/zh/integrations/redis/)

[OpenTelemetry](https://apisix.apache.org/zh/docs/apisix/plugins/opentelemetry/)

## 你要转发哪种请求？

选择一种场景，查看如何转发 API 请求、限制模型用量或接入 Kubernetes 服务。

### 转发到后端服务

将 /get 请求转发到 httpbin.org 的 80 端口。添加更多上游节点后，网关会按轮询策略分配请求。

[了解 API 网关](https://apisix.apache.org/zh/api-gateway/)

[配置第一条路由](https://apisix.apache.org/zh/docs/apisix/getting-started/configure-routes/)

路由 · JSON

```json
{
  "uri": "/get",
  "upstream": {
    "type": "roundrobin",
    "nodes": {
      "httpbin.org:80": 1
    }
  }
}
```

### 设置模型令牌配额

在 ai-proxy 路由的 plugins 中添加这段配置。每个网关节点每 60 秒有 1,000 个 Token 的配额，按模型返回的用量计数。配额用尽后，后续请求会收到 HTTP 429，直到下个窗口开始。

[了解 AI 网关](https://apisix.apache.org/zh/ai-gateway/)

[查看完整配置](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/#%E4%B8%8E-ai-proxy-%E4%B8%80%E8%B5%B7%E5%BA%94%E7%94%A8%E9%80%9F%E7%8E%87%E9%99%90%E5%88%B6)

插件片段 · JSON

```json
{
  "ai-rate-limiting": {
    "limit": 1000,
    "time_window": 60,
    "limit_strategy": "total_tokens",
    "rejected_code": 429
  }
}
```

### 通过 HTTPRoute 转发流量

由 Ingress Controller 将 Kubernetes 的路径和后端规则转换为网关配置。

[了解 Ingress Controller](https://apisix.apache.org/zh/ingress-controller/)

HTTPRoute · rules 片段

```yaml
rules:
  - matches:
      - path:
          type: PathPrefix
          value: /get
    backendRefs:
      - name: httpbin
        port: 80
```

## APISIX 生产实践

[Flipkart — 印度电商 Flipkart 如何统一卖家后台和移动应用的身份认证与会话管理（英文）](https://blog.flipkart.tech/unifying-the-gates-building-flipkarts-centralized-api-gateway-for-10x-scale-d2023feec352)

[Airwallex — 空中云汇如何将登录请求路由到用户数据所在的区域](https://apisix.apache.org/zh/blog/2021/11/03/airwallex-usercase/)

[DataVisor — DataVisor 如何在升级期间将流量切换到备用 Kubernetes 集群](https://apisix.apache.org/zh/blog/2023/12/01/datavisor-uses-apisix/)

[Tencent Games — 天美工作室群如何用 GitOps 在 Kubernetes 上部署游戏网关](https://apisix.apache.org/zh/blog/2025/05/07/apisix-gateway-practice-in-tencent-timi/)

[HONOR — 荣耀如何在 2024 年第四季度实现单集群每秒 100 万次请求](https://apisix.apache.org/zh/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/)

[Lenovo — 联想如何用统一开发者门户管理分布式网关（英文）](https://apisix.apache.org/blog/2023/06/02/lenovo-uses-apisix/)

AI Gateway

## 用同一个网关管理 API 和大模型流量

接入 OpenAI、Anthropic 和兼容 OpenAI 的模型服务，沿用现有 API 的认证与监控体系。

AI 应用与智能体 → Apache APISIX → OpenAI, Anthropic, AWS Bedrock, DeepSeek, Ollama, 更多模型

[多模型接入 通过一个网关连接云端和自托管模型。](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

[模型负载均衡 在多个提供商和模型之间分配请求。](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/)

[重试与切换 指定哪些上游故障会触发重试或切换到备用模型。](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/)

[令牌限流 按调用方设置令牌额度，根据模型返回的用量计数。](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/#%E6%8C%89%E6%B6%88%E8%B4%B9%E8%80%85%E8%BF%9B%E8%A1%8C%E8%B4%9F%E8%BD%BD%E5%9D%87%E8%A1%A1%E5%92%8C%E9%80%9F%E7%8E%87%E9%99%90%E5%88%B6)

[提示词防护 在转发给模型之前，按允许和拒绝规则检查提示词。](https://apisix.apache.org/zh/docs/apisix/plugins/ai-prompt-guard/)

[提示词模板 自动为模型请求应用预设的提示词模板。](https://apisix.apache.org/zh/docs/apisix/plugins/ai-prompt-template/)

[了解 AI 网关 →](https://apisix.apache.org/zh/ai-gateway/)

架构

## APISIX 如何在不重启的情况下更新路由？

在分离部署模式下，APISIX 在线同步集群的路由规则，NGINX 持续处理连接。

- 通过 Admin API 提交路由变更。

- 控制面将新配置写入 etcd。

- 数据面节点监听变更，在内存中更新路由。

[对比部署模式](https://apisix.apache.org/zh/docs/apisix/deployment-modes/)

[查看完整架构图（英文 SVG）](https://apisix.apache.org/img/architecture.svg)

## APISIX 插件能扩展哪些能力？

在路由上启用认证，按调用方设置限流策略，追踪对上游服务的请求。还可以编写自定义插件实现业务策略。

### 浏览插件中心

按名称搜索或按类别筛选插件，查看参数说明和配置示例。

[查看全部插件 →](https://apisix.apache.org/zh/plugins/)

正在评估开源方案？ [查看 API 网关对比与选型内容 →](https://apisix.apache.org/zh/comparisons/)

- 120 开源插件

- 13 AI 插件

- Apache 软件基金会 顶级项目

在相同的硬件、插件和流量条件下比较吞吐量与延迟。 [APISIX 与 Kong 性能测试方法 ↗](https://apisix.apache.org/zh/comparisons/apisix-vs-kong/#how-to-compare-performance)

## 与你的技术栈无缝集成

通过 100+ 插件，将 APISIX 接入你的可观测、安全、服务发现与 AI 工具。

[Prometheus](https://apisix.apache.org/zh/docs/apisix/plugins/prometheus/)

[Grafana](https://apisix.apache.org/zh/integrations/grafana/)

[Datadog](https://apisix.apache.org/zh/docs/apisix/plugins/datadog/)

[OpenTelemetry](https://apisix.apache.org/zh/docs/apisix/plugins/opentelemetry/)

[Apache SkyWalking](https://apisix.apache.org/zh/docs/apisix/plugins/skywalking/)

[Zipkin](https://apisix.apache.org/zh/docs/apisix/plugins/zipkin/)

[Elasticsearch](https://apisix.apache.org/zh/docs/apisix/plugins/elasticsearch-logger/)

[ClickHouse](https://apisix.apache.org/zh/docs/apisix/plugins/clickhouse-logger/)

[Google Cloud](https://apisix.apache.org/zh/docs/apisix/plugins/google-cloud-logging/)

[Apache Kafka](https://apisix.apache.org/zh/docs/apisix/plugins/kafka-logger/)

[gRPC](https://apisix.apache.org/zh/docs/apisix/plugins/grpc-transcode/)

[Kubernetes](https://apisix.apache.org/zh/docs/apisix/discovery/kubernetes/)

[Consul](https://apisix.apache.org/zh/docs/apisix/discovery/consul/)

[NGINX](https://apisix.apache.org/zh/docs/apisix/architecture-design/apisix/)

[Redis](https://apisix.apache.org/zh/integrations/redis/)

[OpenID Connect](https://apisix.apache.org/zh/docs/apisix/plugins/openid-connect/)

[Keycloak](https://apisix.apache.org/zh/docs/apisix/plugins/authz-keycloak/)

[Casbin](https://apisix.apache.org/zh/docs/apisix/plugins/authz-casbin/)

[HashiCorp Vault](https://apisix.apache.org/zh/docs/apisix/terminology/secret/)

[OpenAI](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

[Anthropic](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

[AWS Bedrock](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

[DeepSeek](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

[Ollama](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

[浏览集成 →](https://apisix.apache.org/zh/integrations/)

## API 网关核心能力

性能

### 快速匹配路由

APISIX 使用基数树匹配路由，通过监听 etcd 变更在网关节点之间同步规则。

[路由匹配](https://apisix.apache.org/zh/docs/apisix/router-radixtree/)

安全

### 按 API 控制访问权限

通过 API 密钥、JWT 或 OpenID Connect 验证调用方身份，使用 Keycloak 管理授权，并为浏览器访问配置 CORS。

[OpenID Connect](https://apisix.apache.org/zh/docs/apisix/plugins/openid-connect/)

可扩展性

### 自定义负载均衡策略

用自定义插件扩展网关能力，通过路由规则筛选请求，并选择适合服务的负载均衡算法。

[上游配置](https://apisix.apache.org/zh/docs/apisix/terminology/upstream/)

流量管理

### 在线调整流量权重

在线调整流量权重、热加载插件。使用健康检查和服务熔断保护后端服务。

[流量分配](https://apisix.apache.org/zh/docs/apisix/plugins/traffic-split/)

多平台、多协议

### 连接不同协议的服务

Apache APISIX 可运行于裸机和 Kubernetes，为团队在不同基础设施环境中部署网关提供灵活性。它支持 HTTP 到 gRPC 转换、WebSocket、gRPC、Dubbo、MQTT 代理和 ARM64。

[gRPC 转码](https://apisix.apache.org/zh/docs/apisix/plugins/grpc-transcode/)

## 快速开始

[体验灰度发布 先让新版本接收 10% 的流量，再调整两个版本之间的流量权重。 调整流量比例 →](https://apisix.apache.org/zh/api-gateway/#case-rollout)

[学习核心概念 API 网关、AI 网关、限流限速、mTLS、Kubernetes 等。 进入学习中心 →](https://apisix.apache.org/zh/learning-center/)

[用户案例 看看各团队如何在生产环境大规模运行 Apache APISIX。 阅读用户案例 →](https://apisix.apache.org/zh/blog/tags/case-studies/)

## 常见问题

### Apache APISIX 是什么？

Apache APISIX 是开源 API 网关和 AI 网关。它为请求匹配路由，执行身份认证、限流等插件，再将请求转发到上游服务或模型。 [了解请求处理流程](https://apisix.apache.org/zh/docs/apisix/architecture-design/apisix/)

### 如何在本地运行 APISIX？

使用 Docker 启动 APISIX，通过 9180 端口的 Admin API 创建路由，再向 9080 端口发送请求，确认请求能到达后端服务。 [用 Docker 快速上手](https://apisix.apache.org/zh/docs/apisix/getting-started/README/)

### APISIX 必须使用 etcd 吗？

独立模式无需 etcd。APISIX 可以从本地 YAML 或 JSON 文件读取配置，也可以通过 Standalone Admin API 接收全量配置。传统部署和分离部署使用 etcd。 [配置独立模式](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#standalone)

### APISIX 支持 Kubernetes Ingress 和 Gateway API 吗？

支持。APISIX Ingress Controller 将 Kubernetes Ingress、Gateway API 的 HTTPRoute 和 ApisixRoute 资源转换为网关配置，由 APISIX 将请求转发到匹配的服务。 [对比 Kubernetes 路由配置方式](https://apisix.apache.org/zh/ingress-controller/#case-formats)

### APISIX 能做负载均衡吗？

可以。将多个服务实例添加到同一个上游，选择负载均衡算法。例如，使用轮询算法并设置相同权重，APISIX 就会依次将请求发给各个实例。 [配置负载均衡](https://apisix.apache.org/zh/docs/apisix/getting-started/load-balancing/)

### 如何用 API 密钥保护接口？

为调用方创建消费者和密钥凭据，在路由上启用 key-auth 插件。默认情况下，客户端可以通过 apikey 请求头传递密钥。 [配置密钥认证](https://apisix.apache.org/zh/docs/apisix/getting-started/key-authentication/)

### 如何为每个调用方单独限流？

在已启用认证的路由上，将 limit-count 插件的计数键设为 consumer_name，每个消费者就有独立的请求额度。多台网关可以通过 Redis 共享计数器。 [查看按调用方限流的示例](https://apisix.apache.org/zh/api-gateway/#case-limits)

### 如何用 APISIX 做灰度发布？

使用 traffic-split 插件将部分流量分配给新版本。例如，将稳定版和新版的权重分别设置为 9 和 1，约 10% 的请求就会进入新版。 [查看按权重分流的示例](https://apisix.apache.org/zh/api-gateway/#case-rollout)

### HTTP 客户端如何通过 APISIX 调用 gRPC 服务？

先注册 Protobuf 定义，再用 grpc-transcode 插件将 HTTP 路由映射到 gRPC 服务和方法。APISIX 将请求转换为 gRPC 调用，并以 JSON 格式返回响应。 [了解 gRPC 转码](https://apisix.apache.org/zh/api-gateway/#case-protocol)

### 能否同时代理普通 API 和大模型请求？

可以。业务服务使用常规路由，模型路由启用 ai-proxy 或 ai-proxy-multi 插件。两类路由可共用认证策略，分别按请求数和 Token 用量限流。 [了解 AI 网关](https://apisix.apache.org/zh/ai-gateway/)

### 如何限制大模型的 Token 用量？

通过 ai-rate-limiting 插件设置 Token 额度和时间窗口。插件默认统计输入和输出的 Token 总数，也可以只限制输入或只限制输出。 [设置 Token 额度](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/)

### Token 额度用完后，APISIX 能自动切换模型吗？

可以。在 ai-proxy-multi 中为备用模型设置较低的优先级，并启用 rate_limiting 回退策略。主模型的额度耗尽后，APISIX 会将后续请求转发给备用模型。 [查看模型切换示例](https://apisix.apache.org/zh/ai-gateway/#case-backup)

## 即刻体验 Apache APISIX。

[快速开始](https://apisix.apache.org/zh/docs/apisix/getting-started/README/)
