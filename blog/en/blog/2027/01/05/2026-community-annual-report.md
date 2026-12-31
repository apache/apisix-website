---
title: "Apache APISIX 2026 Year in Review"
keywords: ["Apache APISIX", "Community", "Year in Review", "API Gateway", "AI Gateway", "MCP", "Open Source"]
description: "In 2026, 109 people contributed across six Apache APISIX repositories. Explore seven gateway releases, from MCP tools to GraphQL quotas and plugin tracing, and six things to test before upgrading to 3.21.0."
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/31/b8MA9Wkf_2026-annual-report-cover-en.webp
imageAlt: "Apache APISIX 2026 Year in Review, with 109 contributors and 1,182 commits across six repositories"
---

> The Apache APISIX community shipped seven stable gateway releases in 2026. Early in the year, we added support for more AI models. By September, AI agents could use APISIX to call existing business APIs. Teams running APISIX could also set quotas based on the cost of each GraphQL query and see how much time each plugin spent processing a request.

<!--truncate-->

When we put together the 2026 contributor list, we looked at the commit history of six repositories. **Of the 109 people who contributed, 41 made all their commits outside the core gateway repository.**

You may have used their work the last time you deployed APISIX with Helm, edited a route in the Dashboard, or synced configuration through the Ingress Controller.

## The year in numbers

We counted **1,182 commits** on the default branches of six repositories. The core gateway accounted for 776. The other 406 came from the website, Ingress Controller, Dashboard, Helm chart, and Docker repositories. Of the 109 contributors, **85** made their first recorded commit to one of these repositories in 2026, and **19** contributed to more than one.

We merged **815 pull requests** across all branches of [apache/apisix](https://github.com/apache/apisix), up 176.3% from 295 in 2025. From [3.15.0](/blog/2026/02/05/release-apache-apisix-3.15.0/) in February to [3.21.0](/blog/2026/11/20/release-apache-apisix-3.21.0/) in November, stable releases came about 48 days apart on average.

<p align="center">
  <a href="https://static.api7.ai/uploads/2026/12/31/AoZH4LqG_2026-annual-report-data-en.webp">
    <img src="https://static.api7.ai/uploads/2026/12/31/AoZH4LqG_2026-annual-report-data-en.webp" alt="Monthly commits across six APISIX repositories, commits by repository, and the seven gateway releases in 2026" width="540" height="1021" loading="lazy" decoding="async" />
  </a>
</p>

*Dates in the chart come from [GitHub Releases](https://github.com/apache/apisix/releases) in UTC and may differ by a day from the release announcements.*

> Our snapshot runs through 03:43 UTC on December 31, 2026. Individuals authored 1,149 commits and Dependabot authored 33. We counted each GitHub account ID once across the six repositories, excluded bots from the contributor totals, and used the earliest commit we could attribute to each account to identify first-time contributors. Monthly and quarterly totals use UTC.

## One gateway for model calls and API requests

If your team already runs APISIX in front of its APIs, do you need to operate a second gateway to add AI to your application?

Consider a shopper asking a support assistant, "How long do I have to return something?" The store's return policy has the answer. Then the shopper asks, "Can I still return the jacket I bought last week?"

Now the assistant needs to check the order and find out when the jacket arrived. The same APISIX gateway can handle both calls, one from the application to a model and the other from the agent to the store's order API.

**Calling a model.** APISIX 3.15.0 added support for Google Cloud Vertex AI and OpenRouter. In June, [3.17.0](/blog/2026/06/15/release-apache-apisix-3.17.0/) added Amazon Bedrock, the OpenAI Responses API, and the Anthropic Messages API.

**Choosing a model.** With semantic routing in [3.18.0](/blog/2026/08/20/release-apache-apisix-3.18.0/), you can give APISIX a few example prompts for each model. The gateway uses those examples to match incoming questions to a model. For common questions about the store's published return policy, `ai-cache` can reuse a previous answer and save a model call.

**Looking up the order.** A shared answer won't tell the shopper whether they can return that particular jacket. If the order API already has an OpenAPI description, AlinsRan's [`openapi-to-mcp` plugin](https://github.com/apache/apisix/pull/13942), released in [3.19.0](/blog/2026/09/28/release-apache-apisix-3.19.0/), can turn the lookup operation into a Model Context Protocol (MCP) tool. APISIX validates the arguments and calls the API. The team can offer the tool to the agent without running a separate MCP server.

## Four changes for teams running APISIX in production

### Rate limits that reflect the work behind a request

Fetching a customer's name counts as one GraphQL request. So does fetching their entire order history. Should both use the same amount of quota?

[3.16.0](/blog/2026/04/07/release-apache-apisix-3.16.0/) let operators combine limits on a single route, such as a per-second burst limit for the route and a per-minute allowance for each user. For GraphQL, 3.17.0 added limits based on query depth. In 3.19.0, teams could assign weights to fields and account for page size. Fetching 1,000 records could now cost more than fetching 10, even when the queries had the same depth.

### Finding services across clusters and bringing servers back online

With [3.20.0](/blog/2026/11/11/release-apache-apisix-3.20.0/), a single upstream can draw its endpoints from multiple Kubernetes clusters. When a server rejoins that pool, its caches may still be cold. In 3.21.0, a round-robin upstream with slow start enabled gradually restores the server's share of traffic, even after a brief outage.

Teams deploying APISIX on Kubernetes also gained a new option in December. NiuBlibing [updated the Helm chart](https://github.com/apache/apisix-helm-chart/pull/1039) so a single Helm release can deploy the control plane and data plane separately.

### Tracing slow requests and catching configuration errors

When a chat request slows down, how much time went into DNS resolution, route matching, or a particular plugin? In 3.16.0, nic-6443's [OpenTelemetry changes](https://github.com/apache/apisix/pull/12686) made those timings visible as individual spans. The community later published a [guide to tracing a chat request](/blog/2026/12/13/ai-gateway-opentelemetry-tracing/).

Some problems are easier to catch before the first request arrives. The same release included shreemaan-abhishek's [check for unknown plugins](https://github.com/apache/apisix/pull/13046). A typo in a plugin name now produces an error when APISIX loads a standalone configuration.

### Seeing what happens after the handshake

New [stream metrics](https://github.com/apache/apisix/pull/13796) show operators how many connections are open, how much bandwidth they use in each direction, and whether they close normally, time out, or get reset.

For WebSocket connections, 3.19.0 also introduced a proxy mode that lets plugins inspect or rewrite individual frames in either direction after the handshake.

## Three stories behind the numbers

### One TLS setting, three repositories

Some teams want to keep their TLS certificates on the backend. How can the gateway choose a destination while leaving the encrypted traffic intact?

In September, AlinsRan [added TLS passthrough](https://github.com/apache/apisix/pull/13912) to the stream proxy. APISIX reads the server name (SNI) from the client's TLS ClientHello and forwards the encrypted connection to the right backend. In October, the [Ingress Controller](https://github.com/apache/apisix-ingress-controller/pull/2882) added support for configuring passthrough with the Kubernetes Gateway API's `TLSRoute`.

What if you then opened the Dashboard, edited only the route description, and clicked Save?

At the time, the Dashboard dropped the list of server names and the passthrough setting when it saved the route. On a listener configured for both TLS termination and passthrough, that simple edit could move the TLS handshake from the backend to the gateway.

In December, bzp2010 [updated the Dashboard](https://github.com/apache/apisix-dashboard/pull/3519) to let operators edit both settings and preserve them when saving other changes.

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

The entire fix was in the Ingress Controller repository. If we'd counted only commits to the gateway, we'd have missed efegokdemir and 40 other contributors.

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

## What to watch in 2027

In December 2026, we merged three changes into the main branch. **None of them shipped in 3.21.0.** Check the [release notes](https://github.com/apache/apisix/releases) for availability before planning a rollout.

- The [Coraza WAF plugin](https://github.com/apache/apisix/pull/14288) inspects HTTP requests inside the gateway process. Teams can review rule matches in monitor mode before deciding whether to block requests.
- The [redesigned Dashboard](https://github.com/apache/apisix/pull/14318) adds search and filters to resource lists and groups related resources on Service and Consumer detail pages.
- Teams using OpenID Connect can opt into [Redis-backed session revocation](https://github.com/apache/apisix/pull/14242) so the gateway can recognize a copy of a session cookie after logout.

## Thank you to everyone who contributed

The next time you type `500ms` into a Kubernetes manifest, you might think of efegokdemir. Along with bzp2010 and Hockenba, efegokdemir is one of 109 people who contributed across six APISIX repositories in 2026.

<p align="center">
  <a href="https://static.api7.ai/uploads/2026/12/31/95CwVGS8_2026-annual-report-contributors-en.webp">
    <img src="https://static.api7.ai/uploads/2026/12/31/95CwVGS8_2026-annual-report-contributors-en.webp" alt="The 109 Apache APISIX contributors in 2026, in alphabetical order by GitHub username" width="540" height="732" loading="lazy" decoding="async" />
  </a>
</p>

A commit tells us who made a change. It rarely tells us who first spotted the bug, who figured out how to reproduce it, or who came back after an upgrade to say, "That fixed it."

Thank you for writing code and docs, reviewing pull requests, testing releases, and telling us what happened when you tried them.

New to APISIX? Follow the [getting started guide](/docs/apisix/getting-started/README/) and [create and test your first route](/docs/apisix/getting-started/configure-routes/). To try a model call through the same gateway, follow the [`ai-proxy` examples](/docs/apisix/plugins/ai-proxy/).

If something goes wrong, [open a GitHub issue](https://github.com/apache/apisix/issues) with steps to reproduce it. To compare deployment options with other users, [join the mailing list or Slack](/docs/general/join/).
