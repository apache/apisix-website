---
title: "2026 社区月报 (12.01 - 12.31)"
keywords: ["Apache APISIX", "API 网关", "社区月报", "贡献者"]
description: "Apache APISIX 新增 Coraza WAF 插件，支持在网关内检查请求并拦截攻击。用户退出登录时，OpenID Connect 插件可借助 Redis 撤销会话，使本次退出时提交的 Cookie 失效。新增的会话票据密钥共享功能还支持客户端切换节点后恢复 TLS 会话。"
tags: [Community]
image: https://static.api7.ai/uploads/2026/12/31/pFwhkWSs_2026-12-monthly-report-cover-cn.webp
---

> Apache APISIX 新增 Coraza WAF 插件，支持在网关内检查请求并拦截攻击。用户退出登录时，OpenID Connect 插件可借助 Redis 撤销会话，使本次退出时提交的 Cookie 失效。新增的会话票据密钥共享功能还支持客户端切换节点后恢复 TLS 会话。

<!--truncate-->

## 导语

12 月，Apache APISIX 社区在请求防护、会话管理和网关运维等方面带来了新的进展。本期月报将介绍如何在网关内使用 Coraza 检查请求、借助 Redis 撤销会话，以及通过新版 Dashboard 管理资源。

12 月 1 日至 31 日，22 位贡献者为社区带来了 125 次提交，其中包括 12 位新贡献者。感谢大家的参与和支持，欢迎更多伙伴一起完善 Apache APISIX！

## 贡献者统计

<p align="center"><a href="https://static.api7.ai/uploads/2026/12/31/H4ZxJh8s_2026-dec-contributor-list-new.webp"><img src="https://static.api7.ai/uploads/2026/12/31/H4ZxJh8s_2026-dec-contributor-list-new.webp" alt="贡献者名单" width="420" height="724" loading="lazy" /></a></p>

<p align="center"><a href="https://static.api7.ai/uploads/2026/12/31/UGAw0idY_2026-12-new-contributors.webp"><img src="https://static.api7.ai/uploads/2026/12/31/UGAw0idY_2026-12-new-contributors.webp" alt="新晋贡献者" width="360" height="640" loading="lazy" /></a></p>

## 近期亮点功能

### 1. 跨节点共享 TLS 会话票据密钥

相关 PR：https://github.com/apache/apisix/pull/14290

贡献者：[AlinsRan](https://github.com/AlinsRan)

使用 APISIX Runtime 1.5.1 或更高版本时，`ssl-session-ticket` 系统插件可让多个节点的业务 HTTPS 监听器和终止 TLS 的 Stream 监听器共享票据密钥，使客户端切换节点后仍能恢复 TLS 会话。运维人员通过 Admin API 的插件元数据或 Standalone 配置提供并轮换密钥。列表中的第一把密钥用于签发新票据，所有密钥都可用于解密已有票据。

升级后，原先使用 NGINX 原生会话票据的业务监听器需要配置共享密钥，才能继续签发无状态票据。

### 2. 在新版 Dashboard 中管理资源

相关 PR：https://github.com/apache/apisix/pull/14318

贡献者：[bzp2010](https://github.com/bzp2010)

APISIX 内置的 Dashboard 更新了界面，支持在资源列表中搜索、筛选和批量删除资源。用户可以在服务和消费者详情页集中查看关联资源，编辑并保存 Stream 路由时也能保留 SNI 列表和 TLS 透传设置。

### 3. 使用 Coraza WAF 检查请求

相关 PR：https://github.com/apache/apisix/pull/14288

贡献者：[AlinsRan](https://github.com/AlinsRan)

新插件 `coraza-waf` 在 APISIX 的 HTTP Worker 中运行 Coraza 和内置的 OWASP 核心规则集，预编译库适用于使用 glibc 2.28 及以上版本的 Linux x86_64 和 aarch64 环境。默认的 `monitor` 模式会放行请求，并提供可写入访问日志的检测结果，切换到 `block` 模式后，插件会拒绝触发拦截规则的请求。发生检测超时等错误时，插件默认放行请求，关闭 `allow_degradation` 后则返回 HTTP 503。

### 4. 调整连接队列长度并按条件记录访问日志

相关 PR：https://github.com/apache/apisix/pull/14031

贡献者：[Ethan-Zhang-ZH](https://github.com/Ethan-Zhang-ZH)

运维人员可以为监听端口设置 `backlog`，根据流量峰值调整待处理连接队列的长度，实际队列长度仍受操作系统限制。新增的可选配置项 `nginx_config.http.access_log_if` 可为 NGINX 访问日志设置记录条件，例如按比例采样，或跳过指定状态码和路径的请求。

### 5. 在缓存刷新时移除已删除的对象

相关 PR：https://github.com/apache/apisix/pull/14390

贡献者：[nic-6443](https://github.com/nic-6443)

启用 `core.lrucache` 的 `refresh_stale` 后，后台刷新函数可以返回 `nil, err, true`，移除源端已删除的对象对应的缓存条目。普通刷新失败时，缓存会保留旧值并继续重试，每个缓存实例每分钟最多输出一条汇总警告。各缓存实例独立刷新，单个实例刷新缓慢时，同一 Worker 上的其他缓存仍能继续更新。

### 6. 合并并发密钥读取请求并指定 AWS JSON 字段

相关 PR：https://github.com/apache/apisix/pull/14425

贡献者：[nic-6443](https://github.com/nic-6443)

在支持协程挂起的阶段，若同一 Worker 内的多个请求使用相同配置并发读取 Vault、AWS 或 GCP 中的同一份密钥数据，APISIX 可以合并这些读取操作。等待中的调用方共享读取结果或错误，读取完成后，合并机制不会继续缓存结果。使用 AWS Secrets Manager 时，可以通过 `$secret://aws/<id>/<secret-id>:<json-key>` 直接引用指定的 JSON 字段。

### 7. 通过 Redis 撤销 OpenID Connect Cookie 会话

相关 PR：https://github.com/apache/apisix/pull/14242

贡献者：[Hockenba](https://github.com/Hockenba)

使用 Cookie 存储会话时，可以在 `openid-connect` 插件中配置 Redis 连接并设置 `session.revocation: redis`。用户成功退出登录后，本次提交的 Cookie 在处理退出请求的 Worker 上立即失效，其他 Worker 在校验结果的缓存过期前仍可能接受该 Cookie 的副本，默认缓存时间为 5 秒。Redis 不可用时，默认策略允许无法核验的会话继续访问，将 `session.revocation_fail_mode` 设为 `closed` 则返回 HTTP 503，而登录和退出登录在两种模式下都需要 Redis。

升级提示：启用 `openid-connect` 时，请在升级前重命名 `custom_lua_shared_dict` 中名为 `refresh` 的自定义共享字典，否则 NGINX 会因名称冲突而无法启动。

### 8. 更新 Prometheus 指标客户端

相关 PR：https://github.com/apache/apisix/pull/14489

贡献者：[moonming](https://github.com/moonming)

`prometheus` 插件将 `nginx-lua-prometheus-api7` 升级到 2.0.1。新版客户端每次采样只更新一个直方图桶，并延长了启动时等待索引锁的时间。APISIX 现在会在读取配置时校验五组可配置的直方图分桶，并在配置有误时指出具体字段。由于共享字典格式发生变化，升级或回滚都需要完整重启实例或替换容器，同时客户端要求 OpenResty 1.31.9.1 或具备原子 `ngx.shared.DICT:compare_expire` 支持的等效运行时。

## 结语

您可以在 [Apache APISIX 官网](https://apisix.apache.org/zh/)查阅文档和教程，也可以在 [GitHub Issues](https://github.com/apache/apisix/issues) 中搜索相关问题，和社区成员交流使用经验。
