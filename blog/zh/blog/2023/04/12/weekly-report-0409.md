---
title: "社区双周报 (3.27 - 4.9)"
translationKey: biweekly-report-2023-04-09
keywords: 
- Apache APISIX
- API 网关
- 社区周报
- 贡献者
description: 查看上游状态、在故障注入时添加响应头，是本期 APISIX 的两项更新。Ingress 控制器还支持通过准入 Webhook 校验插件配置。
tags: [Community]
image: https://static.apiseven.com/uploads/2023/03/28/wszDNXP4_%E7%A4%BE%E5%8C%BA%E5%8F%8C%E5%91%A8%E6%8A%A5-%E5%A4%B4%E5%9B%BE-06%E6%9C%9F.png
---

> 从 2023.3.27 - 2023.4.9，有 24 位开发者为 Apache APISIX 提交了 44 个 commit。感谢这些小伙伴为 Apache APISIX 添砖加瓦，是你们的无私付出，让 Apache APISIX 项目变得更好！

<!--truncate-->

## 导语

Apache APISIX 从开源第一天就以社区方式成长，迅速成为全世界最活跃的开源 API 网关项目。这些成就，离不开社区小伙伴们的共同奋斗。

“独行者速，众行者远”。Apache APISIX 社区周报希望可以帮助社区小伙伴们更好地掌握 Apache APISIX 社区的进展，方便大家参与到 Apache APISIX 社区中来。

我们还整理了一些适合新来社区的小伙伴们参加的 Issue！感兴趣的同学们，走过路过不要错过！

## 贡献者统计

![贡献者名单](https://static.apiseven.com/uploads/2023/04/10/DIDm2aDQ_%E7%A4%BE%E5%8C%BA%E5%8F%8C%E5%91%A8%E6%8A%A5-%E8%B4%A1%E7%8C%AE%E8%80%85%E6%B5%B7%E6%8A%A5-07%E6%9C%9F.png)

![新晋贡献者](https://static.apiseven.com/uploads/2023/04/10/ysgQ4kpJ_%E7%A4%BE%E5%8C%BA%E5%8F%8C%E5%91%A8%E6%8A%A5-%E6%96%B0%E6%99%8B%E6%B5%B7%E6%8A%A5-07%E5%91%A8.png)

## Good First Issue

### Issue #8772

链接：[1. https://github.com/apache/apisix/issues/8772](https://github.com/apache/apisix/issues/8772)

问题描述： OIDC 插件增加额外自定义验证属性验证支持。

## 近期亮点功能

### Apache APISIX

- [增加 upstream 状态展示页面支持](https://github.com/apache/apisix/pull/9151)（贡献者：[kingluo](https://github.com/kingluo)）

- [故障注入插件增加响应头注入支持](https://github.com/apache/apisix/pull/9039)（贡献者：[kingluo](https://github.com/kingluo)）

### Apache APISIX Ingress

- [支持通过 adminssion webhook 校验 plugin](https://github.com/apache/apisix-ingress-controller/pull/1355)（贡献者：[AlinsRan](https://github.com/AlinsRan)）

Apache APISIX 的项目官网和 Github 上的 Issue 上已经积累了比较丰富的文档教程和使用经验，如果您遇到问题可以翻阅文档，用关键词在 Issue 中搜索，也可以参与 Issue 上的讨论，提出自己的想法和实践经验。
