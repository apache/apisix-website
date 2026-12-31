---
title: "Apache APISIX 2026 Year in Review"
keywords: ["Apache APISIX", "Community", "Year in Review", "API Gateway", "AI Gateway", "MCP", "Open Source"]
description: "In 2026, 109 people contributed to Apache APISIX across six repositories. Explore seven gateway releases and the stories behind TLS passthrough, session revocation, and a missing half second."
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/31/XJIVBiNh_2026-annual-report-en.webp
imageAlt: "Apache APISIX 2026 Year in Review, with 109 contributors and 1,182 commits across six repositories"
---

> In 2026, **109 people** contributed to Apache APISIX across six repositories. Had we counted only commits to the gateway itself, **we'd have missed 41 of them**.

<!--truncate-->

You may have used their work the last time you installed APISIX with Helm, edited a route in the Dashboard, or changed a timeout in Kubernetes.

The community shipped seven gateway releases this year. In February, we gave developers more ways to call AI models from their applications. By September, teams could use APISIX to make their existing APIs available to AI agents. Along the way, we found better ways to trace slow requests, measure the cost of a GraphQL query, and bring servers back into rotation after an outage.

## The year in numbers

We counted **1,182 commits** on the default branches of six repositories. The core gateway accounted for 776. The other 406 came from the website, Ingress Controller, Dashboard, Helm chart, and Docker repositories. Of the 109 contributors, **85** made their first recorded commit to any of the six repositories this year, and **19** contributed to more than one.

Across all branches of [apache/apisix](https://github.com/apache/apisix), we merged **815 pull requests**, up 176.3% from 295 in 2025. We shipped seven stable releases, from [3.15.0](/blog/2026/02/05/release-apache-apisix-3.15.0/) in February to [3.21.0](/blog/2026/11/20/release-apache-apisix-3.21.0/) in November.

![Monthly commits across six APISIX repositories, commits by repository, and the seven gateway releases in 2026](https://static.api7.ai/uploads/2026/12/31/nuY5guN2_2026-annual-data-en.webp)

*Dates in the chart come from [GitHub Releases](https://github.com/apache/apisix/releases) in UTC and may differ by a day from the release announcements.*

> Our snapshot runs through 03:43 UTC on December 31, 2026. Individuals authored 1,149 commits and Dependabot authored 33. We counted each GitHub account ID once across the six repositories, excluded bots from the contributor totals, and used the earliest commit we could attribute to each account to identify first-time contributors. Monthly and quarterly totals use UTC.

## "Can I still return this jacket?"

Imagine you're building a customer support assistant. A shopper asks, "How long do I have to return something?"

Then they ask, "Can I still return the jacket I bought last week?"

The first answer is in the store's return policy. For the second, the assistant needs to look up the order and find out when the jacket arrived.

To answer either question, the assistant needs a model to interpret what the shopper is asking. APISIX 3.15.0 added support for Google Cloud Vertex AI and OpenRouter. In June, 3.17.0 added Amazon Bedrock, the OpenAI Responses API, and the Anthropic Messages API.

With several models available, how do you pick one for each question? In [3.18.0](/blog/2026/08/20/release-apache-apisix-3.18.0/), you can give the gateway a few example prompts for each model. Semantic routing uses those examples to match incoming questions to a model. For a question about the store's published return policy, the `ai-cache` plugin can save a trip to the model by reusing a previous answer.

That still leaves the jacket. If your team already has an order lookup API and an OpenAPI document describing it, how much more work does it take to let the assistant look up the order?

In September, [3.19.0](/blog/2026/09/28/release-apache-apisix-3.19.0/) shipped with AlinsRan's [`openapi-to-mcp` plugin](https://github.com/apache/apisix/pull/13942). APISIX can turn that operation into a Model Context Protocol (MCP) tool, validate the arguments the agent supplies, and call the order API. Your team can use the existing API without running a separate MCP server.

## Four questions we worked on this year

### Q1 · 127 commits

**Where did those extra milliseconds go?** When a chat request slows down, you want to know how much time the gateway spent on DNS resolution, route matching, and each plugin. In February, nic-6443 added [more detailed OpenTelemetry spans](https://github.com/apache/apisix/pull/12686). By December, the community had published a [walkthrough for tracing a chat request](/blog/2026/12/13/ai-gateway-opentelemetry-tracing/).

Some problems were easier to catch before the first request arrived. In March, shreemaan-abhishek added [a check for unknown plugins](https://github.com/apache/apisix/pull/13046) so a typo in a plugin name would surface when APISIX loaded a standalone configuration. Both changes shipped in April.

### Q2 · 367 commits

**How much of a quota should one request use?** With [3.16.0](/blog/2026/04/07/release-apache-apisix-3.16.0/), operators could set two limits on the same route, one for bursts of traffic per second and another for the number of requests each user could make per minute.

In GraphQL, fetching a customer's name counts as one request. So does fetching their entire order history. [3.17.0](/blog/2026/06/15/release-apache-apisix-3.17.0/) introduced limits based on query depth. By September, teams could assign weights to fields and account for page size when calculating the cost of a query.

Shortly after 3.17.0 shipped, the community spotted a packaging problem. The new SAML authentication plugin couldn't load in the Docker image because two libraries were missing. On June 30, shreemaan-abhishek [added both dependencies](https://github.com/apache/apisix-docker/pull/627).

### Q3 · 366 commits

**What happens after the handshake?** In August, new [stream metrics](https://github.com/apache/apisix/pull/13796) let operators see how many connections were open, how much bandwidth they used in each direction, and whether they closed normally, timed out, or were reset.

In September, 3.19.0 gave plugin authors a closer look at WebSocket traffic. With the new WebSocket proxy mode enabled, plugins can inspect or rewrite individual frames in either direction for the lifetime of the connection.

### Q4 · 322 commits

**How much traffic should a recovering server get?** In November, [3.20.0](/blog/2026/11/11/release-apache-apisix-3.20.0/) let teams discover endpoints for a single upstream across multiple Kubernetes clusters. A server returning to that pool might still be warming its caches. With slow start enabled on a round-robin upstream, 3.21.0 lets a recovering server take a smaller share of traffic at first and gradually work back up to its usual share.

In December, NiuBlibing [updated the Helm chart](https://github.com/apache/apisix-helm-chart/pull/1039) so teams could deploy the control plane and data plane separately in a single Helm release.

*Session revocation, the [Coraza WAF plugin](https://github.com/apache/apisix/pull/14288), and the [updated Dashboard](https://github.com/apache/apisix/pull/14318) all landed on the gateway's main development branch in December, after 3.21.0 shipped.*

## Three stories behind the numbers

### One setting in three repositories

Sometimes the most useful thing a gateway can do with an encrypted connection is leave it alone. A team might want the backend to keep its certificate and handle the TLS handshake, while APISIX decides where the connection goes.

In September, AlinsRan [added TLS passthrough](https://github.com/apache/apisix/pull/13912) to the stream proxy. APISIX reads the server name from the client's TLS ClientHello and forwards the encrypted traffic to the right backend.

That took care of the connection. Where would an operator go to turn passthrough on?

In October, the [Ingress Controller](https://github.com/apache/apisix-ingress-controller/pull/2882) gained support for configuring passthrough in Kubernetes with the Gateway API's `TLSRoute`. In December, bzp2010 [added the controls to the Dashboard](https://github.com/apache/apisix-dashboard/pull/3519). Operators could now edit the list of server names and enable passthrough on the same screen.

### One logout, two open source projects

You can trace TLS passthrough through three APISIX repositories. OpenID Connect session revocation takes up just one line in our list of merged pull requests. Behind that line are nearly six months of work across two open source projects.

When you sign out, your browser clears its session cookie. What happens to a copy someone made before you signed out?

In July, Hockenba [proposed a way](https://github.com/apache/apisix/pull/13651) for the OpenID Connect plugin to record revoked sessions in Redis. The review turned up a tricky case. What if Redis was unreachable just as someone clicked "Sign out"?

Even when the operator had configured APISIX to report a failure, the underlying library could still redirect the browser to the signed-out page. Everything looked fine to the user. Redis had no record of the logout.

Hockenba took the problem to [lua-resty-openidc](https://github.com/zmartzone/lua-resty-openidc/pull/571). Its maintainers merged the fix on September 5. Back in APISIX, Hockenba updated the dependency, added tests, and worked through session refresh and cache expiration with reviewers. On December 28, [#14242](https://github.com/apache/apisix/pull/14242) became Hockenba's first merged pull request in the gateway repository.

So how long does that copy work? With Redis revocation enabled, the worker that handles a successful logout immediately rejects the cookie and any copies. Another worker may still have a cached result saying the cookie is valid. By default, that result expires after five seconds.

### The half second that went missing

The five-second window is easy to explain once you know about the cache. A timeout in Kubernetes posed a different question. How could half a second turn into zero?

When a user set a timeout of `500ms` in Kubernetes, the controller converted it to seconds and dropped the fractional part. Half a second became zero. APISIX rejected the configuration, and the controller stopped syncing it.

In November, efegokdemir [fixed the conversion and added regression tests](https://github.com/apache/apisix-ingress-controller/pull/2894). The same `500ms` setting now reaches APISIX as `0.5` seconds.

## Thank you to everyone who contributed

**efegokdemir is one of the 41 people we'd have missed** if we'd counted only commits to the gateway. For anyone who needed that timeout to work, the Ingress Controller fix was the APISIX change that mattered.

![The 109 Apache APISIX contributors in 2026, in alphabetical order by GitHub username](https://static.api7.ai/uploads/2026/12/31/ZifoRRRL_2026-contributors-wall-en.webp)

<details>
<summary>See all 109 contributors and the repositories they worked on</summary>

| GitHub username | Repositories |
| --- | --- |
| [1t1sCooL](https://github.com/1t1sCooL) | Core gateway |
| [abhinav-phi](https://github.com/abhinav-phi) | Core gateway |
| [ahmedgabers](https://github.com/ahmedgabers) | Helm chart |
| [Alind1007](https://github.com/Alind1007) | Core gateway |
| [AlinsRan](https://github.com/AlinsRan) | Core gateway, Helm chart, Ingress Controller, Website |
| [alliasgher](https://github.com/alliasgher) | Ingress Controller |
| [AnanthaKrishnanJ2001](https://github.com/AnanthaKrishnanJ2001) | Core gateway |
| [Arjen10](https://github.com/Arjen10) | Core gateway |
| [ArnaudCHT](https://github.com/ArnaudCHT) | Helm chart |
| [arpitjain099](https://github.com/arpitjain099) | Core gateway |
| [AruneshDwivedi](https://github.com/AruneshDwivedi) | Ingress Controller |
| [ayush-singh-0601](https://github.com/ayush-singh-0601) | Core gateway |
| [b4u-mw](https://github.com/b4u-mw) | Helm chart |
| [Baluduvamsi2006](https://github.com/Baluduvamsi2006) | Dashboard |
| [Baoyuantop](https://github.com/Baoyuantop) | Core gateway, Website, Dashboard |
| [basantjamwal](https://github.com/basantjamwal) | Website |
| [beardnick](https://github.com/beardnick) | Core gateway |
| [bhuvan-somisetty](https://github.com/bhuvan-somisetty) | Core gateway |
| [birke-kb](https://github.com/birke-kb) | Helm chart |
| [blaisewang](https://github.com/blaisewang) | Core gateway |
| [bzp2010](https://github.com/bzp2010) | Core gateway, Ingress Controller, Dashboard |
| [charliesheh](https://github.com/charliesheh) | Core gateway |
| [ChuanFF](https://github.com/ChuanFF) | Core gateway |
| [cybersec-jochenarnold](https://github.com/cybersec-jochenarnold) | Core gateway |
| [DanielWu-star](https://github.com/DanielWu-star) | Core gateway |
| [Dhairya-007](https://github.com/Dhairya-007) | Core gateway |
| [Divyanshu-s13](https://github.com/Divyanshu-s13) | Dashboard |
| [dovics](https://github.com/dovics) | Ingress Controller |
| [dpagidas](https://github.com/dpagidas) | Helm chart |
| [DSingh0304](https://github.com/DSingh0304) | Dashboard |
| [ecsimsw](https://github.com/ecsimsw) | Core gateway |
| [efegokdemir](https://github.com/efegokdemir) | Ingress Controller |
| [Episkey-G](https://github.com/Episkey-G) | Ingress Controller |
| [Ethan-Zhang-ZH](https://github.com/Ethan-Zhang-ZH) | Core gateway |
| [farisbasha](https://github.com/farisbasha) | Core gateway |
| [francescodedomenico](https://github.com/francescodedomenico) | Core gateway |
| [GitNimay](https://github.com/GitNimay) | Core gateway |
| [grapestore](https://github.com/grapestore) | Core gateway |
| [guoqqqi](https://github.com/guoqqqi) | Website, Helm chart |
| [hachi029](https://github.com/hachi029) | Core gateway |
| [hanzhenfang](https://github.com/hanzhenfang) | Helm chart |
| [Hathoute](https://github.com/Hathoute) | Helm chart |
| [hemanthjk-c](https://github.com/hemanthjk-c) | Ingress Controller |
| [Hockenba](https://github.com/Hockenba) | Core gateway |
| [huangkevin-apr](https://github.com/huangkevin-apr) | Website |
| [hummingg](https://github.com/hummingg) | Core gateway |
| [Hwting](https://github.com/Hwting) | Core gateway |
| [hyarkoni-DN](https://github.com/hyarkoni-DN) | Ingress Controller |
| [j1sk1ss](https://github.com/j1sk1ss) | Core gateway |
| [janiussyafiq](https://github.com/janiussyafiq) | Core gateway, Docker, Ingress Controller, Dashboard, Helm chart |
| [jlongWang](https://github.com/jlongWang) | Core gateway |
| [johannes-engler-mw](https://github.com/johannes-engler-mw) | Ingress Controller |
| [juzhiyuan](https://github.com/juzhiyuan) | Core gateway, Website |
| [kayx23](https://github.com/kayx23) | Ingress Controller, Core gateway, Website, Docker |
| [kevinlzw](https://github.com/kevinlzw) | Core gateway |
| [Kinsue](https://github.com/Kinsue) | Core gateway |
| [liangguifeng](https://github.com/liangguifeng) | Dashboard |
| [LiteSun](https://github.com/LiteSun) | Core gateway, Dashboard |
| [locker95](https://github.com/locker95) | Core gateway |
| [lordcheng10](https://github.com/lordcheng10) | Core gateway |
| [luarx](https://github.com/luarx) | Core gateway |
| [lxbme](https://github.com/lxbme) | Core gateway, Dashboard, Website |
| [martin-mat](https://github.com/martin-mat) | Helm chart |
| [membphis](https://github.com/membphis) | Core gateway |
| [moonming](https://github.com/moonming) | Website, Core gateway, Dashboard, Helm chart, Docker |
| [Namanlashkari](https://github.com/Namanlashkari) | Core gateway |
| [nic-6443](https://github.com/nic-6443) | Core gateway, Ingress Controller, Helm chart, Docker |
| [nikaro](https://github.com/nikaro) | Helm chart |
| [NiuBlibing](https://github.com/NiuBlibing) | Helm chart |
| [okaybase](https://github.com/okaybase) | Dashboard, Core gateway |
| [omkar619-dev](https://github.com/omkar619-dev) | Core gateway |
| [opensource-joe](https://github.com/opensource-joe) | Dashboard |
| [pavankumar-go](https://github.com/pavankumar-go) | Helm chart |
| [potiuk](https://github.com/potiuk) | Ingress Controller, Core gateway |
| [prasunsrivastav123-lang](https://github.com/prasunsrivastav123-lang) | Core gateway |
| [pronchakov](https://github.com/pronchakov) | Core gateway |
| [rg2011](https://github.com/rg2011) | Core gateway |
| [ronething](https://github.com/ronething) | Ingress Controller, Helm chart |
| [ruanweihong-aaa](https://github.com/ruanweihong-aaa) | Core gateway, Helm chart, Website |
| [salty511](https://github.com/salty511) | Docker |
| [SatvikMishra08](https://github.com/SatvikMishra08) | Core gateway |
| [SAY-5](https://github.com/SAY-5) | Helm chart |
| [sebgott](https://github.com/sebgott) | Docker |
| [shreemaan-abhishek](https://github.com/shreemaan-abhishek) | Core gateway, Website, Docker, Helm chart, Ingress Controller |
| [shubhammxv](https://github.com/shubhammxv) | Core gateway |
| [sihyeonn](https://github.com/sihyeonn) | Core gateway |
| [silence8013](https://github.com/silence8013) | Helm chart |
| [SinhSinhAn](https://github.com/SinhSinhAn) | Dashboard |
| [SkyeYoung](https://github.com/SkyeYoung) | Core gateway, Dashboard |
| [SuriyaRuk](https://github.com/SuriyaRuk) | Core gateway |
| [suryaparua-official](https://github.com/suryaparua-official) | Core gateway |
| [Sylchi](https://github.com/Sylchi) | Helm chart |
| [twellck](https://github.com/twellck) | Core gateway |
| [uwej711](https://github.com/uwej711) | Helm chart |
| [vanshaj2023](https://github.com/vanshaj2023) | Dashboard |
| [Varidhi61](https://github.com/Varidhi61) | Core gateway |
| [vijayalakshmipokala](https://github.com/vijayalakshmipokala) | Core gateway |
| [vlad-vinogradov-47](https://github.com/vlad-vinogradov-47) | Core gateway |
| [vlbaluk](https://github.com/vlbaluk) | Core gateway |
| [wangyusheng1985](https://github.com/wangyusheng1985) | Ingress Controller |
| [xiangyanw](https://github.com/xiangyanw) | Helm chart |
| [xiaocanglan1](https://github.com/xiaocanglan1) | Ingress Controller |
| [Y2XNishan](https://github.com/Y2XNishan) | Core gateway |
| [yangkaa](https://github.com/yangkaa) | Ingress Controller |
| [YapWC](https://github.com/YapWC) | Dashboard, Core gateway |
| [Yilialinn](https://github.com/Yilialinn) | Core gateway, Website, Ingress Controller |
| [yuweizzz](https://github.com/yuweizzz) | Core gateway |
| [zhu327](https://github.com/zhu327) | Ingress Controller |
| [Zi-Yi-Ming](https://github.com/Zi-Yi-Ming) | Core gateway |

</details>

A commit tells us who made a change. It rarely tells us who first spotted the bug, who figured out how to reproduce it, or who came back after an upgrade to say, "That fixed it."

Thank you for writing code and docs, reviewing pull requests, testing releases, and telling us what happened when you tried them. If something in APISIX surprises you in 2027, [tell us what you expected and what happened instead](https://github.com/apache/apisix/issues). That's how the next fix gets started.
