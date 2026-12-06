---
id: security
title: 报告安全漏洞
keywords:
- API 网关
- APISIX
- Apache APISIX
- 安全
- CVE
description: 了解如何向 Apache 安全团队私密报告 Apache APISIX 安全漏洞、查阅项目威胁模型与官方已披露 CVE 公告，以及验证官方发行包签名。
---

Apache APISIX 遵循 [Apache 软件基金会漏洞处理流程](https://www.apache.org/security/)开展协调式安全披露。

## 报告安全漏洞

如果你在 Apache APISIX 相关项目（如 Apache APISIX 或 Apache APISIX Ingress Controller）中发现了潜在安全漏洞，请先发送私密邮件至 Apache 安全团队：[security@apache.org](mailto:security@apache.org)。

:::important

在通过 `security@apache.org` 完成私密报告与评估之前，请勿在公开的 GitHub Issue、Pull Request、邮件列表或即时通讯频道中披露漏洞细节。

:::

请为每个漏洞单独发送一封未加密的纯文本邮件，并包含以下信息：

- 受影响的项目与组件名称（如 `Apache APISIX` 或 `Apache APISIX Ingress Controller`）及版本号
- 部署模式以及触发问题所需的路由、插件或 `config.yaml` 配置前提
- 安全影响说明与可复现的步骤或概念验证（PoC）

## 评估范围与威胁模型

提交报告前，请先查阅 [Apache APISIX 威胁模型](https://apisix.apache.org/docs/apisix/security-threat-model/)。该文档明确界定了受信任的调用方角色（如 Admin API 运维人员及运维人员编写的自定义 Lua 代码）、范围内的安全属性、范围外的设计行为以及分诊处理口径。当前安全扫描与分诊范围覆盖 `apache/apisix` 与 `apache/apisix-ingress-controller`（根据 PMC 决议，`apache/apisix-dashboard` 不在当前扫描范围内）。

## 已披露安全公告与修复策略

Apache APISIX 的官方 CVE 安全公告汇总发布在 [Apache APISIX 安全公告页](https://security.apache.org/projects/apisix/)，包含受影响版本范围、修复版本、机器可读的 CVE 与 OSV JSON 记录，以及 `lists.apache.org` 公告邮件链接。

Apache APISIX 目前未指定活跃的长期支持（LTS）分支，安全修复均通过最新主线发布序列的新版本交付。

## 验证官方发行包

每个官方 Apache APISIX 源码发行包均附带 OpenPGP 独立签名（`.asc`）和 SHA-512 校验和（`.sha512`）。在编译或安装源码包前，请从 Apache 主分发目录获取 [`KEYS`](https://downloads.apache.org/apisix/KEYS) 公钥文件，并按照[下载页面](https://apisix.apache.org/zh/downloads/)的说明校验签名与完整性。
