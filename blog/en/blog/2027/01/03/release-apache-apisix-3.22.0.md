---
title: "Release Apache APISIX 3.22.0"
authors:
  - name: "Abhishek Choudhary"
    title: "Author"
    url: "https://github.com/shreemaan-abhishek"
    image_url: "https://github.com/shreemaan-abhishek.png"
  - name: "Traky Deng"
    title: "Technical Writer"
    url: "https://github.com/kayx23"
    image_url: "https://github.com/kayx23.png"
keywords:
  - Apache APISIX
  - API Gateway
  - API Management Platform
  - New Release
  - Cloud Native
description: Apache APISIX 3.22.0 is tentatively scheduled for January 3, 2027. It adds Coraza request inspection, shared TLS session tickets and Redis-backed cookie revocation, and changes how gateways verify certificates and handle credentials.
tags: [Community]
---

We are glad to present Apache APISIX 3.22.0. You can now inspect requests with Coraza inside the gateway, resume TLS sessions across nodes and revoke OpenID Connect cookie sessions on logout.

<!--truncate-->

Plan for a restart on every instance that loads Prometheus, including the default installation. Before rolling out the new Runtime, check the certificate names and trust chains of the external services your gateway calls.

## Breaking Changes

Start with the Runtime and metrics checks. The remaining steps depend on the listeners, authentication plugins, traffic policies and integrations you use.

### Install APISIX Runtime 1.5.3

APISIX moves from Runtime 1.4.3 to 1.5.3. Its OpenResty 1.31.9.1 build provides the atomic shared dictionary operation `compare_expire` that the new Prometheus client needs. The NGINX 1.31.11 core includes [security fixes](https://nginx.org/en/security_advisories.html) from 1.31.10 and 1.31.11 for request processing, TLS, HTTP/3 and other modules. Applicability depends on your configuration. [PR #14488](https://github.com/apache/apisix/pull/14488) [PR #14367](https://github.com/apache/apisix/pull/14367)

**Upgrade plan:** Use an image or package with Runtime 1.5.3. For a source installation, install the Runtime separately before running `make deps APISIX_RUNTIME=1.5.3`. Check startup and a metrics scrape on one node before upgrading the rest. Installing Lua dependencies alone leaves the old Runtime in place.

### Restart instances that load Prometheus

`nginx-lua-prometheus-api7` 2.0.1 cannot initialize against the shared dictionary left by 1.1.1 after a reload. APISIX loads the plugin by default even if no Route uses it. Scrapes now include empty leading histogram buckets, which can increase series counts, and sample order can change. [PR #14489](https://github.com/apache/apisix/pull/14489)

**Upgrade plan:** Run `apisix init` with the new version. Use at most 254 finite, strictly increasing boundaries per histogram and set metric `expire` between 0 and 4294967296 seconds inclusive. Changing boundaries resets that histogram. Restart each affected instance or replace its container on upgrade and rollback. A reload cannot migrate the dictionary. Check series counts and parsers after the first scrape.

### Verify HTTPS log destinations

`http-logger` and `loki-logger` now default to `ssl_verify: true`. An untrusted or mismatched certificate stops HTTPS log delivery. [PR #14396](https://github.com/apache/apisix/pull/14396)

**Upgrade plan:** Match each destination hostname to its certificate and add private CAs to `apisix.ssl.ssl_trusted_certificate`. Send a test log to each receiver. Setting `ssl_verify: false` temporarily restores unverified delivery.

### Verify TCP log receivers over TLS

`tcp-logger` and `error-log-logger` now verify TLS peers by default. A name mismatch or untrusted chain prevents delivery. Plain TCP is unaffected. [PR #14258](https://github.com/apache/apisix/pull/14258)

**Upgrade plan:** Trust the issuing CA through `apisix.ssl.ssl_trusted_certificate`. If the destination host differs from the certificate name, set `tls_options` for `tcp-logger` or `tcp.tls_server_name` for `error-log-logger`. Verify receipt of a test message. The temporary opt-outs are `tls_verify: false` and `tcp.tls_verify: false`, respectively.

### Check LDAP server identity

With `use_tls: true`, `ldap-auth` now verifies the certificate by default. A failed check results in 401 even with valid credentials. [PR #14395](https://github.com/apache/apisix/pull/14395)

**Upgrade plan:** Match the host in `ldap_uri` to the certificate, add any private CA to `apisix.ssl.ssl_trusted_certificate` and test a known account. Use `tls_verify: false` only as a temporary fallback.

### Check Wolf certificates and authorization responses

The `wolf-rbac` Consumer setting `ssl_verify` now defaults to `true`. HTTPS verification failures return 500. A 200 response alone no longer grants access. Wolf must also return a JSON object with `ok: true`. [PR #14398](https://github.com/apache/apisix/pull/14398)

**Upgrade plan:** Check the server name and CA trust, then test an allowed and a denied request. Update custom Wolf endpoints to return the required JSON. Setting `ssl_verify: false` on the Consumer disables only certificate verification.

### Verify Eureka registries

APISIX now sends the HTTPS registry hostname as SNI and verifies the certificate by default. Failed verification stops service list refreshes. [PR #14257](https://github.com/apache/apisix/pull/14257)

**Upgrade plan:** Use a hostname covered by the certificate, trust private issuers through `apisix.ssl.ssl_trusted_certificate` and verify that a registry update reaches APISIX. Temporarily setting `discovery.eureka.ssl_verify` to `false` disables verification.

### Match etcd names at startup

With `deployment.etcd.tls.verify` enabled, the initial configuration fetch now checks the server name as workers already do. A mismatch can prevent startup with `certificate host mismatch`. [PR #14405](https://github.com/apache/apisix/pull/14405)

**Upgrade plan:** Check every endpoint against its certificate. When connecting by IP or alias, set `deployment.etcd.tls.sni` to a covered name. Test a cold start against each endpoint. There is no separate startup exemption.

### Migrate native TLS session ticket keys

HTTPS and TLS-terminating Stream listeners now ignore native `ssl_session_ticket_key` directives. Without shared keys they issue no stateless tickets, even when `apisix.ssl.ssl_session_tickets` is enabled, as it is by default. Clients may need a full handshake when switching nodes. TLS passthrough is unaffected. [PR #14290](https://github.com/apache/apisix/pull/14290) [PR #14364](https://github.com/apache/apisix/pull/14364)

**Upgrade plan:** If you rely on cross-node resumption, migrate compatible keys to `ssl-session-ticket` metadata as described below, remove native directives and test resumption on a different node. Set `apisix.ssl.ssl_session_tickets` to `false` to opt a node out of shared keys. This does not restore native key files.

### Allow CAS login state in callbacks

`cas-auth` now binds a callback to the browser that started login. Exact service URL registrations can reject the new `cas_state` parameter, and pending logins must restart. [PR #14445](https://github.com/apache/apisix/pull/14445)

**Upgrade plan:** Allow the parameter on the registered callback path and test a complete login in one browser. If the CAS update must wait, temporarily set `verify_state: false` and restore verification once registration is ready.

### Replace empty credentials

An empty literal `key-auth` key invalidates the entire Consumer or Credential, including other authentication methods on it. Empty resolved keys or signing secrets also fail authentication in `key-auth`, `hmac-auth` and `jwt-auth`. [PR #14320](https://github.com/apache/apisix/pull/14320)

**Upgrade plan:** Inspect stored keys and resolved environment and Secret values. Replace empty values before rollout, update clients and test each method on affected resources. Empty credentials cannot be enabled again.

### Check token encoding and signing keys

`api7-lua-resty-jwt` 0.2.7 requires three nonempty, canonical base64url segments. Tokens using other encodings can fail in `jwt-auth` and `openid-connect`. The latter also refuses empty or PEM/DER key material as an HMAC `client_secret`. [PR #14486](https://github.com/apache/apisix/pull/14486)

**Upgrade plan:** Fix affected issuers, reissue tokens and test each signing method. Use a nonempty symmetric secret for HMAC. There is no legacy decoding switch.

### Update SAML identity providers

`lua-resty-saml` 0.2.8 rejects MD5, RIPEMD-160 and HMAC signatures. Signed POST messages must verify against the configured certificate. Redirect messages with duplicate SAML parameters fail, and failed logout verification returns 400. [PR #14485](https://github.com/apache/apisix/pull/14485)

**Upgrade plan:** Select a supported signature method at the identity provider, install its matching certificate and remove duplicate parameters. Test login and logout with each binding you use. The plugin cannot re-enable the rejected methods.

### Reserve the OpenID Connect refresh dictionary

Enabling `openid-connect` now reserves the `refresh` shared dictionary to coordinate concurrent token refreshes on one instance. A custom dictionary with that name conflicts at startup. A lock timeout or a stale cookie requiring refresh can produce 503. [PR #14242](https://github.com/apache/apisix/pull/14242)

**Upgrade plan:** Rename any `refresh` entry in `custom_lua_shared_dict` and update its callers. Test parallel requests at token expiry and make sure clients use the latest cookie. Disabling Redis revocation does not disable refresh coordination.

### Separate upstream identity headers

APISIX removes client copies of plugin-owned headers even when their names differ in case or use underscores in place of hyphens. This includes Consumer and Credential identity headers. Unrelated underscore headers still pass through. [PR #14330](https://github.com/apache/apisix/pull/14330)

**Upgrade plan:** Check upstream readers of authentication, identity and authorization headers. Give independent client fields distinct names and test both spellings against an echo upstream. There is no option to preserve conflicting copies.

### Check headers after multi-auth succeeds

`multi-auth` clears headers owned by skipped plugins. If `basic-auth` succeeds before `jwe-decrypt`, the default JWE output header can cause the upstream to lose Basic `Authorization`. Successful JWE authentication also clears client-supplied Consumer and Credential identity headers. [PR #14325](https://github.com/apache/apisix/pull/14325)

**Upgrade plan:** If the upstream needs Basic credentials, set a distinct JWE `forward_header`. Test every successful authentication path and use trusted identity data instead of client-supplied identity headers.

### Align absolute request targets and Host

APISIX now returns 400 when an absolute-form request target and `Host` name different hosts. Case, port and trailing-dot differences are accepted. [PR #14324](https://github.com/apache/apisix/pull/14324)

**Upgrade plan:** Check forward proxies and clients that construct absolute URLs. Align both names or send an origin-form target. Test a representative request through each proxy. There is no mismatch override.

### Match mTLS exemptions against the routed path

`skip_mtls_uri_regex` must also match the routing URI. With `normalize_uri_like_servlet` or `delete_uri_tail_slash`, a match that depends on a path parameter or trailing slash can now require a client certificate. [PR #14443](https://github.com/apache/apisix/pull/14443)

**Upgrade plan:** Test exempt and protected paths with and without a certificate. If both `/open` and its descendants should be exempt, use `^/open(/|$)`. Keep narrower rules where the parent requires authentication. Both path checks still apply.

### Authorize both forms of encoded slashes

With `match_uri_encoded_slash` enabled, `authz-casbin` returns 403 if the policy allows only the decoded path or only the path retaining `%2F`. [PR #14327](https://github.com/apache/apisix/pull/14327)

**Upgrade plan:** Add permissions for both representations of intended paths and test allowed and denied requests. Disabling encoded-slash matching also changes routing, so use that option only if decoded routing is appropriate.

### Validate reference-like request values

Strings starting with `$secret://` or `$env://` now undergo normal schema checks in `request-validation`, `ai-rag`, `batch-requests`, `openapi-to-mcp` and the `openid-connect` claim schema. Previously accepted input can fail validation. Configuration references still work. [PR #14326](https://github.com/apache/apisix/pull/14326)

**Upgrade plan:** Replay affected payloads, headers and claims. Correct their values or explicitly permit the intended strings in your schema. There is no prefix exemption for request data.

### Remove control characters from authorization headers

`forward-auth` now returns `status_on_error` if a generated or forwarded authorization request header contains a control character other than tab. This check also applies with `allow_degradation` enabled. [PR #14333](https://github.com/apache/apisix/pull/14333)

**Upgrade plan:** Check forwarded headers and decoded paths used to build headers. Remove invalid characters at the source and test the configured error status. Degradation cannot bypass this check.

### Supply valid concurrency limits

In `limit-conn` rules, once a key resolves, an invalid `conn` or `burst` now returns 500. Previously APISIX skipped the rule. [PR #14439](https://github.com/apache/apisix/pull/14439)

**Upgrade plan:** Require positive integers for `conn` and nonnegative integers for `burst`. Supply defaults such as `"${http_x_limit ?? 5}"` for missing inputs and test malformed values separately. Set `allow_degradation: true` only if skipping the invalid rule is acceptable.

### Plan for a quota reset

`limit-count` includes the rule index in each counter key in `rules` mode. Rules resolving to the same value now have independent windows. Existing counters reset once, and mixed versions use separate counters even with shared Redis. Traffic can temporarily exceed the intended quota. [PR #14332](https://github.com/apache/apisix/pull/14332)

**Upgrade plan:** Coordinate the cutover near a window boundary, minimize mixed-version traffic and test two rules with the same resolved value. There is no old-key compatibility mode.

### Revisit cache purges

`proxy-cache` now uses the original client URI for `$request_uri` in `cache_key`. Different encodings or repeated slashes can create separate entries and require separate purges. Old disk entries can remain usable until expiry. Memory caching also skips 404 responses to `PURGE`. [PR #14454](https://github.com/apache/apisix/pull/14454)

**Upgrade plan:** Test equivalent-looking URLs against the upstream and update purge jobs. Clear long-lived disk entries during rollout. Only if the upstream treats the variants identically, use `["$host", "$uri", "$is_args", "$args"]` to share entries.

### Test structured Anthropic prompts

`ai-prompt-guard` now extracts text from system arrays, tool results, inline documents and search results. This can change allow and deny decisions. With `match_all_conversation_history: false`, a final message without inspectable text no longer causes an earlier message to be checked. [PR #14298](https://github.com/apache/apisix/pull/14298)

**Upgrade plan:** Replay representative conversations against your patterns. Enable `match_all_roles` to inspect tool results and `match_all_conversation_history` if earlier messages matter. Neither setting recreates the previous fallback exactly.

### Update function integrations

`aws-lambda`, `azure-functions` and `openfunction` stop forwarding `Expect` and connection-specific headers such as `Connection`, `TE` and `Upgrade`. APISIX skips interim responses and returns 502 for a 101 response or more than ten interim responses. [PR #14452](https://github.com/apache/apisix/pull/14452)

**Upgrade plan:** Remove dependencies on those headers and test the final function response. Move protocol upgrades to a listener that supports them. Function plugins have no switch to restore the old exchange.

### Check large gRPC transcoding requests

`grpc-transcode` now rejects JSON request bodies above 64 MiB by default with 413, including file-backed bodies. [PR #14251](https://github.com/apache/apisix/pull/14251)

**Upgrade plan:** Measure your largest legitimate payloads. If needed, set `max_req_body_size` to a larger positive byte count within your buffering budget. Test just below and above the limit. There is no unlimited value.

### Size batches by their effective headers and query strings

`batch-requests` now returns 400 before sending any item if the combined size exceeds 64 MiB by default. Shared fields count for each item that inherits them, even though APISIX shares their storage in memory. [PR #14453](https://github.com/apache/apisix/pull/14453)

**Upgrade plan:** Batches that complete under the default NGINX limits stay below the new 64 MiB limit. If you increased `large_client_header_buffers` or `keepalive_requests`, check your largest batches. Count each effective header and query parameter as its name and value lengths plus four bytes. Split oversized batches or set a larger positive `max_request_header_size_total` in plugin metadata. Verify that an over-limit batch sends nothing. Zero cannot disable the limit.

### Migrate AWS Secret references containing colons

An AWS reference can now select a JSON field with `$secret://aws/<id>/<secret-id>:<json-key>`. This avoids guessing where a secret name containing slashes ends. An old reference such as `$secret://aws/1/creds/user:alice` now selects `alice` from `creds/user`, potentially changing the credential. [PR #14425](https://github.com/apache/apisix/pull/14425)

**Upgrade plan:** Audit colons after the resource ID. To read `user:alice` from `creds`, use `$secret://aws/1/creds:user%3Aalice`. Escape literal percent signs in field names as `%25`. Keep ARN separators intact. Test authentication with each rewritten reference. There is no legacy parser switch.

### Adapt Admin API access log parsers

Admin API entries now use a fixed plain-text format without query arguments. Parsers expecting JSON throughout a shared access log can reject these lines. [PR #14262](https://github.com/apache/apisix/pull/14262)

**Upgrade plan:** Route Admin API lines to a plain-text parser and remove dependencies on query arguments. Test ingestion with both admin and gateway requests. The shared JSON format cannot be restored for these entries.

### Update custom plugin metadata access

APISIX keeps request state outside plugin configuration. This stabilizes configuration versions across workers, prevents split `limit-conn` counters and `graphql-proxy-cache` keys, and isolates defaults in empty `apisix.yaml` configurations. Custom plugins reading `conf._meta.parent` can lose their parent reference. [PR #14238](https://github.com/apache/apisix/pull/14238)

**Upgrade plan:** Replace those reads with `conf._meta._parent` and test the plugin across workers with more than one parent resource. The old field has no compatibility alias.

## Features

The new plugins let you inspect HTTP requests before authentication and share TLS session state across a fleet. OpenID Connect also gives operators more control over what happens to a copied cookie after logout.

### Inspect requests with Coraza

`coraza-waf` runs the embedded OWASP Core Rule Set inside each HTTP worker on Linux x86_64 and aarch64 with glibc 2.28 or later. Attach it to a Route or Service to inspect the request line, headers and eligible bodies before authentication. Responses are outside its scope. [PR #14288](https://github.com/apache/apisix/pull/14288) [PR #14484](https://github.com/apache/apisix/pull/14484)

Start in the default `monitor` mode and log `$coraza_waf_body` and `$coraza_waf_error` alongside detections. The default inspection limit is 128 KiB. Oversized JSON, XML and multipart bodies are skipped because they cannot be parsed in part. Compressed bodies are also skipped.

Once you have checked false positives, this Route fragment rejects interrupting matches with 403 by default. It also returns 503 on inspection errors such as a failed rule build. The default `allow_degradation: true` lets requests through on those errors.

```json
{
  "plugins": {
    "coraza-waf": {
      "mode": "block",
      "allow_degradation": false
    }
  }
}
```

### Resume TLS sessions across gateway nodes

The `ssl-session-ticket` system plugin lets a client reconnect through another node behind a load balancer. Publish the complete ordered `keys` array in plugin metadata through the Admin API, or supply it in standalone configuration. Each entry is the Base64 encoding of 80 random bytes. The first key issues tickets and all listed keys can read them. [PR #14290](https://github.com/apache/apisix/pull/14290) [PR #14364](https://github.com/apache/apisix/pull/14364)

APISIX leaves key generation and rotation to the operator. To rotate without immediately invalidating tickets, distribute the new key after the current key, wait for all nodes to receive it, then put it first. Retire the previous key when its tickets no longer need to work. Restrict access to the keys and use the same private encryption keyring across nodes when encrypting fields in etcd.

### Revoke OpenID Connect cookies on logout

With cookie storage, clearing a browser cookie alone cannot invalidate a copy held elsewhere. Set `session.revocation` to `redis` and configure `session.redis` to keep revocation records in Redis while the session stays in the cookie. The worker handling logout applies it immediately. Other workers can accept a cached session for up to `session.revocation_cache_ttl` seconds, five by default. [PR #14242](https://github.com/apache/apisix/pull/14242)

The following `openid-connect` fragment checks Redis on every request. Replace the example secret and connection settings. This reduces the revocation delay at the cost of a Redis lookup per request.

```json
{
  "session": {
    "secret": "replace-with-a-private-session-secret",
    "storage": "cookie",
    "revocation": "redis",
    "revocation_fail_mode": "closed",
    "revocation_cache_ttl": 0,
    "revocation_error_cache_ttl": 0,
    "redis": {
      "host": "127.0.0.1",
      "port": 6379,
      "prefix": "oidc:session"
    }
  }
}
```

If a session cannot be checked, the default `open` mode accepts it and `closed` returns 503. Both modes require a writable store for login and logout. A failed logout clears the browser cookie but returns 503. If a refresh cannot write, `open` keeps the old cookie and `closed` returns 503. Use different cookie names for Routes with different Redis settings.

### Configure listeners and logging

The redesigned APISIX Dashboard supports multiple SNIs and TLS passthrough on Stream Routes. Open the settings dialog to enter the Admin API key when connecting for the first time. [PR #14318](https://github.com/apache/apisix/pull/14318)

You can tune the pending connection queue per HTTP or HTTPS listener with `backlog` in `apisix.node_listen` or `apisix.ssl.listen`. Use `nginx_config.http.access_log_if` to conditionally record HTTP traffic. For example, the following fragment uses an existing NGINX variable named `$loggable`. Define it before using this configuration. [PR #14031](https://github.com/apache/apisix/pull/14031)

```yaml
apisix:
  node_listen:
    - port: 9083
      backlog: 4096
nginx_config:
  http:
    access_log_if: $loggable
```

`skywalking-logger` now establishes TLS for an HTTPS `endpoint_addr` and verifies the collector by default. If the collector previously accepted plain TCP under an HTTPS URL, correct the scheme or enable TLS before rollout. [PR #14260](https://github.com/apache/apisix/pull/14260)

### Control background cache refreshes

Custom code using `core.lrucache` with `refresh_stale` can return `nil, err, true` when an object has been deleted. APISIX drops the entry so the next lookup loads it synchronously. A transient refresh failure keeps the stale value available. Slow refreshes no longer stall other caches, and each cache logs refresh failures at most once per minute. [PR #14390](https://github.com/apache/apisix/pull/14390)

## Bug Fixes

The fixes below are grouped by where you can observe the change, from route selection and authentication through upstream connections and response logging.

### Routing and authentication

Concurrent requests no longer interfere with a route match that yields in `vars` or `filter_func`. With `normalize_uri_like_servlet`, APISIX also keeps upstream URI overrides made through `ngx.var`, including changes that only remove the query string. [PR #14378](https://github.com/apache/apisix/pull/14378) [PR #14436](https://github.com/apache/apisix/pull/14436)

- Resumed TLS sessions undergo client certificate checks on protected paths. [PR #14331](https://github.com/apache/apisix/pull/14331)
- A Consumer plugin overriding its Consumer Group counterpart runs its `rewrite` handler. `consumer-restriction` matches integer `group_id` values in allow, deny and method rules. [PR #14240](https://github.com/apache/apisix/pull/14240) [PR #14322](https://github.com/apache/apisix/pull/14322)
- `jwt-auth` accepts a token at the exact `nbf` boundary. Failed RS256 verification no longer leaves a stale OpenSSL error in the log. [PR #14274](https://github.com/apache/apisix/pull/14274) [PR #14486](https://github.com/apache/apisix/pull/14486)
- Header changes invalidate every spelling cached in `ctx.var.http_*`. In `forward-auth`, `extra_headers` overrides generated headers regardless of case. [PR #14209](https://github.com/apache/apisix/pull/14209) [PR #14256](https://github.com/apache/apisix/pull/14256)
- `openapi-to-mcp` uses a strong random source for SSE session IDs. [PR #14323](https://github.com/apache/apisix/pull/14323)

### Configuration and Secret rotation

Control API reloads retain the synchronized `/plugins` list and apply each successful reload once. A respawned Stream worker can serve traffic even if its initial configuration is stale. The etcd client retains a watch event followed by a progress notification in the same read. [PR #14402](https://github.com/apache/apisix/pull/14402) [PR #14186](https://github.com/apache/apisix/pull/14186) [PR #14182](https://github.com/apache/apisix/pull/14182)

- APISIX fetches and refreshes an SSL resource's certificates and keys together. Store each pair in the same secret so both come from one read. A failed background refresh keeps the cached pair. If a handshake must fetch the pair and cannot, the handshake fails. Failure to fetch an upstream client certificate returns 502. [PR #14047](https://github.com/apache/apisix/pull/14047)
- In etcd deployments, changing a Secret resource invalidates only references to it. Standalone deployments still refresh all references on configuration reload. [PR #14388](https://github.com/apache/apisix/pull/14388)
- Concurrent reads of the same Vault, AWS or GCP secret can share a provider request. APISIX retries unresolved Consumer references without requiring a configuration edit. [PR #14425](https://github.com/apache/apisix/pull/14425)

### Health checks and Redis connections

The health checker updates nodes and `checks` in place. Targets that remain in the list keep their health and counters. Membership changes invalidate cached decisions, and a removed target can start fresh when added again. APISIX retries failed updates and logs cleanup failures. [PR #14261](https://github.com/apache/apisix/pull/14261) [PR #14245](https://github.com/apache/apisix/pull/14245) [PR #14218](https://github.com/apache/apisix/pull/14218) [PR #14410](https://github.com/apache/apisix/pull/14410)

Redis Cluster connections now use `redis_timeout` for initial attempts and retries, including TLS handshakes. Check your latency budget if the configured timeout exceeds the former 100 ms initial and 800 ms retry limits. [PR #14191](https://github.com/apache/apisix/pull/14191)

### AI Gateway

Passthrough requests preserve encoded path delimiters. The AI proxy also strips `Transfer-Encoding`, `Expect` and connection-specific headers before sending buffered requests to providers. [PR #14440](https://github.com/apache/apisix/pull/14440) [PR #14172](https://github.com/apache/apisix/pull/14172)

- `ai-rate-limiting` counts reported usage when Responses API streams end with `response.incomplete` or `response.failed`. [PR #14328](https://github.com/apache/apisix/pull/14328)
- Vertex AI uses `aiplatform.googleapis.com` for the `global` region. Embedding options reach the `:predict` parameters, and provider errors reach the client. [PR #14336](https://github.com/apache/apisix/pull/14336) [PR #14337](https://github.com/apache/apisix/pull/14337)

### Request forwarding and logging

APISIX percent-encodes paths for mirrored and WebSocket requests and path extensions appended to serverless function URLs. Each batch item now derives its framing from its own body and ignores supplied `Content-Length`, `Transfer-Encoding` and `Expect` headers. [PR #14334](https://github.com/apache/apisix/pull/14334) [PR #14329](https://github.com/apache/apisix/pull/14329) [PR #14249](https://github.com/apache/apisix/pull/14249) [PR #14317](https://github.com/apache/apisix/pull/14317)

- Brotli compression flushes each response chunk. Loggers can decode empty or truncated compressed responses and apply `max_resp_body_bytes` to the decoded output too. [PR #14252](https://github.com/apache/apisix/pull/14252) [PR #14232](https://github.com/apache/apisix/pull/14232)
- Nacos discovery logs omit credentials and access tokens. Warnings from `basic-auth` and `ldap-auth` omit malformed `Authorization` values. [PR #14371](https://github.com/apache/apisix/pull/14371) [PR #14438](https://github.com/apache/apisix/pull/14438)

## Other Changes

- APISIX incrementally updates the literal key index for `key-auth`, `basic-auth`, `hmac-auth` and `jwt-auth`. `apisix.lru.consumer.count` defaults to 4096 per worker. Keep lookup keys unique across Consumers and Credentials. The literal index tries the highest `modifiedIndex` first. If any lookup key for a plugin is a Secret reference, its full lookup map uses load order. [PR #14407](https://github.com/apache/apisix/pull/14407)
- Anthropic Messages conversion now joins assistant text blocks in linear time and summarizes repeated warnings per conversion, reducing allocations and log volume for long messages. [PR #14450](https://github.com/apache/apisix/pull/14450)

## Changelog

For the complete list of changes, see the [3.22.0 changelog](https://github.com/apache/apisix/blob/3.22.0/CHANGELOG.md#3220).
