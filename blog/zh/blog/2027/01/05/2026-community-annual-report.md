---
title: "Apache APISIX 2026 社区年度报告"
keywords: ["Apache APISIX", "社区年度报告", "API 网关", "AI 网关", "MCP", "开源贡献者"]
description: "2026 年，Apache APISIX 社区的 109 位贡献者在六个仓库留下了 1,182 次提交。回顾核心网关的 7 个正式版本，看看社区如何让智能体调用已有的业务 API，如何让运维人员在 Kubernetes 和 Dashboard 中配置 TLS 透传。"
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/31/6KJmy7p1_2026-annual-report-zh.webp
imageAlt: "Apache APISIX 2026 社区年度报告，六个仓库、109 位贡献者和 1,182 次提交"
---

> 2026 年，Apache APISIX 社区发布了 7 个网关版本。年初，开发者可以通过 APISIX 接入更多大模型。到了 9 月，智能体也能通过 APISIX 调用已有的业务 API。在日常的网关运维中，团队可以按 GraphQL 查询成本分配额度，也能查清一次请求在各个插件上花了多少时间。

<!--truncate-->

整理年度贡献者名单时，我们把六个仓库的提交记录放在了一起。**109 位贡献者中，有 41 位的提交全部来自核心网关以外的仓库。**

用 Helm 部署 APISIX，在 Dashboard 里修改路由，通过 Ingress Controller 同步配置，这些日常操作都可能用到他们的改动。

## 01　六个仓库，1,182 次提交

核心网关、Dashboard、Ingress Controller、Helm Chart、Docker 和官网的默认分支共记录了 **1,182 次提交**。其中，核心网关有 776 次，其他五个仓库合计 406 次。

在这 109 位贡献者中，**85 位**第一次在这些仓库留下提交记录，**19 位**参与了多个仓库的建设。

![六个仓库的贡献者人数、每月提交量和各仓库提交数，以及主仓库的 PR 和版本发布时间](https://static.api7.ai/uploads/2026/12/31/WeVTADBd_2026-annual-data-zh.webp)

*图中各版本的发布日期以 [GitHub Releases](https://github.com/apache/apisix/releases) 记录的 UTC 时间为准，可能与中文发布公告的日期相差一天。*

从 2 月的 [3.15.0](/zh/blog/2026/02/05/release-apache-apisix-3.15.0/) 到 11 月的 [3.21.0](/zh/blog/2026/11/20/release-apache-apisix-3.21.0/)，核心网关共发布 **7 个正式版本**。[主仓库](https://github.com/apache/apisix)各分支合并了 **815 个 PR**，较 2025 年的 295 个增长了 **176.3%**。

> 统计截至北京时间 2026 年 12 月 31 日 11:43。月度和季度数据按 UTC 汇总六个仓库默认分支的提交。1,182 次提交中，个人账号提交了 1,149 次，Dependabot 提交了 33 次。贡献者按 GitHub 账号 ID 跨仓库去重，排除机器人。首次贡献以可识别的历史提交为准。

## 02　从应用调用模型，到智能体调用 API

假设你在开发一个客服助手。用户先问「退货期限是几天」，紧接着又问「那我上周买的这件衣服，还能退吗？」

第一个问题，助手可以根据退货政策回答。要回答第二个问题，助手还得查到这笔订单，知道用户买了什么、哪天签收。

这段对话里有两类调用。应用要调用模型来理解问题、组织回答，智能体还要调用订单 API 来查询业务数据。

年初，APISIX 3.15.0 增加了对 Google Cloud Vertex AI、OpenRouter 等服务的支持。到了 3.17.0，开发者还可以通过网关接入 Amazon Bedrock，使用 OpenAI Responses API 和 Anthropic Messages API。

模型多了，平台团队要决定哪些问题交给哪个模型。使用 [3.18.0](/zh/blog/2026/08/20/release-apache-apisix-3.18.0/) 的语义路由功能，开发者可以为每个模型提供几条示例，网关根据用户问题与示例的相似程度选择模型。对于退货政策这类答案可以复用的公开问答，团队还可以开启 AI 响应缓存，减少重复调用。

再来看那件衣服。订单系统通常已经有了查询接口，开发者也写好了 OpenAPI 文档。为了让智能体查一笔订单，还要把接口参数和调用方式再写一遍吗？

9 月，AlinsRan 贡献的 [openapi-to-mcp 插件](https://github.com/apache/apisix/pull/13942) 随 3.19.0 发布。APISIX 可以根据 OpenAPI 文档生成 MCP 工具，校验智能体传来的参数，再调用后端 API。这样，团队就能把已有的订单查询接口提供给智能体，省去了单独部署 MCP 服务的工作。

## 03　四个季度，网关里的变化

### 第一季度 · 127 次提交｜请求慢在哪一步？

一条请求在网关里多花了几十毫秒，时间用在了域名解析、路由匹配，还是某个插件上？2 月，nic-6443 为 [OpenTelemetry 插件](https://github.com/apache/apisix/pull/12686) 增加了更细的追踪记录。开启追踪后，开发者可以逐段查看一次请求的耗时。年底，社区还把排查步骤写进了官网教程[《用 OpenTelemetry 追踪 AI 网关的聊天请求》](/zh/blog/2026/12/13/ai-gateway-opentelemetry-tracing/)。

还有些问题，最好在请求到来之前就发现。过去，在独立部署模式下，即使把插件名拼错，加载配置时也可能看不到报错。3 月，shreemaan-abhishek 为此[增加了配置校验](https://github.com/apache/apisix/pull/13046)。这两项改动都收录在 4 月发布的 3.16.0 中。

### 第二季度 · 367 次提交｜一次请求该占多少配额？

[3.16.0](/zh/blog/2026/04/07/release-apache-apisix-3.16.0/) 支持在同一条路由上配置多条限流规则。运维人员可以同时控制一条路由每秒的突发流量和每个用户一分钟内的请求总数。

只看请求次数，很难判断后端的实际负担。以 GraphQL 为例，查一个用户名和展开这个用户的全部订单，都只算一次请求。6 月发布的 [3.17.0](/zh/blog/2026/06/15/release-apache-apisix-3.17.0/) 支持按查询深度限流。这项工作一直延续到 9 月，开发者可以进一步为字段和分页参数设置权重，按查询成本分配额度。

3.17.0 发布后，社区发现 Docker 镜像里缺少两个运行库，导致新加入的 SAML 认证插件无法加载。6 月 30 日，shreemaan-abhishek 在 [Docker 仓库补齐了依赖](https://github.com/apache/apisix-docker/pull/627)。

### 第三季度 · 366 次提交｜长连接建立以后，网关还能看见什么？

8 月，APISIX 新增了 [Stream 连接指标](https://github.com/apache/apisix/pull/13796)。运维人员可以查看当前的活跃连接数和上下行带宽，还能分辨连接是正常关闭、超时还是被重置。

9 月发布的 [3.19.0](/zh/blog/2026/09/28/release-apache-apisix-3.19.0/) 让插件开发者能进一步处理 WebSocket 消息。启用新的 WebSocket 代理模式后，即使握手已经结束，插件仍可以分别检查或改写客户端和上游发来的消息帧。

也有团队希望网关把加密流量原样转发给后端，由后端保管证书、完成握手。AlinsRan 为 [Stream 代理加入了 TLS 透传](https://github.com/apache/apisix/pull/13912)。网关只需读取客户端握手时提供的服务器名称，就能选择上游，无需解密业务数据。

### 第四季度 · 322 次提交｜从网关到 Kubernetes 和 Dashboard

网关支持 TLS 透传后，使用 Kubernetes 的团队该在哪里配置它？

10 月，社区在 [Ingress Controller](https://github.com/apache/apisix-ingress-controller/pull/2882) 中加入了对透传模式的支持。用户可以通过 Gateway API 的 TLSRoute 配置路由。12 月，bzp2010 在 [Dashboard](https://github.com/apache/apisix-dashboard/pull/3519) 中补上了服务器名称列表和 TLS 透传选项。运维人员也能在界面上查看和修改这些设置了。

11 月发布的 [3.20.0](/zh/blog/2026/11/11/release-apache-apisix-3.20.0/) 允许同一个上游从多个 Kubernetes 集群发现服务。[3.21.0](/zh/blog/2026/11/20/release-apache-apisix-3.21.0/) 改进了慢启动，启用该功能的轮询上游可以让恢复健康的节点从较低权重开始接收流量。12 月，NiuBlibing 为 [Helm Chart](https://github.com/apache/apisix-helm-chart/pull/1039) 增加了用同一个 Helm Release 分别部署控制面和数据面的选项。

12 月合入网关主分支的 [Coraza WAF 插件](https://github.com/apache/apisix/pull/14288)、[新版 Dashboard](https://github.com/apache/apisix/pull/14318) 和 OpenID Connect 会话撤销功能，尚未包含在 3.21.0 中。

## 04　一次退出登录，两个开源项目

TLS 透传从网关走到路由编辑页，三个仓库都留下了记录。会话撤销在 APISIX 主仓库里只算一个合并的 PR，背后却有两个开源项目近半年的协作。

用户点了「退出登录」，浏览器清除了 Cookie。如果有人事先复制了一份，那份 Cookie 还能用多久？

7 月，Hockenba 为 OpenID Connect 插件提交了[第一版方案](https://github.com/apache/apisix/pull/13651)。管理员可以选择在 Redis 中记录哪些会话已被撤销。这样，当有人拿着 Cookie 副本再次访问时，网关就能查到退出记录。

评审时，大家发现一个意外情况。假如退出时恰好连不上 Redis，即使管理员要求撤销失败时报错，底层库也可能让浏览器继续跳转到退出后的页面。用户以为自己已经退出，Redis 里却没有留下撤销记录。

Hockenba 暂停了 APISIX 这边的工作，先给依赖库 lua-resty-openidc [提交修复](https://github.com/zmartzone/lua-resty-openidc/pull/571)。9 月 5 日，修复合并。他回到 APISIX，更新依赖、补上测试，和评审者继续核对会话刷新和缓存过期时的行为。12 月 28 日，[PR #14242](https://github.com/apache/apisix/pull/14242) 合并了。这是 Hockenba 在 APISIX 主仓库合并的第一个 PR。

那份 Cookie 副本还能用多久？启用 Redis 撤销并成功退出后，本次提交的 Cookie 及其副本在处理退出请求的工作进程里立即失效。其他工作进程可能还保留着之前的校验结果，这段缓存默认保留 5 秒。

## 05　谢谢一起建设 APISIX 的你

开头提到的 41 位贡献者中，有一位叫 efegokdemir。

用户在 Kubernetes 里把超时时间设成 500 毫秒，Ingress Controller 换算成秒时却只保留了整数部分。0.5 秒变成了 0，APISIX 拒绝了这份配置，同步也随之中断。11 月，efegokdemir [修复了这个换算问题](https://github.com/apache/apisix-ingress-controller/pull/2894)，还加上了回归测试。

这次修复没有改动核心网关的一行代码，却让用户配置的 500 毫秒超时生效了。这也是我们把六个仓库的贡献者放在同一张图里的原因。

![Apache APISIX 2026 年度贡献者头像墙，109 位贡献者按 GitHub 账号字母顺序排列](https://static.api7.ai/uploads/2026/12/31/p8yBnnTK_2026-contributors-wall-zh.webp)

<details>
<summary>查看全部 109 位贡献者及其参与的仓库</summary>

| GitHub 账号 | 参与的仓库 |
| --- | --- |
| [1t1sCooL](https://github.com/1t1sCooL) | 核心网关 |
| [abhinav-phi](https://github.com/abhinav-phi) | 核心网关 |
| [ahmedgabers](https://github.com/ahmedgabers) | Helm Chart |
| [Alind1007](https://github.com/Alind1007) | 核心网关 |
| [AlinsRan](https://github.com/AlinsRan) | 核心网关、Helm Chart、Ingress Controller、官网 |
| [alliasgher](https://github.com/alliasgher) | Ingress Controller |
| [AnanthaKrishnanJ2001](https://github.com/AnanthaKrishnanJ2001) | 核心网关 |
| [Arjen10](https://github.com/Arjen10) | 核心网关 |
| [ArnaudCHT](https://github.com/ArnaudCHT) | Helm Chart |
| [arpitjain099](https://github.com/arpitjain099) | 核心网关 |
| [AruneshDwivedi](https://github.com/AruneshDwivedi) | Ingress Controller |
| [ayush-singh-0601](https://github.com/ayush-singh-0601) | 核心网关 |
| [b4u-mw](https://github.com/b4u-mw) | Helm Chart |
| [Baluduvamsi2006](https://github.com/Baluduvamsi2006) | Dashboard |
| [Baoyuantop](https://github.com/Baoyuantop) | 核心网关、官网、Dashboard |
| [basantjamwal](https://github.com/basantjamwal) | 官网 |
| [beardnick](https://github.com/beardnick) | 核心网关 |
| [bhuvan-somisetty](https://github.com/bhuvan-somisetty) | 核心网关 |
| [birke-kb](https://github.com/birke-kb) | Helm Chart |
| [blaisewang](https://github.com/blaisewang) | 核心网关 |
| [bzp2010](https://github.com/bzp2010) | 核心网关、Ingress Controller、Dashboard |
| [charliesheh](https://github.com/charliesheh) | 核心网关 |
| [ChuanFF](https://github.com/ChuanFF) | 核心网关 |
| [cybersec-jochenarnold](https://github.com/cybersec-jochenarnold) | 核心网关 |
| [DanielWu-star](https://github.com/DanielWu-star) | 核心网关 |
| [Dhairya-007](https://github.com/Dhairya-007) | 核心网关 |
| [Divyanshu-s13](https://github.com/Divyanshu-s13) | Dashboard |
| [dovics](https://github.com/dovics) | Ingress Controller |
| [dpagidas](https://github.com/dpagidas) | Helm Chart |
| [DSingh0304](https://github.com/DSingh0304) | Dashboard |
| [ecsimsw](https://github.com/ecsimsw) | 核心网关 |
| [efegokdemir](https://github.com/efegokdemir) | Ingress Controller |
| [Episkey-G](https://github.com/Episkey-G) | Ingress Controller |
| [Ethan-Zhang-ZH](https://github.com/Ethan-Zhang-ZH) | 核心网关 |
| [farisbasha](https://github.com/farisbasha) | 核心网关 |
| [francescodedomenico](https://github.com/francescodedomenico) | 核心网关 |
| [GitNimay](https://github.com/GitNimay) | 核心网关 |
| [grapestore](https://github.com/grapestore) | 核心网关 |
| [guoqqqi](https://github.com/guoqqqi) | 官网、Helm Chart |
| [hachi029](https://github.com/hachi029) | 核心网关 |
| [hanzhenfang](https://github.com/hanzhenfang) | Helm Chart |
| [Hathoute](https://github.com/Hathoute) | Helm Chart |
| [hemanthjk-c](https://github.com/hemanthjk-c) | Ingress Controller |
| [Hockenba](https://github.com/Hockenba) | 核心网关 |
| [huangkevin-apr](https://github.com/huangkevin-apr) | 官网 |
| [hummingg](https://github.com/hummingg) | 核心网关 |
| [Hwting](https://github.com/Hwting) | 核心网关 |
| [hyarkoni-DN](https://github.com/hyarkoni-DN) | Ingress Controller |
| [j1sk1ss](https://github.com/j1sk1ss) | 核心网关 |
| [janiussyafiq](https://github.com/janiussyafiq) | 核心网关、Docker、Ingress Controller、Dashboard、Helm Chart |
| [jlongWang](https://github.com/jlongWang) | 核心网关 |
| [johannes-engler-mw](https://github.com/johannes-engler-mw) | Ingress Controller |
| [juzhiyuan](https://github.com/juzhiyuan) | 核心网关、官网 |
| [kayx23](https://github.com/kayx23) | Ingress Controller、核心网关、官网、Docker |
| [kevinlzw](https://github.com/kevinlzw) | 核心网关 |
| [Kinsue](https://github.com/Kinsue) | 核心网关 |
| [liangguifeng](https://github.com/liangguifeng) | Dashboard |
| [LiteSun](https://github.com/LiteSun) | 核心网关、Dashboard |
| [locker95](https://github.com/locker95) | 核心网关 |
| [lordcheng10](https://github.com/lordcheng10) | 核心网关 |
| [luarx](https://github.com/luarx) | 核心网关 |
| [lxbme](https://github.com/lxbme) | 核心网关、Dashboard、官网 |
| [martin-mat](https://github.com/martin-mat) | Helm Chart |
| [membphis](https://github.com/membphis) | 核心网关 |
| [moonming](https://github.com/moonming) | 官网、核心网关、Dashboard、Helm Chart、Docker |
| [Namanlashkari](https://github.com/Namanlashkari) | 核心网关 |
| [nic-6443](https://github.com/nic-6443) | 核心网关、Ingress Controller、Helm Chart、Docker |
| [nikaro](https://github.com/nikaro) | Helm Chart |
| [NiuBlibing](https://github.com/NiuBlibing) | Helm Chart |
| [okaybase](https://github.com/okaybase) | Dashboard、核心网关 |
| [omkar619-dev](https://github.com/omkar619-dev) | 核心网关 |
| [opensource-joe](https://github.com/opensource-joe) | Dashboard |
| [pavankumar-go](https://github.com/pavankumar-go) | Helm Chart |
| [potiuk](https://github.com/potiuk) | Ingress Controller、核心网关 |
| [prasunsrivastav123-lang](https://github.com/prasunsrivastav123-lang) | 核心网关 |
| [pronchakov](https://github.com/pronchakov) | 核心网关 |
| [rg2011](https://github.com/rg2011) | 核心网关 |
| [ronething](https://github.com/ronething) | Ingress Controller、Helm Chart |
| [ruanweihong-aaa](https://github.com/ruanweihong-aaa) | 核心网关、Helm Chart、官网 |
| [salty511](https://github.com/salty511) | Docker |
| [SatvikMishra08](https://github.com/SatvikMishra08) | 核心网关 |
| [SAY-5](https://github.com/SAY-5) | Helm Chart |
| [sebgott](https://github.com/sebgott) | Docker |
| [shreemaan-abhishek](https://github.com/shreemaan-abhishek) | 核心网关、官网、Docker、Helm Chart、Ingress Controller |
| [shubhammxv](https://github.com/shubhammxv) | 核心网关 |
| [sihyeonn](https://github.com/sihyeonn) | 核心网关 |
| [silence8013](https://github.com/silence8013) | Helm Chart |
| [SinhSinhAn](https://github.com/SinhSinhAn) | Dashboard |
| [SkyeYoung](https://github.com/SkyeYoung) | 核心网关、Dashboard |
| [SuriyaRuk](https://github.com/SuriyaRuk) | 核心网关 |
| [suryaparua-official](https://github.com/suryaparua-official) | 核心网关 |
| [Sylchi](https://github.com/Sylchi) | Helm Chart |
| [twellck](https://github.com/twellck) | 核心网关 |
| [uwej711](https://github.com/uwej711) | Helm Chart |
| [vanshaj2023](https://github.com/vanshaj2023) | Dashboard |
| [Varidhi61](https://github.com/Varidhi61) | 核心网关 |
| [vijayalakshmipokala](https://github.com/vijayalakshmipokala) | 核心网关 |
| [vlad-vinogradov-47](https://github.com/vlad-vinogradov-47) | 核心网关 |
| [vlbaluk](https://github.com/vlbaluk) | 核心网关 |
| [wangyusheng1985](https://github.com/wangyusheng1985) | Ingress Controller |
| [xiangyanw](https://github.com/xiangyanw) | Helm Chart |
| [xiaocanglan1](https://github.com/xiaocanglan1) | Ingress Controller |
| [Y2XNishan](https://github.com/Y2XNishan) | 核心网关 |
| [yangkaa](https://github.com/yangkaa) | Ingress Controller |
| [YapWC](https://github.com/YapWC) | Dashboard、核心网关 |
| [Yilialinn](https://github.com/Yilialinn) | 核心网关、官网、Ingress Controller |
| [yuweizzz](https://github.com/yuweizzz) | 核心网关 |
| [zhu327](https://github.com/zhu327) | Ingress Controller |
| [Zi-Yi-Ming](https://github.com/Zi-Yi-Ming) | 核心网关 |

</details>

这份名单能记录谁提交了改动，却很难记下谁最先发现问题，谁把偶发的错误整理成可以复现的步骤，又是谁在升级后回来告诉大家，原来的问题解决了。

感谢每一位提交代码、评审 PR、完善文档、测试版本和反馈问题的伙伴。2027 年，如果你在使用 APISIX 时发现一个值得改进的地方，欢迎到 [GitHub Issues](https://github.com/apache/apisix/issues) 和我们聊聊。
