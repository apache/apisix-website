---
title: "2026 社区月报 (11.01 - 11.30)"
keywords: ["Apache APISIX", "API 网关", "社区月报", "贡献者"]
description: "Apache APISIX 2026 年 11 月支持配置请求头读取数量，为加密插件配置增加自描述标记，并强化 Eureka 服务发现和日志传输链路的证书校验。"
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/01/cKWe6rUv_2026-nov-monthly-report-cover-cn.webp
---

> 最近，我们引入并更新了多项功能，涵盖请求头处理、插件配置加密，以及服务发现和日志传输链路的 TLS 校验等方向。有关更多细节，请阅读本期月报。

<!--truncate-->

## 导语

11 月，Apache APISIX 社区在请求处理、敏感配置加密和外部服务 TLS 校验等方面带来了新的进展。本期月报将介绍可配置的请求头读取上限、自描述加密标记，以及 Eureka 服务发现和日志传输链路的证书校验增强。

11 月 1 日至 30 日，20 位贡献者为社区带来了 121 次提交，其中包括 10 位新贡献者。感谢大家的参与和支持，欢迎更多伙伴一起完善 Apache APISIX！

## 贡献者统计

![贡献者名单](https://static.api7.ai/uploads/2026/12/01/OSIVCjwv_2026-nov-contributor-list.webp)

![新晋贡献者](https://static.api7.ai/uploads/2026/12/01/j8lSGhCD_2026-nov-new-contributors.webp)

## 近期亮点功能

### 1. 配置可读取的请求头数量

相关 PR：https://github.com/apache/apisix/pull/14136

贡献者：[shreemaan-abhishek](https://github.com/shreemaan-abhishek)

新增的 `apisix.max_request_headers_readable` 配置项可以控制 `core.request.headers()` 返回的请求头数量，让 `request-validation`、`opa` 和 `forward-auth` 等插件能够读取超过原先 100 个请求头的上限。默认值仍为 `100`，以保持向后兼容，设置为 `0` 时会读取全部请求头。每个 Worker 在首次成功读取该配置值后会将其缓存。

### 2. 为加密插件配置增加自描述标记

相关 PR：https://github.com/apache/apisix/pull/14162

贡献者：[AlinsRan](https://github.com/AlinsRan)

通过 Admin API 加密的插件配置和插件元数据现在会带有 `$ENC$v1$` 标记，解密过程不再只依赖当前版本的 `encrypt_fields` 声明。开启配置加密后，APISIX 会递归解密带标记的字符串；解密失败时会记录日志并保留原值，PATCH 操作也会保留当前 Schema 的 `encrypt_fields` 之外的带标记字段，除非用户明确替换或删除。加密字段范围和 Keyring 均未改变，但旧版本无法识别新标记，因此滚动升级期间应避免通过 Admin API 写入；资源被新版本重新保存后，如需回滚则应使用升级前备份。

### 3. 为 HTTPS Eureka 注册中心校验证书

相关 PR：https://github.com/apache/apisix/pull/14257

贡献者：[AlinsRan](https://github.com/AlinsRan)

Eureka 服务发现新增 `discovery.eureka.ssl_verify`，默认值为 `true`，会根据 `apisix.ssl.ssl_trusted_certificate` 校验 HTTPS 注册中心证书，并把注册中心主机名作为 SNI 发送。TLS 握手失败时会沿用现有的拉取错误处理路径，并保留上一次获取的服务列表；设置为 `false` 可恢复原先不校验证书的行为，HTTP 注册中心不受影响。升级前，使用私有 CA 或主机名不匹配证书的用户应配置正确的 CA 和主机名，或明确关闭校验。

### 4. 为 TCP 日志接收端校验证书

相关 PR：https://github.com/apache/apisix/pull/14258

贡献者：[AlinsRan](https://github.com/AlinsRan)

`tcp-logger` 以及 `error-log-logger` 的 TCP 输出新增默认开启的 `tls_verify`，可根据 APISIX 的受信任证书校验接收端证书链和预期主机名。TLS 连接池现在会把主机、端口、服务端名称和校验策略共同纳入连接池键，避免未校验证书的连接被需要校验的日志插件复用；未启用 TLS 时，该选项不生效。若接收端证书不受信任或主机名不匹配，日志将停止发送，直至修正 CA 或预期主机名，或明确关闭校验。

### 5. 支持安全连接 HTTPS SkyWalking 日志收集器

相关 PR：https://github.com/apache/apisix/pull/14260

贡献者：[AlinsRan](https://github.com/AlinsRan)

`skywalking-logger` 现在会使用 `endpoint_addr` 中的协议、主机和端口建立连接，使 HTTPS 收集器能够接收 TLS 连接，并把收集器主机名作为 SNI 发送。新增的 `ssl_verify` 默认值为 `true`，会根据 `apisix.ssl.ssl_trusted_certificate` 校验证书；关闭校验时会记录常规安全警告，HTTP 端点和 `/v3/logs` 请求路径不受影响。HTTPS 端点必须为配置的主机名提供受信任证书，不过在此次更新前，该插件本身无法连接真正的 TLS 收集器。

## 结语

Apache APISIX 的项目[官网](https://apisix.apache.org/zh/)和 GitHub 上的 [Issues](https://github.com/apache/apisix/issues) 已经积累了丰富的文档教程和使用经验。如果您遇到问题，可以翻阅文档、用关键词在 Issues 中搜索，也可以参与 Issues 上的讨论，分享自己的想法和实践经验。
