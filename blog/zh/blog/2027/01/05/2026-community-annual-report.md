---
title: "Apache APISIX 2026 社区年度报告"
keywords: ["Apache APISIX", "社区年度报告", "API 网关", "AI 网关", "MCP", "开源贡献者"]
description: "2026 年，Apache APISIX 社区的 109 位贡献者在六个仓库留下了 1,182 次提交。回顾核心网关的 7 个正式版本，看看社区如何让智能体调用已有的业务 API，如何让运维人员在 Kubernetes 和 Dashboard 中配置 TLS 透传。"
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/31/hSntA3bV_2026-annual-report-cover.webp
imageAlt: "Apache APISIX 2026 社区年度报告，六个仓库、109 位贡献者和 1,182 次提交"
---

> 2026 年，**109 位贡献者**在 Apache APISIX 的六个仓库留下了提交记录。如果只看核心网关仓库，我们就会漏掉其中的 **41 位**。

<!--truncate-->

你用 Helm 部署 APISIX、在 Dashboard 里编辑路由，或是在 Kubernetes 中设置超时时间时，可能就用到了这 41 位贡献者的改动。

这一年，社区发布了 7 个网关正式版本。如果你的团队已经用 APISIX 管理业务 API，现在也可以通过同一个网关接入大模型，让智能体通过模型上下文协议（MCP）调用已有的服务。

## 01　六个仓库，1,182 次提交

核心网关、Dashboard、Ingress Controller、Helm Chart、Docker 和官网的默认分支共记录了 **1,182 次提交**。其中，核心网关有 776 次，其他五个仓库合计 406 次。

在这 109 位贡献者中，**85 位**第一次在这些仓库留下提交记录，**19 位**参与了多个仓库的建设。

<p align="center">
  <a href="https://static.api7.ai/uploads/2026/12/31/1mQuKP81_2026-annual-report-data.webp">
    <img src="https://static.api7.ai/uploads/2026/12/31/1mQuKP81_2026-annual-report-data.webp" alt="六个仓库的贡献者人数、每月提交量和各仓库提交数，以及主仓库的 PR 和版本发布时间" width="540" height="1011" loading="lazy" decoding="async" />
  </a>
</p>

*图中各版本的发布日期以 [GitHub Releases](https://github.com/apache/apisix/releases) 记录的 UTC 时间为准，可能与中文发布公告的日期相差一天。*

从 2 月的 [3.15.0](/zh/blog/2026/02/05/release-apache-apisix-3.15.0/) 到 11 月的 [3.21.0](/zh/blog/2026/11/20/release-apache-apisix-3.21.0/)，相邻两个正式版本平均间隔约 48 天。[主仓库](https://github.com/apache/apisix)各分支共合并 **815 个 PR**，较 2025 年的 295 个增长了 **176.3%**。以 9 月的 3.19.0 为例，同一个版本既让智能体用上了现有的 API，也让运维人员能按 GraphQL 查询成本限流。

> 统计截至北京时间 2026 年 12 月 31 日 11:43。月度和季度数据按 UTC 汇总六个仓库默认分支的提交。1,182 次提交中，个人账号提交了 1,149 次，Dependabot 提交了 33 次。贡献者按 GitHub 账号 ID 跨仓库去重，排除机器人。首次贡献以可识别的历史提交为准。

## 02　从应用调用模型，到智能体调用 API

假设你在开发一个客服助手。用户先问「退货期限是几天」，紧接着又问「那我上周买的这件衣服，还能退吗？」

第一个问题，助手可以根据退货政策回答。要回答第二个问题，助手还得查到这笔订单，知道用户买了什么、哪天签收。

如果订单 API 已经由 APISIX 代理，团队可以在同一个网关上为客服助手配置模型路由。这样，助手调用模型和查询订单的请求都经过 APISIX。

年初，APISIX 3.15.0 增加了对 Google Cloud Vertex AI、OpenRouter 等服务的支持。到了 3.17.0，开发者还可以通过网关接入 Amazon Bedrock，使用 OpenAI Responses API 和 Anthropic Messages API。

模型多了，平台团队要决定哪些问题交给哪个模型。使用 [3.18.0](/zh/blog/2026/08/20/release-apache-apisix-3.18.0/) 的语义路由功能，开发者可以为每个模型提供几条示例，网关根据用户问题与示例的相似程度选择模型。对于退货政策这类答案可以复用的公开问答，团队还可以开启 AI 响应缓存，减少重复调用。

再来看那件衣服。订单系统通常已经有了查询接口，开发者也写好了 OpenAPI 文档。为了让智能体查一笔订单，还要把接口参数和调用方式再写一遍吗？

9 月，AlinsRan 贡献的 [openapi-to-mcp 插件](https://github.com/apache/apisix/pull/13942) 随 3.19.0 发布。APISIX 可以根据 OpenAPI 文档生成 MCP 工具，校验智能体传来的参数，再调用后端 API。这样，团队就能把已有的订单查询接口提供给智能体，省去了单独部署 MCP 服务的工作。

## 03　四个季度，四个问题

### 第一季度 · 127 次提交｜请求慢在哪一步？

一条请求在网关里多花了几十毫秒，时间用在了域名解析、路由匹配，还是某个插件上？2 月，nic-6443 为 [OpenTelemetry 插件](https://github.com/apache/apisix/pull/12686) 增加了更细的追踪记录。开启追踪后，开发者可以逐段查看一次请求的耗时。年底，社区还把排查步骤写进了官网教程[《用 OpenTelemetry 追踪 AI 网关的聊天请求》](/zh/blog/2026/12/13/ai-gateway-opentelemetry-tracing/)。

还有些问题，最好在请求到来之前就发现。过去，在独立部署模式下，即使把插件名拼错，加载配置时也可能看不到报错。3 月，shreemaan-abhishek 为此[增加了配置校验](https://github.com/apache/apisix/pull/13046)。这两项改动都收录在 4 月发布的 3.16.0 中。

### 第二季度 · 367 次提交｜一次请求该占多少配额？

[3.16.0](/zh/blog/2026/04/07/release-apache-apisix-3.16.0/) 支持在同一条路由上配置多条限流规则。运维人员可以同时控制一条路由每秒的突发流量和每个用户一分钟内的请求总数。

只看请求次数，很难判断后端的实际负担。以 GraphQL 为例，查一个用户名和展开这个用户的全部订单，都只算一次请求。6 月发布的 [3.17.0](/zh/blog/2026/06/15/release-apache-apisix-3.17.0/) 支持按查询深度限流。这项工作一直延续到 9 月，开发者可以进一步为字段和分页参数设置权重，按查询成本分配额度。

### 第三季度 · 366 次提交｜长连接建立以后，网关还能看见什么？

8 月，APISIX 新增了 [Stream 连接指标](https://github.com/apache/apisix/pull/13796)。运维人员可以查看当前的活跃连接数和上下行带宽，还能分辨连接是正常关闭、超时还是被重置。

9 月发布的 [3.19.0](/zh/blog/2026/09/28/release-apache-apisix-3.19.0/) 让插件开发者能进一步处理 WebSocket 消息。启用新的 WebSocket 代理模式后，即使握手已经结束，插件仍可以分别检查或改写客户端和上游发来的消息帧。

### 第四季度 · 322 次提交｜刚恢复的节点该接多少流量？

11 月发布的 [3.20.0](/zh/blog/2026/11/11/release-apache-apisix-3.20.0/) 允许同一个上游从多个 Kubernetes 集群发现服务。其中一个节点刚恢复健康，缓存还没预热。这时就把它原本承担的流量全部送回去，可能会让它再次过载。

3.21.0 改进了轮询上游的慢启动。启用后，即使节点只短暂离线，恢复时也会从较低权重开始接收请求，再逐步恢复到配置的权重。

12 月，NiuBlibing 为 [Helm Chart](https://github.com/apache/apisix-helm-chart/pull/1039) 增加了一个部署选项。团队可以在同一个 Helm Release 中分别部署控制面和数据面。

## 04　数字背后的三个故事

### 一个开关，三个仓库

有些团队希望后端自己保管证书、完成 TLS 握手。网关不解密业务数据，怎么知道该把连接转给哪台服务器？

9 月，AlinsRan 为 [Stream 代理加入了 TLS 透传](https://github.com/apache/apisix/pull/13912)。APISIX 从客户端发来的第一条握手消息中读取服务器名称，选好上游，再把加密流量原样转发过去。

网关能转发了，运维人员去哪里打开这个开关？

10 月，社区在 [Ingress Controller](https://github.com/apache/apisix-ingress-controller/pull/2882) 中加入了对透传模式的支持。在 Kubernetes 上，用户可以通过 Gateway API 的 `TLSRoute` 配置路由。12 月，bzp2010 在 [Dashboard](https://github.com/apache/apisix-dashboard/pull/3519) 的路由编辑页上补齐了服务器名称列表和 TLS 透传选项。

### 一次退出登录，两个开源项目

TLS 透传从网关走到路由编辑页，在三个仓库里都留下了记录。OpenID Connect 会话撤销在网关仓库里只算一个合并的 PR，背后却有两个开源项目近半年的协作。

用户点了「退出登录」，浏览器清除了 Cookie。如果有人事先复制了一份，那份 Cookie 还能用多久？

7 月，Hockenba 为 OpenID Connect 插件提交了[第一版方案](https://github.com/apache/apisix/pull/13651)。管理员可以选择在 Redis 中记录哪些会话已被撤销。这样，当有人拿着 Cookie 副本再次访问时，网关就能查到退出记录。

评审时，大家发现一个意外情况。假如退出时恰好连不上 Redis，即使管理员要求撤销失败时报错，底层库也可能让浏览器继续跳转到退出后的页面。用户以为自己已经退出，Redis 里却没有留下撤销记录。

Hockenba 暂停了 APISIX 这边的工作，先给依赖库 lua-resty-openidc [提交修复](https://github.com/zmartzone/lua-resty-openidc/pull/571)。9 月 5 日，修复合并。他回到 APISIX，更新依赖、补上测试，和评审者继续核对会话刷新和缓存过期时的行为。12 月 28 日，[PR #14242](https://github.com/apache/apisix/pull/14242) 合并了。这是 Hockenba 在 APISIX 主仓库合并的第一个 PR。

那份 Cookie 副本还能用多久？启用 Redis 撤销并成功退出后，本次提交的 Cookie 及其副本在处理退出请求的工作进程里立即失效。其他工作进程可能还保留着之前的校验结果，这段缓存默认保留 5 秒。

### 消失的半秒钟

这 5 秒可以在缓存配置里找到答案。另一个时间问题却出在单位换算上。用户在 Kubernetes 里把超时时间设成半秒，怎么到了网关就变成了零？

Ingress Controller 把 `500ms` 换算成秒时只保留了整数部分。APISIX 拒绝了超时时间为零的配置，同步也随之中断。11 月，efegokdemir [修复了这个换算问题](https://github.com/apache/apisix-ingress-controller/pull/2894)，还加上了回归测试。现在，同样的 `500ms` 传到 APISIX 就是 `0.5` 秒。

## 05　准备升级到 3.21.0？

先查看 [3.21.0 发布说明中的破坏性变更](/zh/blog/2026/11/20/release-apache-apisix-3.21.0/#破坏性变更)，核对 Runtime 版本、Admin API 密钥的角色配置，以及加密插件字段的回滚限制。跨版本升级时，也要检查中间版本的发布说明。

下表列出 3.21.0 已支持的六项功能和各自的引入版本。对照你正在运行的版本，选一个场景在测试环境里验证。

| 引入版本 | 验证方法 |
| --- | --- |
| 3.16.0 | [用 OpenTelemetry 排查慢请求](/zh/docs/apisix/plugins/opentelemetry/#启用全面的请求生命周期追踪)，比较路由匹配和各插件的耗时。 |
| 3.18.0 | [配置语义路由](/zh/docs/apisix/plugins/ai-proxy-multi/#按语义相似度路由)，换个说法提问，看看网关选了哪个模型。 |
| 3.18.0 | 用 [`ai-cache` 缓存公开问答](/zh/docs/apisix/plugins/ai-cache/)，连续两次询问退货政策，检查第二次是否命中缓存。 |
| 3.19.0 | 用 [`openapi-to-mcp` 将 API 转为工具](/zh/docs/apisix/plugins/openapi-to-mcp/#使用示例)，让智能体查询一笔测试订单。 |
| 3.19.0 | [按 GraphQL 查询成本限流](/zh/blog/2026/09/28/release-apache-apisix-3.19.0/#按-graphql-查询成本限流)，比较查询 10 条和 1,000 条记录消耗的配额。 |
| 3.19.0 | [配置 TLS 透传](/zh/docs/apisix/stream-proxy/#tls-透传)，验证不同服务器名称能否匹配到预期上游。 |

### 2027 年值得关注的变化

2026 年 12 月，以下三项改动已合入主分支，**均未包含在 3.21.0 中**。具体发布版本请以[正式发布记录](https://github.com/apache/apisix/releases)为准。

[Coraza WAF 插件](https://github.com/apache/apisix/pull/14288) 可以直接在网关进程内检查 HTTP 请求，团队可以先观察规则命中情况，再决定是否启用拦截。[新版 Dashboard](https://github.com/apache/apisix/pull/14318) 支持搜索和筛选资源，也能在服务或消费者的详情页查看关联资源。使用 OpenID Connect 的团队则可以关注前面提到的 [Redis 会话撤销](https://github.com/apache/apisix/pull/14242)。

## 06　谢谢一起建设 APISIX 的你

修复半秒超时问题的 efegokdemir，正是开头提到的 41 位贡献者之一。只看网关仓库，你找不到这次修复。这也是我们把六个仓库的贡献者放在同一张图里的原因。

<p align="center">
  <a href="https://static.api7.ai/uploads/2026/12/31/DzJ04D6S_2026-annual-report-contributors.webp">
    <img src="https://static.api7.ai/uploads/2026/12/31/DzJ04D6S_2026-annual-report-contributors.webp" alt="Apache APISIX 2026 年度贡献者头像墙，109 位贡献者按 GitHub 账号字母顺序排列" width="540" height="735" loading="lazy" decoding="async" />
  </a>
</p>

提交记录能告诉我们谁做了改动，却很难告诉我们谁最先发现问题，谁把偶发的错误整理成可以复现的步骤，又是谁在升级后回来告诉大家，原来的问题解决了。

感谢每一位提交代码、评审 PR、完善文档、测试版本和反馈问题的伙伴。

第一次用 APISIX？可以从[快速上手指南](/zh/docs/apisix/getting-started/README/)开始，试着[配置并验证第一条路由](/zh/docs/apisix/getting-started/configure-routes/)。如果遇到问题，欢迎在 [GitHub Issues](https://github.com/apache/apisix/issues) 分享复现步骤。想和其他用户讨论部署方案，也可以[加入社区邮件列表或 Slack](/zh/docs/general/join/)。
