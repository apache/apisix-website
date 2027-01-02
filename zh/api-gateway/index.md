# 开源 API 网关与动态路由 | Apache APISIX

开源 API 网关 Apache APISIX 统一管理 HTTP、gRPC 和 WebSocket 流量。动态调整灰度比例和路由策略，按需组合认证、限流、可观测性等 120 个插件。

通过开源 API 网关连接 HTTP、gRPC 和 WebSocket 服务。灰度放量、调整限流规则、更新认证策略，都可以在网关运行时完成。

[快速开始](https://apisix.apache.org/zh/docs/apisix/getting-started/README/)

[体验灰度发布](https://apisix.apache.org/zh/api-gateway/#why-apisix)

[120 个网关插件](https://apisix.apache.org/zh/plugins/)

[3 种部署模式](https://apisix.apache.org/zh/api-gateway/#deployment)

[1M QPS 荣耀单集群案例](https://apisix.apache.org/zh/api-gateway/#customer)

[Apache 2.0 开源许可证](https://www.apache.org/licenses/LICENSE-2.0)

为什么选择 APISIX

## 发布新版本， 先从小流量开始。

### 给新版本多少流量？

拖动滑块，预览 /orders 在两个版本间的目标流量比例。随着发布推进，逐步提高 v2 的权重。

[查看分流策略](https://apisix.apache.org/zh/docs/apisix/plugins/traffic-split/)

### 在网关拦截缺少密钥的请求

为 /ip 开启密钥认证。密钥缺失或无效时，APISIX 直接返回 401，请求不会进入后端服务。提供有效密钥后即可放行。

[体验密钥认证](https://apisix.apache.org/zh/docs/apisix/getting-started/key-authentication/)

### 让 gRPC 服务返回 JSON

客户端沿用 HTTP 接口。配置 protobuf 定义、服务和方法之后，APISIX 将请求转成 gRPC 调用，再把响应转换成 JSON。

[了解 gRPC 转码](https://apisix.apache.org/zh/docs/apisix/plugins/grpc-transcode/)

### 为不同调用方分配独立额度

在需要认证的路由上，按调用方名称统计请求数。多台网关需要共用同一份额度时，可以将计数器放在 Redis 中。

[了解调用方限流](https://apisix.apache.org/zh/docs/apisix/plugins/limit-count/)

API 网关能力

## 同一个网关，按需组合策略。

### 在线更新路由 修改转发路径和流量规则，无需重启网关。

APISIX 可动态更新路径重写、分流策略和健康检查。文件驱动的独立模式还支持在保留工作进程的同时加载新规则。

[深入了解](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#standalone)

### 逐步放量 先让少量请求访问新后端，再逐步扩大范围。

根据条件筛选请求，再按上游权重分配。调整权重即可扩大新版本流量，或切回原有服务。

[深入了解](https://apisix.apache.org/zh/docs/apisix/plugins/traffic-split/)

### 转换 HTTP 与 gRPC 让 HTTP 客户端直接访问 gRPC 服务。

在 APISIX 中指定 gRPC 方法与 protobuf 定义，将 HTTP 请求映射为相应的方法调用，再向客户端返回 JSON。

[深入了解](https://apisix.apache.org/zh/docs/apisix/plugins/grpc-transcode/)

### 自动发现服务实例 通过 Consul 按服务名寻找后端节点。

接入 Consul 后，在上游指定已注册的服务名。网关从注册中心获取服务地址，路由无需逐个写入服务器 IP。

[深入了解](https://apisix.apache.org/zh/docs/apisix/discovery/consul/)

### 按域名配置 TLS 为不同域名指定各自允许的 TLS 版本。

在各个 SSL 资源中配置允许的协议版本。按 SNI 动态调整协议版本，让不同域名按自己的节奏升级 TLS。

[深入了解](https://apisix.apache.org/zh/docs/apisix/ssl-protocol/)

### 定位慢路由 在 Prometheus 中查看请求量和延迟。

通过 Prometheus 插件按路由比较请求延迟，定位需要进一步排查的上游服务。

[深入了解](https://apisix.apache.org/zh/docs/apisix/plugins/prometheus/)

[浏览全部 120 个插件](https://apisix.apache.org/zh/plugins/)

部署方式

## 按现有架构部署 APISIX。

单实例起步，独立扩展数据面，或用本地文件管理路由。

[传统模式 控制面和数据面运行在同一个 APISIX 实例上。](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#traditional)

[分离模式 使用独立节点管理配置，数据面实例专注于处理流量。](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#decoupled)

[独立模式 从本地 YAML 或 JSON 文件加载路由，无需维护 etcd 集群。](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#standalone)

### 依赖服务中断时的网关行为

- 控制面不可用 分离模式下，数据面继续按已加载的路由处理请求。控制面恢复后，才能通过 Admin API 发布变更。 [配置控制面与数据面分离](https://apisix.apache.org/zh/docs/apisix/deployment-modes/#decoupled)

- etcd 连接中断 运行中的实例保留内存里的路由并重试连接，配置同步暂停。冷启动默认需要读取 etcd，建议恢复连接后再重启实例。 [查看启动时加载配置的源码](https://github.com/apache/apisix/blob/9c5ca93c1d332f305a55df654754cbef151fbbfb/apisix/core/config_etcd.lua#L1209-L1250)

- Redis 限流计数失败 Redis 计数失败时，limit-count 默认返回 HTTP 500。对允许临时跳过这项限流的路由，可设置 allow_degradation 为 true。 [配置 limit-count](https://apisix.apache.org/zh/docs/apisix/plugins/limit-count/)

2024 年第四季度，荣耀基于 APISIX 定制的网关在单个生产集群达到每秒 100 万次查询。

[阅读 2025 年客户案例](https://apisix.apache.org/zh/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/)

进一步了解

## 常见问题

### 哪些变更不需要重启 APISIX？

流量分配、健康检查、插件重载和请求重写均支持动态调整。还可以在各个 SSL 资源中按域名动态调整 TLS 版本。

[深入了解 →](https://apisix.apache.org/zh/docs/apisix/FAQ/)

### 分流权重如何生效？

APISIX 按相对权重分配匹配的请求。将 v1 和 v2 的权重分别设为 9 和 1，v2 的目标流量占比就是 10%。

[深入了解 →](https://apisix.apache.org/zh/docs/apisix/plugins/traffic-split/)

### 能用 Kubernetes 管理路由吗？

可以。APISIX Ingress Controller 会将 Ingress、Gateway API 和 APISIX 自定义资源转换成网关配置。

[深入了解 →](https://apisix.apache.org/zh/ingress-controller/)

### 能用同一网关转发大模型请求吗？

可以。通过 APISIX 的 AI 插件，可在现有网关上为大模型请求增加模型路由、令牌限额和提示词防护。

[深入了解 →](https://apisix.apache.org/zh/ai-gateway/)

## 用 APISIX 接入第一个 API。

[创建路由](https://apisix.apache.org/zh/docs/apisix/getting-started/configure-routes/)

[在 GitHub 上查看 ↗](https://github.com/apache/apisix)
