# Apache APISIX 文档

https://apisix.apache.org/zh/docs/

从第一条路由到多模型调度，查找你需要的指南和配置。

## [Apache APISIX](https://apisix.apache.org/zh/docs/apisix/getting-started/README/)

安装网关，创建路由，为 API 和 AI 流量配置安全与访问策略。

## [Ingress Controller](https://apisix.apache.org/zh/docs/ingress-controller/overview/)

通过 Ingress、Gateway API 和 APISIX 自定义资源管理集群入口。

## [插件中心](https://apisix.apache.org/zh/plugins/)

按功能查找插件，查看配置参数、使用示例和验证方法。

## API 管理

- [创建路由](https://apisix.apache.org/zh/docs/apisix/getting-started/configure-routes/) — 匹配请求路径并转发至上游服务。

- [配置密钥认证](https://apisix.apache.org/zh/docs/apisix/getting-started/key-authentication/) — 识别调用方并验证 API 密钥。

- [限制请求速率](https://apisix.apache.org/zh/docs/apisix/getting-started/rate-limiting/) — 为不同调用方设置请求配额。

- [监控 API](https://apisix.apache.org/zh/docs/apisix/tutorials/observe-your-api/) — 查看请求量、延迟和错误情况。

## AI 网关

- [接入模型](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/#示例) — 通过 AI Proxy 转发大模型请求。

- [配置多模型路由](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/) — 在多个模型间分配流量并配置重试。

- [限制 Token 用量](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/) — 设置指定时间窗口内的 Token 配额。

- [发布 MCP 工具](https://apisix.apache.org/zh/docs/apisix/plugins/openapi-to-mcp/) — 将 OpenAPI 接口转换为 MCP 工具。

## Kubernetes

- [通过 Helm 安装](https://apisix.apache.org/zh/docs/ingress-controller/install/) — 在集群中部署 Ingress Controller。

- [了解 Gateway API](https://apisix.apache.org/zh/docs/ingress-controller/concepts/gateway-api/) — 了解网关、路由与服务的关系。

- [暴露服务](https://apisix.apache.org/zh/docs/ingress-controller/getting-started/configure-routes/) — 将集群外部请求转发至 Service。

- [查阅配置示例](https://apisix.apache.org/zh/docs/ingress-controller/reference/apisix-ingress-controller/examples/) — 查看常见路由场景的 YAML 配置。

## 开发参考

- [Admin API](https://apisix.apache.org/zh/docs/apisix/admin-api/) — 通过 HTTP 接口管理网关资源。

- [APISIX 变量](https://apisix.apache.org/zh/docs/apisix/apisix-variable/) — 查找请求和响应相关变量。

- [开发插件](https://apisix.apache.org/zh/docs/apisix/plugin-develop/) — 为 APISIX 添加自定义处理逻辑。

- [部署模式](https://apisix.apache.org/zh/docs/apisix/deployment-modes/) — 选择适用的配置分发方式。
