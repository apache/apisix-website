---
id: security
title: Report a security vulnerability
keywords:
- API gateway
- APISIX
- Apache APISIX
- security
- CVE
description: Report security vulnerabilities in Apache APISIX, review the project threat model and published CVE advisories, and verify official source releases.
---

Apache APISIX follows the [Apache Software Foundation vulnerability handling process](https://www.apache.org/security/) for coordinated security disclosure.

## Report a Vulnerability

If you discover a potential security vulnerability in an Apache APISIX project (such as Apache APISIX or Apache APISIX Ingress Controller), report it privately to the Apache Security Team at [security@apache.org](mailto:security@apache.org).

:::important

Do not disclose potential security vulnerabilities in public GitHub issues, pull requests, mailing lists, or chat channels before reporting them to `security@apache.org` and completing coordinated triage.

:::

Send one plain-text, unencrypted email per vulnerability and include:

- The project and component name (such as `Apache APISIX` or `Apache APISIX Ingress Controller`) and affected version
- Deployment mode and any required route, plugin, or `config.yaml` settings
- A clear description of the security impact and steps or proof-of-concept to reproduce the issue

## Scope and Threat Model

Before submitting a report, review the [Apache APISIX Threat Model](https://apisix.apache.org/docs/apisix/security-threat-model/). It defines trusted caller roles (such as Admin API operators and operator-supplied Lua code), in-scope security properties, out-of-scope behaviors, and triage dispositions. Current active scan and triage scope covers `apache/apisix` and `apache/apisix-ingress-controller` (`apache/apisix-dashboard` is outside current scan scope per PMC decision).

## Published Security Advisories and Fixes

Official CVE advisories for Apache APISIX are published on the [Apache APISIX Security Advisories page](https://security.apache.org/projects/apisix/), which provides affected version ranges, fixed versions, machine-readable CVE and OSV JSON records, and links to announcement threads on `lists.apache.org`.

Apache APISIX does not currently designate an active long-term support (LTS) release line. Security fixes are delivered in new releases on the latest release series.

## Verify Official Releases

Every official Apache APISIX source archive is published with an OpenPGP detached signature (`.asc`) and a SHA-512 checksum (`.sha512`). Obtain the project [`KEYS`](https://downloads.apache.org/apisix/KEYS) file from the main Apache distribution directory and follow the verification instructions on the [Downloads page](https://apisix.apache.org/downloads/) before building or installing from source.
