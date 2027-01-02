# Kubernetes Ingress Controller | Apache APISIX

使用 Apache APISIX Ingress Controller，通过 Ingress、Gateway API 或 APISIX CRD 发布服务，共享插件策略，自动跟踪 Pod 变化。

把路由和应用一起发布。通过 Ingress、Gateway API 或 APISIX 自定义资源暴露服务，复用认证和限流策略。Pod 扩缩容时，控制器自动更新后端列表。

[安装控制器](https://apisix.apache.org/zh/docs/ingress-controller/getting-started/get-apisix-ingress-controller/)

[切换路由方式](https://apisix.apache.org/zh/ingress-controller/#why-apisix)

[3 种路由声明方式](https://apisix.apache.org/zh/ingress-controller/#case-formats)

[5 类 Gateway API 路由](https://apisix.apache.org/zh/docs/ingress-controller/concepts/gateway-api/#supported-kubernetes-gateway-api-resources)

[v2.3.0 控制器版本说明](https://github.com/apache/apisix-ingress-controller/releases/tag/2.3.0)

[Apache 2.0 开源许可证](https://www.apache.org/licenses/LICENSE-2.0)

为什么选择 APISIX

## 让应用团队 自己管理路由。

### 一个服务，三种路由声明

用 Ingress v1 声明路径 /ip，选择 APISIX 管理的 IngressClass，将请求交给 httpbin 服务。

将 HTTPRoute 绑定到 Gateway。路径规则匹配 /ip，后端引用指向同一个 httpbin 服务。

在 ApisixRoute 中匹配 /ip 并选择 httpbin 服务，还可以直接在这条规则上挂载 APISIX 插件。

[对照三份资源清单](https://apisix.apache.org/zh/docs/ingress-controller/getting-started/configure-routes/)

### 多条路由，共用一套策略

在 PluginConfig 中配置一次密钥认证。订单和购物车的 HTTPRoute 分别引用它，两个团队就能使用同一套访问策略。

[查看插件复用示例](https://apisix.apache.org/zh/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-plugin-config)

### Pod 在变，服务名不变

订单服务新增 Pod 时，控制器监听 EndpointSlice 变化，更新 APISIX 的后端列表。路由仍然引用原来的 Service。

[了解服务发现](https://apisix.apache.org/zh/docs/ingress-controller/concepts/resources/)

### 在 Kubernetes 中定位被拒的变更

在控制器 2.3.0 中，可通过 GatewayProxy 的 DataPlaneAvailable 条件查看同步异常。如果能确定哪项资源导致拒绝，控制器会在对应资源上标记 SyncFailed。

[查看 2.3.0 版本说明](https://github.com/apache/apisix-ingress-controller/releases/tag/2.3.0)

Kubernetes 流量管理

## 从一份清单到服务上线。

### 沿用 Ingress 规则 按域名和路径开放集群内的服务。

通过原生 Ingress v1 指定 APISIX 对应的 IngressClass。迁移时将原控制器专有的注解逐项映射到 APISIX 策略。

[深入了解](https://apisix.apache.org/zh/docs/ingress-controller/getting-started/configure-routes/)

### 划清团队职责 平台团队管理入口，应用团队独立发布路由。

平台团队在 Gateway 上定义监听器，应用团队可在允许的范围内绑定 HTTPRoute。

[深入了解](https://apisix.apache.org/zh/docs/ingress-controller/concepts/gateway-api/)

### 复用插件策略 多条 ApisixRoute 共用一套认证规则。

多条 ApisixRoute 可以引用同一个 ApisixPluginConfig。使用 HTTPRoute 时，应通过扩展引用指向 PluginConfig。

[深入了解](https://apisix.apache.org/zh/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-plugin-config)

### 跟踪后端变化 随着 Pod 增减，自动调整转发目标。

控制器监听 Service 对应的 EndpointSlice，更新 APISIX 上游节点。路由中的 Service 引用可以保持不变。

[深入了解](https://apisix.apache.org/zh/docs/ingress-controller/concepts/resources/)

### 灰度发布新版本 为两个版本的 Service 分配不同权重。

用 HTTPRoute 的后端引用或 ApisixRoute 的后端权重，把小部分请求交给新版本，再逐步提高权重。

[深入了解](https://apisix.apache.org/zh/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-weighted-services)

### 查找同步错误 直接在 Kubernetes 资源状态中查找异常。

控制器 2.3.0 在 GatewayProxy 上报告数据面可用性。同步失败且能确定具体资源时，对应资源会显示 SyncFailed。

[深入了解](https://github.com/apache/apisix-ingress-controller/releases/tag/2.3.0)

[查看 Ingress Controller 概览](https://apisix.apache.org/zh/docs/ingress-controller/overview/)

部署方式

## 从发布路由到接收请求。

把路由与应用一起发布。控制器同步配置变更，APISIX 负责处理每次请求。

[配置同步 在 Admin API 模式下，控制器将路由转换为网关配置，交给 APISIX 存入 etcd。](https://apisix.apache.org/zh/docs/ingress-controller/concepts/deployment-architecture/#admin-api-mode)

[请求转发 APISIX 执行路由上的插件策略，将请求转发到 Service 对应的 Pod。](https://apisix.apache.org/zh/docs/ingress-controller/getting-started/configure-routes/)

### GitOps 发布与回滚

- 审核发布 确认两个 Service 都已就绪，在 HTTPRoute 中把 /orders 的后端从 orders-v1 改为 orders-v2。评审后合并变更。 [查看 HTTPRoute 清单示例](https://apisix.apache.org/zh/docs/ingress-controller/getting-started/configure-routes/)

- 同步路由 用 Argo CD 把合并后的版本同步到 Kubernetes。APISIX Ingress Controller 监听 HTTPRoute 变更并更新网关配置。 [设置 Argo CD 自动同步](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/)

- 验证请求 检查 GatewayProxy 状态，确认没有同步错误。通过 APISIX 发送 GET /orders，在 orders-v2 的日志中找到这次请求。 [定位同步失败](https://apisix.apache.org/zh/ingress-controller/#case-status)

- 回滚复验 如果验证失败，在 Git 中撤销路由变更。合并并同步回滚提交后，再发一次请求，确认 orders-v1 已收到请求。 [使用 git revert](https://git-scm.com/docs/git-revert)

Unity Group 的电商团队把路由和应用清单一起维护，并通过 Prometheus 收集 APISIX 指标，建立监控看板和告警。

[阅读 2023 年客户案例（英文）](https://apisix.apache.org/blog/2023/04/07/apisix-unity-group-q&a/)

进一步了解

## 常见问题

### 哪个组件负责处理应用流量？

APISIX 接收客户端请求并转发到后端。控制器监听 Kubernetes 资源变化，向 APISIX 同步配置。

[深入了解 →](https://apisix.apache.org/zh/docs/ingress-controller/concepts/deployment-architecture/)

### 可以沿用现有的 Ingress 规则吗？

可以。为原生 Ingress v1 指定 APISIX 对应的 IngressClass，并将原控制器专有的注解逐项映射到 APISIX 策略。

[深入了解 →](https://apisix.apache.org/zh/docs/ingress-controller/getting-started/configure-routes/)

### 支持哪些 Gateway API 路由？

支持 HTTPRoute、GRPCRoute、TLSRoute、TCPRoute 和 UDPRoute。四层路由要求 Gateway API 1.6 或更高版本。

[深入了解 →](https://apisix.apache.org/zh/docs/ingress-controller/concepts/gateway-api/)

### 新增 Pod 后，路由如何跟随变化？

控制器监听 EndpointSlice，随 Pod 增减更新上游节点。路由继续引用原有 Service。

[深入了解 →](https://apisix.apache.org/zh/docs/ingress-controller/concepts/resources/)

## 发布第一个 Kubernetes 服务。

[创建路由](https://apisix.apache.org/zh/docs/ingress-controller/getting-started/configure-routes/)

[在 GitHub 上查看 ↗](https://github.com/apache/apisix-ingress-controller)
