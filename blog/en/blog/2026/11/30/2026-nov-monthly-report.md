---
title: "2026 Monthly Report (November 01 - November 30)"
keywords: ["Apache APISIX", "API Gateway", "Monthly Report", "Contributor"]
description: "Apache APISIX adds configurable request-header reading, self-describing encrypted plugin values, and certificate verification for Eureka and logging integrations."
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/01/cbVHDtsb_2026-nov-monthly-report-cover-en.webp
---

> Recently, we introduced and updated features for request-header handling, encrypted plugin values, and TLS verification in service discovery and log delivery. For more details, please read this month's newsletter.

<!--truncate-->

## Introduction

In November, the Apache APISIX community made progress in request handling, sensitive configuration encryption, and TLS verification for external services. This report covers configurable request-header reading, self-describing encryption markers, and stronger certificate verification for Eureka discovery and log delivery.

From November 1 to November 30, 20 contributors made 121 commits, and 10 of them contributed for the first time. Thank you to everyone who took part. We welcome anyone who wants to help improve Apache APISIX.

## Contributor Statistics

![Apache APISIX Contributors List](https://static.api7.ai/uploads/2026/12/01/OSIVCjwv_2026-nov-contributor-list.webp)

![New Contributors List](https://static.api7.ai/uploads/2026/12/01/j8lSGhCD_2026-nov-new-contributors.webp)

## Feature Highlights

### 1. Configure the Number of Readable Request Headers

PR: https://github.com/apache/apisix/pull/14136

Contributor: [shreemaan-abhishek](https://github.com/shreemaan-abhishek)

The new `apisix.max_request_headers_readable` setting controls how many request headers `core.request.headers()` returns, allowing plugins such as `request-validation`, `opa`, and `forward-auth` to read beyond the previous limit of 100. The default remains `100` for backward compatibility, and `0` reads all headers. Each worker caches the value after the first successful configuration lookup.

### 2. Add Self-Describing Markers to Encrypted Plugin Values

PR: https://github.com/apache/apisix/pull/14162

Contributor: [AlinsRan](https://github.com/AlinsRan)

Admin API-encrypted plugin configuration and metadata values now carry a `$ENC$v1$` marker, so decryption no longer depends only on the current release's `encrypt_fields` declarations. When encryption is enabled, APISIX recursively decrypts marked strings, logs failures while preserving the stored value, and leaves marked fields outside the current schema’s `encrypt_fields` unchanged during PATCH unless they are explicitly replaced or removed. The encrypted-field scope and keyring are unchanged, but older releases cannot decrypt the marked format, so avoid Admin API writes during rolling upgrades and keep a pre-upgrade backup for rollback after resources are re-saved.

### 3. Verify Certificates for HTTPS Eureka Registries

PR: https://github.com/apache/apisix/pull/14257

Contributor: [AlinsRan](https://github.com/AlinsRan)

Eureka discovery now provides `discovery.eureka.ssl_verify`, which defaults to `true` and validates HTTPS registry certificates against `apisix.ssl.ssl_trusted_certificate` while sending the registry hostname as SNI. A failed handshake follows the existing fetch-error path and retains the last service list; setting the option to `false` restores the previous unverified behavior, while HTTP registries are unaffected. Before upgrading, operators using private or mismatched certificates should add the correct CA and hostname configuration or explicitly disable verification.

### 4. Verify Certificates for TCP Log Receivers

PR: https://github.com/apache/apisix/pull/14258

Contributor: [AlinsRan](https://github.com/AlinsRan)

The `tcp-logger` plugin and the TCP output of `error-log-logger` now expose `tls_verify`, enabled by default, to validate the receiver's certificate chain and expected name against APISIX's trusted certificates. TLS connection pools now include the host, port, server name, and verification policy in their keys, preventing a connection opened without verification from being reused by a verifying logger; the option has no effect when TLS is disabled. Receivers with an untrusted or mismatched certificate stop receiving logs until the CA or expected name is corrected, or verification is explicitly disabled.

### 5. Support Verified HTTPS for SkyWalking Log Collectors

PR: https://github.com/apache/apisix/pull/14260

Contributor: [AlinsRan](https://github.com/AlinsRan)

`skywalking-logger` now connects using the scheme, host, and port from `endpoint_addr`, allowing HTTPS collectors to receive TLS connections with the collector hostname sent as SNI. The new `ssl_verify` option defaults to `true` and checks certificates against `apisix.ssl.ssl_trusted_certificate`; disabling it logs the usual security warning, while HTTP endpoints and the `/v3/logs` path remain unchanged. HTTPS endpoints must therefore present a trusted certificate for their configured hostname, although real TLS collectors could not work through this plugin before the change.

## Conclusion

The [official website](https://apisix.apache.org/) and [GitHub Issues](https://github.com/apache/apisix/issues) of Apache APISIX provide a wealth of documentation, tutorials, and real-world use cases. If you encounter any issues, you can refer to the documentation, search for keywords in Issues, or participate in discussions on Issues to share your ideas and practical experiences.
