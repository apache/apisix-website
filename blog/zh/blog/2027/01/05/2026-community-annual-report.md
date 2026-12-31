---
title: "Apache APISIX 2026 社区年度报告"
keywords: ["Apache APISIX", "社区年度报告", "API 网关", "AI 网关", "MCP", "开源贡献者"]
description: "2026 年，Apache APISIX 社区发布了 7 个网关正式版本，六个仓库共有 109 位贡献者。回顾 AI 网关、MCP、GraphQL 限流和插件耗时追踪的进展，了解升级到 3.21.0 前可以验证的六个场景。"
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/31/hSntA3bV_2026-annual-report-cover.webp
imageAlt: "Apache APISIX 2026 社区年度报告，六个仓库、109 位贡献者和 1,182 次提交"
---

> 2026 年，Apache APISIX 社区发布了 7 个网关版本。年初，开发者可以通过 APISIX 接入更多大模型。到了 9 月，智能体也能通过 APISIX 调用已有的业务 API。在日常的网关运维中，团队可以按 GraphQL 查询成本分配额度，也能查清一次请求在各个插件上花了多少时间。

<!--truncate-->

整理年度贡献者名单时，我们把六个仓库的提交记录放在了一起。**109 位贡献者中，有 41 位的提交全部来自核心网关以外的仓库。**

用 Helm 部署 APISIX，在 Dashboard 里修改路由，通过 Ingress Controller 同步配置，这些日常操作都可能用到他们的改动。

## 01　六个仓库，1,182 次提交

核心网关、Dashboard、Ingress Controller、Helm Chart、Docker 和官网的默认分支共记录了 **1,182 次提交**。其中，核心网关有 776 次，其他五个仓库合计 406 次。

在这 109 位贡献者中，**85 位**第一次在这些仓库留下提交记录，**19 位**参与了多个仓库的建设。

<p align="center">
  <a href="https://static.api7.ai/uploads/2026/12/31/1mQuKP81_2026-annual-report-data.webp">
    <img src="https://static.api7.ai/uploads/2026/12/31/1mQuKP81_2026-annual-report-data.webp" alt="六个仓库的贡献者人数、每月提交量和各仓库提交数，以及主仓库的 PR 和版本发布时间" width="540" height="1011" loading="lazy" decoding="async" />
  </a>
</p>

*图中各版本的发布日期以 [GitHub Releases](https://github.com/apache/apisix/releases) 记录的 UTC 时间为准，可能与中文发布公告的日期相差一天。*

从 2 月的 [3.15.0](/zh/blog/2026/02/05/release-apache-apisix-3.15.0/) 到 11 月的 [3.21.0](/zh/blog/2026/11/20/release-apache-apisix-3.21.0/)，相邻两个正式版本平均间隔约 48 天。[主仓库](https://github.com/apache/apisix)各分支共合并 **815 个 PR**，较 2025 年的 295 个增长了 **176.3%**。

> 统计截至北京时间 2026 年 12 月 31 日 11:43。月度和季度数据按 UTC 汇总六个仓库默认分支的提交。1,182 次提交中，个人账号提交了 1,149 次，Dependabot 提交了 33 次。贡献者按 GitHub 账号 ID 跨仓库去重，排除机器人。首次贡献以可识别的历史提交为准。

## 02　同一个网关，从应用调用模型到智能体调用 API

已经用 APISIX 管理业务 API 的团队，接入大模型时还需要单独维护一套网关吗？

以客服助手为例。应用调用模型、智能体查询订单，这两类请求都可以经过同一个 APISIX 网关。

用户先问「退货期限是几天」，紧接着追问「那我上周买的这件衣服，还能退吗？」

第一个问题，助手根据退货政策就能回答。要回答第二个问题，助手还得查到这笔订单，确认用户买了什么、哪天签收。

**应用调用模型。** 客服助手需要调用模型来理解问题、组织回答。年初，3.15.0 增加了对 Google Cloud Vertex AI 和 OpenRouter 的支持。到了 6 月的 [3.17.0](/zh/blog/2026/06/15/release-apache-apisix-3.17.0/)，开发者还可以通过 APISIX 接入 Amazon Bedrock，使用 OpenAI Responses API 和 Anthropic Messages API。

**网关按问题选择模型。** 从 [3.18.0](/zh/blog/2026/08/20/release-apache-apisix-3.18.0/) 起，开发者可以为每个模型提供几条示例，网关根据问题与示例的语义相似度选择模型。像退货政策这样的公开问答，还可以用 `ai-cache` 缓存回答，减少重复调用。

**智能体调用订单 API。** 那件衣服能不能退，要看这位用户自己的订单。9 月，AlinsRan 贡献的 [`openapi-to-mcp` 插件](https://github.com/apache/apisix/pull/13942) 随 [3.19.0](/zh/blog/2026/09/28/release-apache-apisix-3.19.0/) 发布。如果订单系统已有 OpenAPI 文档，APISIX 就能据此生成符合模型上下文协议（MCP）的工具，校验智能体传来的参数，再调用订单查询接口。团队无需为此单独部署 MCP 服务。

## 03　生产环境中的四项改进

### 流量控制与查询成本

查询一个用户名和展开这个用户的全部订单，在 GraphQL 里都只算一次请求。两者该占用一样的配额吗？

[3.16.0](/zh/blog/2026/04/07/release-apache-apisix-3.16.0/) 支持在同一条路由上配置多条限流规则，既能控制整条路由每秒的突发流量，也能限制每位用户一分钟内的请求总数。针对 GraphQL，3.17.0 支持按查询深度限流，3.19.0 又允许为字段和分页参数设置权重。这样，即使两次查询的深度相同，取 1,000 条记录也可以比取 10 条消耗更多配额。

### 多集群服务发现与节点恢复

[3.20.0](/zh/blog/2026/11/11/release-apache-apisix-3.20.0/) 允许同一个上游从多个 Kubernetes 集群发现服务。假如其中一个节点刚恢复健康，缓存还没预热，立刻接回原来的流量可能会让它再次过载。

3.21.0 改进了轮询上游的慢启动。启用后，即使节点只短暂离线，恢复时也会从较低权重开始接收请求，再逐步恢复到配置的权重。12 月，NiuBlibing 还为 [Helm Chart](https://github.com/apache/apisix-helm-chart/pull/1039) 增加了在同一个 Helm Release 中分别部署控制面和数据面的选项。

### 请求追踪与配置校验

一次请求在网关里多花了几十毫秒，时间用在了域名解析、路由匹配，还是某个插件上？nic-6443 为 [OpenTelemetry 插件](https://github.com/apache/apisix/pull/12686) 增加了更细的追踪记录。开启详细追踪后，开发者可以逐段查看耗时。社区也把排查步骤写进了[聊天请求追踪教程](/zh/blog/2026/12/13/ai-gateway-opentelemetry-tracing/)。

还有些问题，在请求到来之前就能发现。shreemaan-abhishek 为独立部署模式[增加了未知插件校验](https://github.com/apache/apisix/pull/13046)。如果拼错了插件名，加载配置时就会报错。这两项改动都随 3.16.0 发布。

### 长连接的监控与消息处理

新增的 [Stream 连接指标](https://github.com/apache/apisix/pull/13796) 记录了活跃连接数和上下行带宽，运维人员还能区分连接是正常关闭、超时还是被重置。

对 WebSocket 连接，3.19.0 还提供了一种新的代理模式。启用后，即使握手已经结束，插件仍可以分别检查或改写客户端和上游发来的消息帧。

## 04　数字背后的社区协作

### 一个 TLS 透传开关，三个仓库

有些团队希望后端保管证书、完成 TLS 握手。网关不解密业务数据，怎么知道该把连接转给哪台服务器？

9 月，AlinsRan 为 [Stream 代理加入了 TLS 透传](https://github.com/apache/apisix/pull/13912)。APISIX 从客户端的握手消息中读取服务器名称（SNI），选好上游，再把加密流量原样转发过去。10 月，[Ingress Controller](https://github.com/apache/apisix-ingress-controller/pull/2882) 也支持了 TLS 透传。用户可以通过 Kubernetes Gateway API 的 `TLSRoute` 配置路由。

还有一个问题。假如运维人员在 Dashboard 里只改了路由描述，原来的透传设置还在吗？

当时，Dashboard 保存路由时会丢掉服务器名称列表和 TLS 透传设置。在同时支持 TLS 终止和透传的监听端口上，原本由后端完成的握手就可能改由网关完成。

12 月，bzp2010 [更新了 Dashboard 的路由编辑页](https://github.com/apache/apisix-dashboard/pull/3519)。新版界面可以编辑服务器名称列表、切换透传开关。只改描述再保存，原有设置也会保留下来。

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

这次修复的改动都在 Ingress Controller 仓库里。只看核心网关的提交记录，我们就会漏掉 efegokdemir 和另外 40 位贡献者。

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

## 06　2027 年值得关注的变化

2026 年 12 月，社区将以下三项改动合入了主分支。**3.21.0 尚未包含这些改动**，具体发布版本请以[正式发布记录](https://github.com/apache/apisix/releases)为准。

- [Coraza WAF 插件](https://github.com/apache/apisix/pull/14288) 可以直接在网关进程内检查 HTTP 请求。团队可以先观察规则命中情况，再决定是否启用拦截。
- [新版 Dashboard](https://github.com/apache/apisix/pull/14318) 支持搜索和筛选资源，也能在服务或消费者的详情页查看关联资源。
- 使用 OpenID Connect 的团队可以选择[在 Redis 中记录已撤销的会话](https://github.com/apache/apisix/pull/14242)，让网关在用户退出后识别此前复制的 Cookie。

## 谢谢一起建设 APISIX 的你

下一次在 Kubernetes 里写下 `500ms`，也许你会想起 efegokdemir。这也是我们把六个仓库的 109 位贡献者放在同一张头像墙上的原因。

<p align="center">
  <a href="https://static.api7.ai/uploads/2026/12/31/DzJ04D6S_2026-annual-report-contributors.webp">
    <img src="https://static.api7.ai/uploads/2026/12/31/DzJ04D6S_2026-annual-report-contributors.webp" alt="Apache APISIX 2026 年度贡献者头像墙，109 位贡献者按 GitHub 账号字母顺序排列" width="540" height="735" loading="lazy" decoding="async" />
  </a>
</p>

提交记录能告诉我们谁做了改动，却很难告诉我们谁最先发现问题，谁把偶发的错误整理成可以复现的步骤，又是谁在升级后回来告诉大家，原来的问题解决了。

感谢每一位提交代码、评审 PR、完善文档、测试版本和反馈问题的伙伴。

第一次用 APISIX？可以从[快速上手指南](/zh/docs/apisix/getting-started/README/)开始，试着[配置并验证第一条路由](/zh/docs/apisix/getting-started/configure-routes/)。如果想接入大模型，可以继续试试 [`ai-proxy` 插件](/zh/docs/apisix/plugins/ai-proxy/)。

遇到问题，欢迎在 [GitHub Issues](https://github.com/apache/apisix/issues) 分享复现步骤。想和其他用户讨论部署方案，也可以[加入社区邮件列表或 Slack](/zh/docs/general/join/)。
