---
title: "社区月报 (06.01 - 06.30)"
keywords: ["Apache APISIX", "API 网关", "社区月报", "贡献者"]
description: APISIX 支持通过密钥管理服务保存 SSL 证书和私钥。网关读取 YAML 配置的方式也有变化，解析器从 tinyyaml 换成了 lyaml。
tags: [Community]
image: https://static.apiseven.com/uploads/2024/06/28/4EByOVsn_june-monthly-report-cn.png
---
> 最近，我们新增并改进了 Apache APISIX 的部分功能，包含用 lyaml 替换 YAML 解析器 tinyyaml 和支持通过 Secret Manager 在 SSL 上存储证书和私钥。有关更多功能新亮点，请阅读本期月报。
<!--truncate-->

## 导语

Apache APISIX 项目始终秉承着开源社区协作的精神，自问世起便崭露头角，如今已经成为全球最活跃的开源 API 网关项目之一。正如谚语所言，“众人拾柴火焰高”，这一辉煌成就，得益于整个社区伙伴的协同努力。

从 2024.06.01 至 2024.06.30，有 13 名开发者提交了 22 个 commit，为 Apache APISIX 做出了重要贡献。感谢这些伙伴们对 Apache APISIX 的无私支持！正是因为你们的付出，才能让 Apache APISIX 项目不断改进、提升和壮大。

## 贡献者统计

![贡献者名单](https://static.apiseven.com/uploads/2024/07/01/qMf8xVMY_june-contributors.png)

![新晋贡献者](https://static.apiseven.com/uploads/2024/06/28/8fZIturi_new-contributors-june.png)

## 近期亮点功能

- [用 lyaml 替换 YAML 解析器 tinyyaml](https://github.com/apache/apisix/pull/11312)（贡献者：[bzp2010](https://github.com/bzp2010))

- [支持通过 Secret Manager 在 SSL 上存储证书和私钥](https://github.com/apache/apisix/pull/11339)（贡献者：[AlinsRan](https://github.com/AlinsRan))

Apache APISIX 的项目官网和 Github 上的 Issue 上已经积累了比较丰富的文档教程和使用经验，如果您遇到问题可以翻阅文档，用关键词在 Issue 中搜索，也可以参与 Issue 上的讨论，提出自己的想法和实践经验。
