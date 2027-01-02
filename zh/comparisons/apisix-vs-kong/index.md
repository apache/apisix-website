# APISIX vs Kong 开源 API 网关对比与迁移 | Apache APISIX

对比 APISIX 与 Kong API 网关的开源插件、授权方式和配置更新机制，了解身份认证、灰度发布与令牌限额，并查看性能测试方法和迁移步骤。

[API 网关对比](https://apisix.apache.org/zh/comparisons/)

Apache APISIX 开源版提供 OpenID Connect 身份认证、请求校验、OPA 授权和灰度分流。Kong 将对应的四个官方插件列为企业版专属。

[对比插件](https://apisix.apache.org/zh/comparisons/apisix-vs-kong/#apisix-vs-kong-at-a-glance)

[从 Kong 迁移](https://apisix.apache.org/zh/comparisons/apisix-vs-kong/#migration-considerations)

[身份认证](https://apisix.apache.org/zh/comparisons/apisix-vs-kong/#openid-connect)

[请求校验](https://apisix.apache.org/zh/comparisons/apisix-vs-kong/#request-validation)

[OPA 授权](https://apisix.apache.org/zh/comparisons/apisix-vs-kong/#opa)

[灰度分流](https://apisix.apache.org/zh/comparisons/apisix-vs-kong/#traffic-split)

## 哪些插件开源可用？

APISIX 3.21.0 在 Apache 2.0 许可下提供以下六个插件。展开使用场景，看看它们如何用于订单 API。

- 使用场景 · Apache APISIX · Kong Gateway

- 用户身份认证 接入 OpenID Connect 身份提供商，在网关验证访问订单 API 的用户身份。 · [openid-connect](https://apisix.apache.org/zh/docs/apisix/plugins/openid-connect/) 开源 · [OpenID Connect](https://developer.konghq.com/plugins/openid-connect/) 企业版

- 请求校验 订单进入后端前，在网关检查商品编号是否存在、数量是否大于零。 · [request-validation](https://apisix.apache.org/zh/docs/apisix/plugins/request-validation/) 开源 · [Request Validator](https://developer.konghq.com/plugins/request-validator/) 企业版

- OPA 策略授权 将调用方与门店信息交给 Open Policy Agent，判断用户能否审批这家门店的订单。 · [opa](https://apisix.apache.org/zh/docs/apisix/plugins/opa/) 开源 · [OPA](https://developer.konghq.com/plugins/opa/) 企业版

- 灰度发布 将新版本的目标流量占比设为 10%，再调整权重，逐步把订单请求切到 v2。 · [traffic-split](https://apisix.apache.org/zh/docs/apisix/plugins/traffic-split/) 开源 · [Canary Release](https://developer.konghq.com/plugins/canary/) 企业版

- 大模型令牌限额 为订单查询助手的不同调用方分配独立的模型令牌额度。 · [ai-rate-limiting](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/) 开源 · [AI Rate Limiting Advanced](https://developer.konghq.com/plugins/ai-rate-limiting-advanced/) 需 AI 授权

- HTTP 转 gRPC 订单后端改用 gRPC 时，客户端可以保留现有 HTTP 接口。 · [grpc-transcode](https://apisix.apache.org/zh/docs/apisix/plugins/grpc-transcode/) 开源 · [gRPC-Gateway](https://developer.konghq.com/plugins/grpc-gateway/) 开源

[APISIX 3.21.0](https://github.com/apache/apisix/blob/3.21.0/apisix/cli/config.lua#L209-L270)

[Apache 2.0](https://github.com/apache/apisix/blob/3.21.0/LICENSE)

[Kong Plugin Hub](https://developer.konghq.com/plugins/)

[浏览 120 个 APISIX 插件](https://apisix.apache.org/zh/plugins/)

架构与配置

## 一次路由变更，怎样在集群生效？

订单服务升级到 v2。切换部署方式，看看两个网关如何把变更传递到各个节点。

### 为 /orders 切换后端

[Apache APISIX](https://github.com/apache/apisix/blob/3.21.0/apisix/core/config_etcd.lua#L198-L207)

传统模式下，通过 Admin API 修改上游后，各 APISIX 节点通过 etcd Watch 接收变更。工作进程在内存中更新路由，持续处理请求。

[Kong Gateway](https://developer.konghq.com/gateway/traditional-mode/)

传统模式将变更写入 PostgreSQL。其他 Kong 节点按设定的间隔轮询数据库，刷新受影响的缓存。

### 用文件发布路由变更

[Apache APISIX](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#standalone)

将配置文件分发到各节点。APISIX 独立模式默认每秒检查一次本地 YAML 或 JSON 文件，检测到变更后原地加载。

[Kong Gateway](https://developer.konghq.com/gateway/db-less-mode/)

Kong DB-less 模式在启动时加载声明式配置。运行时更新可将完整配置提交到每个节点的 /config 接口。

### 统一管理多个数据面

[Apache APISIX](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#decoupled)

APISIX 分离模式下，控制面把配置写入 etcd。数据面实例监听配置变更，负责转发 API 请求。

[Kong Gateway](https://developer.konghq.com/gateway/hybrid-mode/)

Kong 自托管混合模式由控制面连接数据库，并向已连接的数据面推送配置。各数据面在本地缓存配置。

扩展与集成

## 如何接入现有技术栈？

### 自定义插件

[APISIX](https://apisix.apache.org/zh/docs/apisix/plugin-develop/)

用 Lua 编写插件，也可通过独立进程运行 Java、Go 和 Python 插件。

[Kong](https://developer.konghq.com/custom-plugins/)

用 Kong 插件开发套件编写 Lua、Go、Python 或 JavaScript 插件。

### 多协议代理

[APISIX](https://apisix.apache.org/zh/docs/apisix/plugins/mqtt-proxy/)

代理 HTTP、gRPC、WebSocket、TCP 和 UDP，通过 mqtt-proxy 为 MQTT 连接做负载均衡。

[Kong](https://developer.konghq.com/gateway/traffic-control/proxying/)

代理 HTTP、gRPC 和 TCP 流量。WebSocket 连接可复用 HTTP 路由，消息处理可使用 WS 路由。

### Kubernetes 路由

[APISIX](https://apisix.apache.org/zh/ingress-controller/)

使用 Ingress、Gateway API 或 ApisixRoute，通过 ApisixPluginConfig 在多条路由间复用插件配置。

[Kong](https://developer.konghq.com/kubernetes-ingress-controller/)

Kong Ingress Controller 将 Ingress、HTTPRoute 和 Kong 自定义资源转换成网关配置。

APISIX 生产实践

2024 年第四季度，荣耀基于 APISIX 定制的网关在单个生产集群达到每秒 100 万次查询。

[阅读荣耀实践案例](https://apisix.apache.org/zh/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/)

## 怎样对比 APISIX 与 Kong 的性能？

在两个网关上回放相同的订单请求。保持 CPU、内存、TLS、并发数和报文大小一致。先测纯路由，再加入认证、限流与链路追踪。

预热后记录吞吐量、错误率和 p50、p95、p99 延迟，再记录一次路由变更覆盖全部节点的时间。

[APISIX 基准测试](https://apisix.apache.org/zh/docs/apisix/benchmark/)

[Kong 基准测试](https://developer.konghq.com/gateway/performance/benchmarks/)

迁移指南

## 从 Kong 迁移到 APISIX，从一条路由开始。

[创建第一条 APISIX 路由](https://apisix.apache.org/zh/docs/apisix/getting-started/configure-routes/)

### 01梳理一条 API 及其策略

从 /orders 开始，将 Kong Route 匹配条件映射到 APISIX Route，把服务目标映射到 Upstream。核对域名、路径、方法和重写规则，列出调用方、凭据、证书和插件。

### 02并行验证请求

并行运行两套网关。向隔离的后端回放测试订单，核对状态码、响应、日志和链路。覆盖凭据失效、重试、超时、限流和上游故障等场景。

### 03分批切换流量

在两套网关前的负载均衡器上，先把少量请求交给 APISIX。延迟和错误率达到目标后再逐步放量，保留原有后端池作为回退路径。

网关选型

## 常见问题

### 什么场景适合选择 APISIX？

团队希望通过开源网关统一身份认证、OPA 授权和灰度分流时，可以选择 Apache 软件基金会旗下的 APISIX。发布频繁的团队还能在线更新路由和插件策略。

[了解 APISIX API 网关 →](https://apisix.apache.org/zh/api-gateway/)

### 已有 Kong 的平台可以沿用哪些能力？

已使用 Kong 的团队可复用现有的 Service、Route、插件配置和发布工具。需要托管控制面的团队也可使用 Kong Konnect。

[Kong 部署方式 →](https://developer.konghq.com/gateway/deployment-topologies/)

### 如何用本地文件运行 APISIX？

APISIX 文件驱动的独立模式从本地读取完整的 YAML 或 JSON 配置。将文件分发到各个节点，YAML 配置以 #END 结尾。需要集中管理时，可选择 etcd 并安排备份与恢复。

[APISIX 部署模式 →](https://apisix.apache.org/zh/docs/apisix/deployment-modes/)

### 迁移后能继续用 Kubernetes Gateway API 吗？

两款控制器都支持 HTTPRoute。在 APISIX 中将它绑定到 Gateway，继续引用原有的 Kubernetes Service。将控制器专属注解与插件引用映射为对应的 APISIX 资源。

[Gateway API 支持清单 →](https://apisix.apache.org/zh/docs/ingress-controller/concepts/gateway-api/)

### 如何把 Kong 配置转换成 APISIX 配置？

将 Kong 的 Service 和 Route 映射到 APISIX 的路由与上游资源，再按 APISIX 的字段定义转换插件设置与调用方凭据。可通过内嵌 Dashboard 或 Admin API 管理配置。

[APISIX 控制台 →](https://apisix.apache.org/zh/docs/apisix/dashboard/)

[全部对比](https://apisix.apache.org/zh/comparisons/)

[开源网关选型（英文）](https://apisix.apache.org/learning-center/open-source-api-gateway-comparison/)

[APISIX vs NGINX（英文）](https://apisix.apache.org/learning-center/apisix-vs-nginx/)

[APISIX vs Envoy（英文）](https://apisix.apache.org/learning-center/apisix-vs-envoy/)

## 用 APISIX 接入第一个 API。

[体验 API 网关](https://apisix.apache.org/zh/api-gateway/)

[快速开始](https://apisix.apache.org/zh/docs/apisix/getting-started/README/)
