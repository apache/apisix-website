---
title: "Apache APISIX 2026 Year in Review"
keywords: ["Apache APISIX", "Community", "Year in Review", "API Gateway", "AI Gateway", "MCP", "Open Source"]
description: "In 2026, 109 people contributed to Apache APISIX across six repositories. Explore seven gateway releases and the stories behind TLS passthrough, session revocation, and a missing half second."
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/31/b8MA9Wkf_2026-annual-report-cover-en.webp
imageAlt: "Apache APISIX 2026 Year in Review, with 109 contributors and 1,182 commits across six repositories"
---

> In 2026, **109 people** contributed to Apache APISIX across six repositories. Had we counted only commits to the gateway itself, **we'd have missed 41 of them**.

<!--truncate-->

You may have used their work the last time you installed APISIX with Helm, edited a route in the Dashboard, or changed a timeout in Kubernetes.

The community shipped seven gateway releases in 2026. If you already use APISIX to route traffic to your services, you can use the same gateway to send requests to AI models and give agents access to existing APIs through the Model Context Protocol (MCP).

## The year in numbers

We counted **1,182 commits** on the default branches of six repositories. The core gateway accounted for 776. The other 406 came from the website, Ingress Controller, Dashboard, Helm chart, and Docker repositories. Of the 109 contributors, **85** made their first recorded commit to one of these repositories in 2026, and **19** contributed to more than one.

Across all branches of [apache/apisix](https://github.com/apache/apisix), we merged **815 pull requests**, up 176.3% from 295 in 2025. The average gap between stable releases was about 48 days, from [3.15.0](/blog/2026/02/05/release-apache-apisix-3.15.0/) in February to [3.21.0](/blog/2026/11/20/release-apache-apisix-3.21.0/) in November. In September, 3.19.0 let developers turn existing APIs into MCP tools and gave operators a way to set quotas based on the cost of GraphQL queries.

<p align="center">
  <a href="https://static.api7.ai/uploads/2026/12/31/AoZH4LqG_2026-annual-report-data-en.webp">
    <img src="https://static.api7.ai/uploads/2026/12/31/AoZH4LqG_2026-annual-report-data-en.webp" alt="Monthly commits across six APISIX repositories, commits by repository, and the seven gateway releases in 2026" width="540" height="1021" loading="lazy" decoding="async" />
  </a>
</p>

*Dates in the chart come from [GitHub Releases](https://github.com/apache/apisix/releases) in UTC and may differ by a day from the release announcements.*

> Our snapshot runs through 03:43 UTC on December 31, 2026. Individuals authored 1,149 commits and Dependabot authored 33. We counted each GitHub account ID once across the six repositories, excluded bots from the contributor totals, and used the earliest commit we could attribute to each account to identify first-time contributors. Monthly and quarterly totals use UTC.

## "Can I still return this jacket?"

Imagine you're building a customer support assistant. A shopper asks, "How long do I have to return something?"

Then they ask, "Can I still return the jacket I bought last week?"

The first answer is in the store's return policy. For the second, the assistant needs to look up the order and find out when the jacket arrived.

To answer either question, the assistant needs a model to interpret what the shopper is asking. APISIX 3.15.0 added support for Google Cloud Vertex AI and OpenRouter. In June, 3.17.0 added Amazon Bedrock, the OpenAI Responses API, and the Anthropic Messages API.

With several models available, how do you pick one for each question? In [3.18.0](/blog/2026/08/20/release-apache-apisix-3.18.0/), you can give the gateway a few example prompts for each model. Semantic routing uses those examples to match incoming questions to a model. For a question about the store's published return policy, the `ai-cache` plugin can save a trip to the model by reusing a previous answer.

That still leaves the jacket. If your team already has an order lookup API and an OpenAPI document describing it, how much more work does it take to let the assistant look up the order?

In September, [3.19.0](/blog/2026/09/28/release-apache-apisix-3.19.0/) shipped with AlinsRan's [`openapi-to-mcp` plugin](https://github.com/apache/apisix/pull/13942). APISIX can turn that operation into an MCP tool, validate the arguments the agent supplies, and call the order API. Your team can use the existing API without running a separate MCP server.

## Four questions we worked on in 2026

### Q1 · 127 commits

**Where did those extra milliseconds go?** When a chat request slows down, you want to know how much time the gateway spent on DNS resolution, route matching, and each plugin. In February, nic-6443 added [more detailed OpenTelemetry spans](https://github.com/apache/apisix/pull/12686). By December, the community had published a [walkthrough for tracing a chat request](/blog/2026/12/13/ai-gateway-opentelemetry-tracing/).

Some problems were easier to catch before the first request arrived. In March, shreemaan-abhishek added [a check for unknown plugins](https://github.com/apache/apisix/pull/13046) so a typo in a plugin name would surface when APISIX loaded a standalone configuration. Both changes shipped in April.

### Q2 · 367 commits

**How much of a quota should one request use?** With [3.16.0](/blog/2026/04/07/release-apache-apisix-3.16.0/), operators could set two limits on the same route, one for bursts of traffic per second and another for the number of requests each user could make per minute.

In GraphQL, fetching a customer's name counts as one request. So does fetching their entire order history. [3.17.0](/blog/2026/06/15/release-apache-apisix-3.17.0/) introduced limits based on query depth. By September, teams could assign weights to fields and account for page size when calculating the cost of a query.

### Q3 · 366 commits

**What happens after the handshake?** In August, new [stream metrics](https://github.com/apache/apisix/pull/13796) let operators see how many connections were open, how much bandwidth they used in each direction, and whether they closed normally, timed out, or were reset.

In September, 3.19.0 gave plugin authors a closer look at WebSocket traffic. With the new WebSocket proxy mode enabled, plugins can inspect or rewrite individual frames in either direction for the lifetime of the connection.

### Q4 · 322 commits

**How much traffic should a recovering server get?** In November, [3.20.0](/blog/2026/11/11/release-apache-apisix-3.20.0/) let teams discover endpoints for a single upstream across multiple Kubernetes clusters. A server returning to that pool might still be warming its caches. With slow start enabled on a round-robin upstream, 3.21.0 lets a recovering server take a smaller share of traffic at first and gradually work back up to its usual share.

In December, NiuBlibing [updated the Helm chart](https://github.com/apache/apisix-helm-chart/pull/1039) so teams could deploy the control plane and data plane separately in a single Helm release.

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

## Planning an upgrade to 3.21.0?

Start with the [breaking changes in 3.21.0](/blog/2026/11/20/release-apache-apisix-3.21.0/#breaking-changes). Check your APISIX Runtime version, the roles on your Admin API keys, and the rollback requirements for encrypted plugin fields. If you're skipping releases, review the intervening release notes as well.

All six features below are available in 3.21.0. The first column shows when each one shipped.

| Since | What to try in staging |
| --- | --- |
| 3.16.0 | [Trace a slow request](/docs/apisix/plugins/opentelemetry/#enable-comprehensive-request-lifecycle-tracing) with OpenTelemetry. Compare the time spent matching a route and running each plugin. |
| 3.18.0 | [Route prompts by meaning](/docs/apisix/plugins/ai-proxy-multi/#route-by-semantic-similarity). Rephrase a sample question and check which model handles it. |
| 3.18.0 | [Cache answers to public FAQs](/docs/apisix/plugins/ai-cache/). Ask the same question twice and check for a cache hit. |
| 3.19.0 | [Expose an API as an MCP tool](/docs/apisix/plugins/openapi-to-mcp/#example-usage). Ask an agent to look up a test order. |
| 3.19.0 | [Set GraphQL query costs](/docs/apisix/plugins/graphql-limit-count/#cost-strategies). Compare the quota used to fetch 10 records and 1,000 records. |
| 3.19.0 | [Enable TLS passthrough](/docs/apisix/stream-proxy/#tls-passthrough). Check that each server name routes to the right backend. |

### What to watch in 2027

In December 2026, we merged three changes into the main branch. **None of them shipped in 3.21.0.** Check the [release notes](https://github.com/apache/apisix/releases) for availability before planning a rollout.

The [Coraza WAF plugin](https://github.com/apache/apisix/pull/14288) inspects HTTP requests inside the gateway process. You can review rule matches in monitor mode before deciding whether to block requests. The [redesigned Dashboard](https://github.com/apache/apisix/pull/14318) adds search and filters to resource lists and groups related resources on Service and Consumer detail pages. Teams using OpenID Connect can also follow Hockenba's work on [Redis-backed session revocation](https://github.com/apache/apisix/pull/14242).

## Thank you to everyone who contributed

**efegokdemir is one of the 41 people we'd have missed** if we'd counted only commits to the gateway. For anyone who needed that timeout to work, the Ingress Controller fix was the APISIX change that mattered.

<p align="center">
  <a href="https://static.api7.ai/uploads/2026/12/31/95CwVGS8_2026-annual-report-contributors-en.webp">
    <img src="https://static.api7.ai/uploads/2026/12/31/95CwVGS8_2026-annual-report-contributors-en.webp" alt="The 109 Apache APISIX contributors in 2026, in alphabetical order by GitHub username" width="540" height="732" loading="lazy" decoding="async" />
  </a>
</p>

A commit tells us who made a change. It rarely tells us who first spotted the bug, who figured out how to reproduce it, or who came back after an upgrade to say, "That fixed it."

Thank you for writing code and docs, reviewing pull requests, testing releases, and telling us what happened when you tried them.

New to APISIX? Follow the [getting started guide](/docs/apisix/getting-started/README/) and [create and test your first route](/docs/apisix/getting-started/configure-routes/). If something goes wrong, [open a GitHub issue](https://github.com/apache/apisix/issues) with steps to reproduce it. To compare deployment options with other users, [join the mailing list or Slack](/docs/general/join/).
