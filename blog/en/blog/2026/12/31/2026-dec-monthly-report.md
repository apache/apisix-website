---
title: "2026 Monthly Report (December 01 - December 31)"
keywords: ["Apache APISIX", "API Gateway", "Monthly Report", "Contributor"]
description: "Apache APISIX adds Coraza WAF to block attacks at the gateway, Redis-backed cookie revocation at logout, and TLS session resumption across nodes."
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/31/dteAH7m6_2026-12-monthly-report-cover-en.webp
---

> Apache APISIX adds Coraza WAF to block attacks at the gateway, Redis-backed cookie revocation at logout, and TLS session resumption across nodes.

<!--truncate-->

## Introduction

In December, the Apache APISIX community improved request security, session management, and gateway operations. This report covers Coraza WAF inspection, Redis-backed session revocation, and the redesigned Dashboard.

From December 1 to 31, 22 contributors made 125 commits. Twelve of them contributed for the first time. Thank you to everyone who participated. We welcome more contributors to help improve Apache APISIX.

## Contributor Statistics

<p align="center"><a href="https://static.api7.ai/uploads/2026/12/31/H4ZxJh8s_2026-dec-contributor-list-new.webp"><img src="https://static.api7.ai/uploads/2026/12/31/H4ZxJh8s_2026-dec-contributor-list-new.webp" alt="Apache APISIX Contributors List" width="420" height="724" loading="lazy" /></a></p>

<p align="center"><a href="https://static.api7.ai/uploads/2026/12/31/UGAw0idY_2026-12-new-contributors.webp"><img src="https://static.api7.ai/uploads/2026/12/31/UGAw0idY_2026-12-new-contributors.webp" alt="New Contributors List" width="360" height="640" loading="lazy" /></a></p>

## Feature Highlights

### 1. Share TLS Session Ticket Keys Across Nodes

PR: https://github.com/apache/apisix/pull/14290

Contributor: [AlinsRan](https://github.com/AlinsRan)

With APISIX Runtime 1.5.1 or later, the `ssl-session-ticket` system plugin lets clients resume TLS sessions across nodes that share ticket keys for business HTTPS and TLS-terminating Stream listeners. Operators supply and rotate the ordered key set through plugin metadata in the Admin API or through standalone configuration. The first key encrypts new tickets, while all keys in the set can decrypt existing tickets.

After upgrading, business listeners that previously used native NGINX session tickets need shared keys to keep issuing stateless tickets.

### 2. Manage Resources in the Redesigned Dashboard

PR: https://github.com/apache/apisix/pull/14318

Contributor: [bzp2010](https://github.com/bzp2010)

The bundled APISIX Dashboard now supports search, filtering, and bulk deletion in resource lists. Service and Consumer detail pages bring related resources together, and the Stream Route editor preserves both the SNI list and TLS passthrough settings when saving a route.

### 3. Inspect Requests with Coraza WAF

PR: https://github.com/apache/apisix/pull/14288

Contributor: [AlinsRan](https://github.com/AlinsRan)

The `coraza-waf` plugin runs Coraza and the bundled OWASP Core Rule Set inside APISIX HTTP workers, with prebuilt libraries for Linux x86_64 and aarch64 on glibc 2.28 or later. The default `monitor` mode lets requests through and exposes detection results for access logs, while `block` mode rejects requests when a rule triggers an interruption. On inspection errors such as a timeout, the plugin allows the request by default or returns HTTP 503 when `allow_degradation` is disabled.

### 4. Tune Connection Queues and Filter Access Logs

PR: https://github.com/apache/apisix/pull/14031

Contributor: [Ethan-Zhang-ZH](https://github.com/Ethan-Zhang-ZH)

Operators can set `backlog` on a listener to size its pending connection queue for traffic spikes, subject to operating system limits. The optional `nginx_config.http.access_log_if` setting adds a condition to the NGINX access log, so operators can sample requests or skip logging selected status codes or paths.

### 5. Remove Deleted Objects During Cache Refresh

PR: https://github.com/apache/apisix/pull/14390

Contributor: [nic-6443](https://github.com/nic-6443)

With `core.lrucache` and `refresh_stale` enabled, a background refresh can now return `nil, err, true` to evict an object deleted at the source. Ordinary failures keep the stale entry and trigger retries, with warnings aggregated at most once per minute per cache. Each cache refreshes independently, so a slow refresh no longer delays other caches on the same worker.

### 6. Share Concurrent Secret Reads and Select AWS JSON Fields

PR: https://github.com/apache/apisix/pull/14425

Contributor: [nic-6443](https://github.com/nic-6443)

Within a worker, concurrent reads of the same secret container under the same Vault, AWS, or GCP configuration can share one in-flight request in phases that allow yielding. APISIX shares the result or error with waiting callers and discards the shared result when the read finishes. AWS Secrets Manager references now support `$secret://aws/<id>/<secret-id>:<json-key>` to select a JSON field directly.

### 7. Revoke OpenID Connect Cookie Sessions with Redis

PR: https://github.com/apache/apisix/pull/14242

Contributor: [Hockenba](https://github.com/Hockenba)

The `openid-connect` plugin supports `session.revocation: redis` for cookie sessions with a configured Redis connection. A successful logout revokes the submitted cookie immediately on the handling worker, while other workers may accept copies until their cached checks expire (five seconds by default). If Redis is unreachable, unchecked sessions are accepted by default or rejected with HTTP 503 when `session.revocation_fail_mode` is `closed`, and login and logout require Redis in both modes.

Before upgrading, rename any custom shared dictionary named `refresh` in `custom_lua_shared_dict` to prevent an NGINX startup failure when `openid-connect` is enabled.

### 8. Update the Prometheus Metrics Client

PR: https://github.com/apache/apisix/pull/14489

Contributor: [moonming](https://github.com/moonming)

The `prometheus` plugin upgrades to `nginx-lua-prometheus-api7` 2.0.1, which updates one histogram bucket per observation and waits longer for the index lock during startup. APISIX now validates all five configurable histogram bucket lists when it reads the configuration and reports the invalid field. Upgrades and rollbacks require a full restart or container replacement because the shared dictionary format changed, and the client requires OpenResty 1.31.9.1 or an equivalent runtime with atomic `ngx.shared.DICT:compare_expire` support.

## Conclusion

For documentation and tutorials, visit the [Apache APISIX website](https://apisix.apache.org/). You can also search [GitHub Issues](https://github.com/apache/apisix/issues) for similar problems and share your experience with the community.
