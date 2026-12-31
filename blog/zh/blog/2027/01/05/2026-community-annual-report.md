---
title: "Apache APISIX 2026 社区年度报告"
keywords: ["Apache APISIX", "社区年度报告", "API 网关", "AI 网关", "MCP", "开源贡献者"]
description: "2026 年，109 位贡献者参与了 Apache APISIX 六个仓库的建设，核心网关发布了 7 个正式版本。回顾社区如何让智能体调用已有 API，让 TLS 透传从网关走进 Kubernetes 和 Dashboard，以及一次退出登录的改进如何串起两个开源项目。"
tags: [Community]
image: /img/blog/2026-annual-report-zh.png
imageAlt: "Apache APISIX 2026 社区年度报告，六个仓库、109 位贡献者和 1,182 次提交"
---

> 2026 年，109 位贡献者参与了 Apache APISIX 六个仓库的建设，核心网关发布了 7 个正式版本。回顾社区如何让智能体调用已有 API，让 TLS 透传从网关走进 Kubernetes 和 Dashboard，以及一次退出登录的改进如何串起两个开源项目。

<!--truncate-->

2026 年 12 月 28 日，Apache APISIX 合并了 Hockenba 提交的会话撤销功能。这是他在主仓库里第一个获得合并的 PR，距离他提交第一版方案已经过去了将近半年。

用户点了「退出登录」，浏览器也清除了 Cookie。可要是有人事先复制了一份，那份 Cookie 还能用多久？

为了让这份副本也能失效，Hockenba 和参与评审的开发者一路追到了 APISIX 依赖的另一个开源项目。

和 Hockenba 一起出现在年度贡献者名单上的，还有维护 Helm Chart、改进 Dashboard、修复容器镜像和更新官网的伙伴。

## 01　六个仓库，109 位贡献者

2026 年，**109 位贡献者**在 Apache APISIX 核心网关、Dashboard、Ingress Controller、Helm Chart、Docker 和官网这六个仓库留下了提交记录。从可识别的历史提交记录来看，其中 **85 位**是首次向这六个仓库贡献改动。

六个仓库的默认分支共记录了 **1,182 次提交**。其中，核心网关有 776 次，其他五个仓库合计 406 次。

![六个仓库的贡献者人数、每月提交量和各仓库提交数，以及主仓库的 PR 和版本发布时间](/img/blog/2026-annual-data-zh.png)

*图中各版本的发布日期以 [GitHub Releases](https://github.com/apache/apisix/releases) 记录的 UTC 时间为准，可能与中文发布公告的日期相差一天。*

从 2 月的 [3.15.0](/zh/blog/2026/02/05/release-apache-apisix-3.15.0/) 到 11 月的 [3.21.0](/zh/blog/2026/11/20/release-apache-apisix-3.21.0/)，Apache APISIX 核心网关发布了 **7 个正式版本**。[主仓库](https://github.com/apache/apisix)各分支合并了 **815 个 PR**，较 2025 年的 295 个增长了 **176.3%**。

> 数据截至北京时间 2026 年 12 月 31 日 11:43，按 UTC 归入各月。1,182 次提交中，个人账号提交了 1,149 次，Dependabot 提交了 33 次。贡献者按 GitHub 账号 ID 跨仓库去重，排除机器人。下文的季度提交数也覆盖上述六个仓库。

## 02　从应用调用模型，到智能体调用 API

假设你在给一个订单系统做客服助手。起初，它只需要回答「退货期限是几天」。很快，用户就会接着问「那我上周买的这件衣服，还能退吗？」

前一个问题，助手可以根据退货政策回答。要回答后一个问题，它得先查到这笔订单，知道商品是什么、哪天签收。过去一年，APISIX 围绕这两种请求做了不少工作。

年初，APISIX 3.15.0 增加了对 Google Cloud Vertex AI、OpenRouter 等服务的支持。到了 3.17.0，开发者还可以通过网关接入 Amazon Bedrock，使用 OpenAI Responses API 和 Anthropic Messages API。应用沿用熟悉的接口，平台团队可以在网关上统一管理模型调用。

接入多个模型后，团队还得决定哪些问题交给哪个模型，以及哪些回答可以复用。

在 [3.18.0](/zh/blog/2026/08/20/release-apache-apisix-3.18.0/) 中，开发者可以给不同模型各提供几条示例。网关根据用户问题与示例的相似程度选择模型，匹配不上时再交给预先指定的模型。对于退货政策这类可以复用答案的公开问答，还可以启用 AI 响应缓存，通过 Prometheus 查看缓存命中次数和用户收到首个 Token 前的等待时间。

再看第二个问题。查订单的接口早就有了，参数和调用方式也写进了 OpenAPI 文档。要让智能体调用这个接口，开发者还得把同样的信息再写一遍吗？

9 月，AlinsRan 贡献的 [openapi-to-mcp 插件](https://github.com/apache/apisix/pull/13942) 随 3.19.0 发布。开发者可以利用已有的 OpenAPI 文档，把接口提供给支持 MCP 的智能体。APISIX 负责校验工具参数并调用后端 API，团队省去了单独部署 MCP 服务的工作。到了 3.20.0，网关还会过滤接口未声明的查询参数，让后端收到的请求更符合接口约定。

## 03　四个季度，社区一起解决了哪些问题？

### 第一季度 · 127 次提交｜请求慢在哪一步？

一条请求在网关里多花了几十毫秒，时间用在了域名解析、路由匹配，还是某个插件上？2 月，nic-6443 为 [OpenTelemetry 插件](https://github.com/apache/apisix/pull/12686) 增加了更细的追踪记录。开启相应追踪后，开发者可以逐段查看一次请求的耗时。

3 月，shreemaan-abhishek 解决了一个容易让人困惑的问题。以前在独立部署模式下，即使把插件名拼错，加载配置时也可能看不到报错。现在，APISIX 会[拒绝包含未知插件的配置](https://github.com/apache/apisix/pull/13046)。这两项改动都收录在 4 月发布的 3.16.0 中。

### 第二季度 · 367 次提交｜一次请求该占多少配额？

[3.16.0](/zh/blog/2026/04/07/release-apache-apisix-3.16.0/) 支持在同一条路由上配置多条限流规则。比如，一个接口既要控制每秒的突发流量，又要限制每个用户一分钟内的请求总数，运维人员可以把两条规则写在同一份插件配置里。

对 GraphQL 接口来说，查询一个用户名和展开这个用户的全部订单，都只算一次请求，后端要做的工作却相差很大。6 月发布的 [3.17.0](/zh/blog/2026/06/15/release-apache-apisix-3.17.0/) 开始支持按查询深度限流。

同一版本新增的 SAML 认证插件，还让社区发现了一个打包问题。插件依赖的两个运行库没有装进 Docker 镜像，导致用户启动网关时无法加载插件。6 月 30 日，shreemaan-abhishek 在 [Docker 仓库补齐了这两项依赖](https://github.com/apache/apisix-docker/pull/627)。

### 第三季度 · 366 次提交｜长连接建立以后，网关还能看见什么？

8 月，APISIX 新增了 [Stream 连接指标](https://github.com/apache/apisix/pull/13796)。运维人员可以看到当前有多少活跃连接、上下行各用了多少带宽，还能分辨连接是正常关闭、超时还是被重置。

9 月发布的 [3.19.0](/zh/blog/2026/09/28/release-apache-apisix-3.19.0/) 让插件开发者能进一步处理 WebSocket 消息。启用新的 WebSocket 代理模式后，即使握手已经结束，插件仍可以分别检查或改写客户端和上游发来的消息帧。

同月，社区还解决了另一个问题。假如证书由后端保管，网关怎么在不解密流量的情况下，把连接转给正确的服务？AlinsRan 在 [Stream 代理中加入 TLS 透传](https://github.com/apache/apisix/pull/13912)，让 APISIX 可以根据客户端握手时提供的服务器名称选择上游，把加密流量原样转发过去。

### 第四季度 · 322 次提交｜怎样把 TLS 透传用起来？

网关支持 TLS 透传后，使用 Kubernetes 的团队还需要一种配置方式。10 月，社区在 [Ingress Controller](https://github.com/apache/apisix-ingress-controller/pull/2882) 中加入了对透传模式的支持，用户可以通过 Gateway API 的 TLSRoute 配置路由。12 月，bzp2010 又在 [Dashboard](https://github.com/apache/apisix-dashboard/pull/3519) 中补上了服务器名称列表和 TLS 透传选项。运维人员在界面上修改 Stream 路由时，也能查看并保留这些设置了。

部署方式也有了新选择。11 月发布的 [3.20.0](/zh/blog/2026/11/11/release-apache-apisix-3.20.0/) 允许同一个上游从多个 Kubernetes 集群发现服务。[3.21.0](/zh/blog/2026/11/20/release-apache-apisix-3.21.0/) 改进了慢启动，开启该功能的轮询上游可以让恢复健康的节点从较低权重开始接收流量。12 月，NiuBlibing 还为 [Helm Chart](https://github.com/apache/apisix-helm-chart/pull/1039) 增加了用同一个 Helm Release 分别部署控制面和数据面的选项。

12 月，[Coraza WAF 插件](https://github.com/apache/apisix/pull/14288)、[新版 Dashboard](https://github.com/apache/apisix/pull/14318) 和开头提到的会话撤销功能也合入了网关主分支。这些改动尚未包含在 3.21.0 中。

## 04　一个退出登录的问题，两个开源项目

回到 Hockenba 的[第一版方案](https://github.com/apache/apisix/pull/13651)。7 月，他为 OpenID Connect 插件提出了一项改进。对于保存在 Cookie 里的会话，管理员可以选择用 Redis 记录撤销信息。这样，用户退出后，即使浏览器之外还留着一份相同的 Cookie，网关也有办法判断它是否已经失效。

评审中，大家发现了一个容易忽略的情况。假如退出时 Redis 恰好连不上，即使管理员要求在撤销失败时报错，底层库也可能继续把用户跳转到退出后的页面。用户看到自己已经退出，Redis 里却没有留下撤销记录。

Hockenba 暂停了 APISIX 这边的工作，先给依赖库 lua-resty-openidc [提交修复](https://github.com/zmartzone/lua-resty-openidc/pull/571)。9 月 5 日，修复合并。他回到 APISIX，更新依赖、补上测试，和评审者继续核对会话刷新和缓存过期时的行为。12 月 28 日，[PR #14242](https://github.com/apache/apisix/pull/14242) 最终合并。

那么，退出登录后，副本到底还能用多久？启用 Redis 撤销并成功退出后，本次提交的 Cookie 及其副本在处理退出请求的工作进程里立即失效。其他工作进程可能还缓存着之前的校验结果，这段缓存默认保留 5 秒。

在主仓库的统计里，这只算一个合并的 PR。要说清楚这一次贡献，却需要翻开两个项目里近半年的讨论。

## 05　谢谢一起建设 APISIX 的你

2026 年有 19 位贡献者在多个仓库提交过改动。把六个仓库的记录放到一起看，我们还发现，109 人中有 41 人只在核心网关以外的仓库提交过改动。如果只看主仓库，我们就会错过这 41 个名字。

![Apache APISIX 2026 年度贡献者头像墙，109 位贡献者按 GitHub 账号字母顺序排列](/img/blog/2026-contributors-wall-zh.png)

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

还有一些贡献，单靠提交记录很难看见。有人把偶尔出现的问题整理成可以复现的步骤，有人逐行检查补丁，有人更新文档，也有人在升级后回来告诉大家，原来的问题解决了。

谢谢你们。新的一年，如果你在使用 APISIX 时遇到一个说不通的现象，欢迎把它写进 [GitHub Issues](https://github.com/apache/apisix/issues)。也许下一次改进，就从你留下的那几行复现步骤开始。
