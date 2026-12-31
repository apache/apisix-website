---
title: "Apache APISIX 3.22.0 正式发布"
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
description: Apache APISIX 3.22.0 暂定于 2027 年 1 月 3 日发布。该版本新增 Coraza 请求检测、跨节点共享 TLS 会话票据密钥和基于 Redis 的 Cookie 会话吊销功能，并调整了证书校验和凭据处理方式。
tags: [Community]
---

我们很高兴地宣布 Apache APISIX 3.22.0 正式发布。你可以在网关内使用 Coraza 检测请求，跨节点恢复 TLS 会话，并在用户登出时吊销 OpenID Connect Cookie 会话。

<!--truncate-->

升级时，所有加载了 Prometheus 插件的实例都需要重启，使用默认配置的实例也不例外。部署新版 Runtime 前，请检查网关所访问的外部服务的证书名称和信任链。

## 破坏性变更

请先检查 Runtime 和监控指标配置，再根据实际使用的监听端口、认证插件、流量策略和外部服务选择相应的升级步骤。

### 安装 APISIX Runtime 1.5.3

APISIX Runtime 从 1.4.3 升级至 1.5.3。新版使用的 OpenResty 1.31.9.1 提供了新版 Prometheus 客户端所需的共享字典原子操作 `compare_expire`。NGINX 1.31.11 核心包含 1.31.10 和 1.31.11 针对请求处理、TLS、HTTP/3 等功能的[安全修复](https://nginx.org/en/security_advisories.html)。具体影响取决于部署配置。[PR #14488](https://github.com/apache/apisix/pull/14488) [PR #14367](https://github.com/apache/apisix/pull/14367)

**升级计划：** 使用包含 Runtime 1.5.3 的镜像或软件包。如果通过源码包安装，请先单独安装 Runtime，再运行 `make deps APISIX_RUNTIME=1.5.3`。仅安装 Lua 依赖不会更新 Runtime。请先在一个节点上验证启动和指标采集是否正常，再升级其他节点。

### 重启加载了 Prometheus 插件的实例

重新加载配置会保留 1.1.1 版本的共享字典，导致 `nginx-lua-prometheus-api7` 2.0.1 无法初始化。即使没有任何路由使用该插件，APISIX 默认仍会加载它。采集结果现在会包含直方图开头观测次数为零的桶，时间序列数量可能增加，样本顺序也可能变化。[PR #14489](https://github.com/apache/apisix/pull/14489)

**升级计划：** 使用新版 APISIX 运行 `apisix init`。每个直方图最多可配置 254 个桶边界，且必须为严格递增的有限数值。指标的 `expire` 取值范围为 0 至 4294967296 秒，含两端。修改桶边界会重置该直方图。升级和回滚时均需重启相关实例或替换容器，重新加载配置无法迁移共享字典。首次采集后请检查时间序列数量和解析结果。

### 校验 HTTPS 日志服务器证书

`http-logger` 和 `loki-logger` 现在默认使用 `ssl_verify: true`。证书不受信任或名称不匹配时，HTTPS 日志投递会失败。[PR #14396](https://github.com/apache/apisix/pull/14396)

**升级计划：** 确认各日志服务器的主机名与证书匹配，并将私有 CA 添加到 `apisix.ssl.ssl_trusted_certificate`。向每台服务器发送测试日志。临时设置 `ssl_verify: false` 可恢复原先跳过校验的行为。

### 校验 TCP 日志接收端的 TLS 证书

`tcp-logger` 和 `error-log-logger` 现在默认校验 TLS 对端证书。名称不匹配或证书链不受信任会导致投递失败。明文 TCP 连接不受影响。[PR #14258](https://github.com/apache/apisix/pull/14258)

**升级计划：** 在 `apisix.ssl.ssl_trusted_certificate` 中配置信任的签发机构。如果目标主机名与证书名称不同，请为 `tcp-logger` 设置 `tls_options`，为 `error-log-logger` 设置 `tcp.tls_server_name`。确认接收端能收到测试消息。如需临时关闭校验，可分别设置 `tls_verify: false` 和 `tcp.tls_verify: false`。

### 核对 LDAP 服务器身份

配置 `use_tls: true` 时，`ldap-auth` 现在默认校验证书。校验失败时，即使凭据有效，登录请求也会返回 401。[PR #14395](https://github.com/apache/apisix/pull/14395)

**升级计划：** 确认 `ldap_uri` 中的主机名与证书匹配，将私有 CA 添加到 `apisix.ssl.ssl_trusted_certificate`，并用有效账号测试登录。仅在过渡期间使用 `tls_verify: false`。

### 检查 Wolf 证书和授权响应

`wolf-rbac` 消费者配置中的 `ssl_verify` 现在默认为 `true`。HTTPS 证书校验失败时返回 500。仅返回 200 已不足以授予访问权限，Wolf 还必须返回包含 `ok: true` 的 JSON 对象。[PR #14398](https://github.com/apache/apisix/pull/14398)

**升级计划：** 核对服务器名称和 CA 信任链，分别测试应放行和应拒绝的请求。调整自定义 Wolf 接口的 JSON 响应。在消费者上设置 `ssl_verify: false` 只能关闭证书校验。

### 校验 Eureka 注册中心证书

APISIX 现在将 HTTPS 注册中心的主机名作为 SNI 发送，并默认校验证书。校验失败期间，服务列表将停止刷新。[PR #14257](https://github.com/apache/apisix/pull/14257)

**升级计划：** 使用证书覆盖的主机名，通过 `apisix.ssl.ssl_trusted_certificate` 配置信任的私有 CA，并确认 APISIX 能收到注册中心的更新。可临时将 `discovery.eureka.ssl_verify` 设为 `false` 以关闭校验。

### 启动时校验 etcd 主机名

启用 `deployment.etcd.tls.verify` 后，首次加载配置时也会像工作进程一样校验服务器名称。名称不匹配可能导致启动失败，并报错 `certificate host mismatch`。[PR #14405](https://github.com/apache/apisix/pull/14405)

**升级计划：** 逐一核对 etcd 端点及其证书。通过 IP 地址或别名连接时，将 `deployment.etcd.tls.sni` 设为证书覆盖的名称。针对每个端点测试冷启动。无法单独跳过启动阶段的校验。

### 迁移原生 TLS 会话票据密钥

HTTPS 和终止 TLS 的 Stream 监听端口现在会忽略原生 `ssl_session_ticket_key` 指令。即使沿用默认设置，启用了 `apisix.ssl.ssl_session_tickets`，没有共享密钥时也不会签发无状态会话票据。客户端切换节点时可能需要重新完成握手。TLS 透传不受影响。[PR #14290](https://github.com/apache/apisix/pull/14290) [PR #14364](https://github.com/apache/apisix/pull/14364)

**升级计划：** 如果依赖跨节点会话恢复，请按下文说明将格式兼容的密钥迁移至 `ssl-session-ticket` 插件元数据，移除原生指令，并在另一节点上测试会话恢复。将 `apisix.ssl.ssl_session_tickets` 设为 `false` 可以让该节点停用共享密钥，但不会恢复使用原生密钥文件。

### 允许 CAS 回调携带登录状态

`cas-auth` 现在会核实回调是否来自发起登录的浏览器。精确匹配服务 URL 的注册规则可能拒绝新增的 `cas_state` 参数。升级时尚未完成的登录需要重新发起。[PR #14445](https://github.com/apache/apisix/pull/14445)

**升级计划：** 允许已注册的回调路径携带该参数，并在同一浏览器中测试完整登录流程。如果暂时无法更新 CAS 配置，可先设置 `verify_state: false`，更新注册规则后再恢复校验。

### 替换空凭据

如果 `key-auth` 的密钥配置为空字符串，整个消费者或凭据都会失效，其中的其他认证方式也会受影响。`key-auth`、`hmac-auth` 和 `jwt-auth` 使用的密钥或签名密钥解析为空时，认证也会失败。[PR #14320](https://github.com/apache/apisix/pull/14320)

**升级计划：** 检查已存储的密钥以及环境变量和 Secret 引用的解析结果。升级前替换空值，更新客户端，并逐一测试相关资源上的认证方式。无法重新启用空凭据。

### 检查令牌编码和签名密钥

`api7-lua-resty-jwt` 0.2.7 要求令牌由三个非空且采用规范 base64url 编码的部分组成。其他编码的令牌可能无法通过 `jwt-auth` 和 `openid-connect` 的校验。后者还会拒绝将空值或 PEM/DER 格式的密钥用作 HMAC 的 `client_secret`。[PR #14486](https://github.com/apache/apisix/pull/14486)

**升级计划：** 修正签发端的编码方式，重新签发令牌并测试各签名方式。HMAC 必须使用非空的对称密钥。无法切换回旧版解码方式。

### 更新 SAML 身份提供方配置

`lua-resty-saml` 0.2.8 拒绝 MD5、RIPEMD-160 和 HMAC 签名。已签名的 POST 消息必须通过配置的证书验证。Redirect 绑定中的重复 SAML 参数会导致验证失败，登出回调验证失败时返回 400。[PR #14485](https://github.com/apache/apisix/pull/14485)

**升级计划：** 在身份提供方选择支持的签名方式，安装匹配的证书并移除重复参数。使用实际启用的各类绑定测试登录和登出。插件无法重新启用已拒绝的签名方式。

### 为 OpenID Connect 预留刷新令牌所需的共享字典

启用 `openid-connect` 时，APISIX 会预留 `refresh` 共享字典，协调同一实例内的并发令牌刷新。同名自定义字典会导致启动冲突。等待刷新锁超时或使用旧 Cookie 发起刷新时，可能返回 503。[PR #14242](https://github.com/apache/apisix/pull/14242)

**升级计划：** 重命名 `custom_lua_shared_dict` 中的 `refresh` 并更新引用它的代码。测试令牌到期时的并发请求，确认客户端使用最新的 Cookie。关闭 Redis 会话吊销功能不会关闭刷新协调机制。

### 区分发往上游的身份请求头

对于插件设置的请求头，即使客户端提供的同名请求头仅大小写不同，或将连字符换成下划线，APISIX 也会将其移除。该规则同样适用于消费者和凭据身份请求头。其他含下划线的请求头仍会转发。[PR #14330](https://github.com/apache/apisix/pull/14330)

**升级计划：** 检查上游读取认证、身份和授权请求头的逻辑。为独立的客户端字段使用不同名称，并通过回显请求头的上游测试各种写法。无法保留名称冲突的副本。

### 检查 multi-auth 认证成功后转发的请求头

`multi-auth` 会清除未执行插件所负责的请求头。如果 `basic-auth` 先于 `jwe-decrypt` 认证成功，JWE 默认输出请求头的设置可能导致上游收不到 Basic 认证的 `Authorization`。JWE 认证成功时也会清除客户端提供的消费者和凭据身份请求头。[PR #14325](https://github.com/apache/apisix/pull/14325)

**升级计划：** 如果上游需要 Basic 凭据，请为 JWE 设置不同的 `forward_header`。逐一测试各认证方式成功时的转发结果，并从可信来源获取身份信息，避免依赖客户端提供的身份请求头。

### 统一绝对形式请求目标与 Host 中的主机名

当绝对形式的请求目标与 `Host` 指向不同主机时，APISIX 现在返回 400。大小写、端口和末尾句点的差异仍可接受。[PR #14324](https://github.com/apache/apisix/pull/14324)

**升级计划：** 检查构造绝对 URL 的正向代理和客户端。统一两处主机名，或改用仅包含路径和查询字符串的请求目标。通过各代理测试典型请求。无法关闭主机名一致性检查。

### 根据路由匹配使用的路径检查 mTLS 豁免规则

`skip_mtls_uri_regex` 现在还必须匹配用于路由选择的 URI。启用 `normalize_uri_like_servlet` 或 `delete_uri_tail_slash` 时，原先仅靠路径参数或末尾斜杠匹配豁免规则的请求现在可能需要客户端证书。[PR #14443](https://github.com/apache/apisix/pull/14443)

**升级计划：** 分别在携带和不携带证书的情况下测试豁免路径和受保护路径。如果 `/open` 及其子路径均应豁免，可使用 `^/open(/|$)`。如果父路径需要认证，请保留更严格的规则。两次路径检查仍会执行。

### 同时授权编码斜杠的两种路径形式

启用 `match_uri_encoded_slash` 时，如果策略仅允许解码后的路径，或仅允许保留 `%2F` 的路径，`authz-casbin` 会返回 403。[PR #14327](https://github.com/apache/apisix/pull/14327)

**升级计划：** 为需要放行的路径同时配置两种形式的权限，测试应放行和应拒绝的请求。关闭编码斜杠匹配也会改变路由行为，仅在适合按解码后的路径路由时使用该选项。

### 校验外观类似引用的请求值

`request-validation`、`ai-rag`、`batch-requests`、`openapi-to-mcp` 和 `openid-connect` 的声明校验现在都会按正常规则校验以 `$secret://` 或 `$env://` 开头的字符串。此前接受的输入可能校验失败。配置中的引用仍可正常使用。[PR #14326](https://github.com/apache/apisix/pull/14326)

**升级计划：** 重放相关请求，检查请求体、请求头和令牌声明。修正输入值，或在校验规则中明确允许所需的字符串。请求数据无法再通过这些前缀跳过校验。

### 清除授权请求头中的控制字符

如果生成或转发的授权请求头中含有制表符以外的控制字符，`forward-auth` 现在会返回 `status_on_error` 指定的状态码。启用 `allow_degradation` 时也会执行此检查。[PR #14333](https://github.com/apache/apisix/pull/14333)

**升级计划：** 检查转发的请求头及用于构造请求头的解码后路径。从源头清除无效字符，并测试配置的错误状态码。降级设置无法跳过此检查。

### 提供有效的并发限制值

在 `limit-conn` 规则中，一旦规则的键解析成功，若 `conn` 或 `burst` 无效，APISIX 现在会返回 500。此前 APISIX 会跳过该规则。[PR #14439](https://github.com/apache/apisix/pull/14439)

**升级计划：** 确保 `conn` 为正整数，`burst` 为非负整数。可用 `"${http_x_limit ?? 5}"` 等表达式为缺失的输入提供默认值，并单独测试格式错误的输入。仅在允许跳过无效规则时设置 `allow_degradation: true`。

### 为限流计数器重置做好准备

`limit-count` 在 `rules` 模式下会将规则序号加入计数器的键中。即使不同规则的键解析为相同值，也各自使用独立的时间窗口。现有计数器会重置一次，新旧版本即使共享 Redis 也会分别计数，流量可能暂时超过预期配额。[PR #14332](https://github.com/apache/apisix/pull/14332)

**升级计划：** 尽量在时间窗口切换时统一切换流量，缩短新旧版本同时处理请求的时间，并测试两条键解析结果相同的规则。无法继续使用旧版计数器键。

### 调整缓存清理方式

`proxy-cache` 现在会将 `cache_key` 中的 `$request_uri` 解析为客户端发送的原始 URI。编码方式或连续斜杠不同的 URI 可能对应不同缓存条目，需要分别清理。旧磁盘缓存条目在过期前仍可能被使用。内存缓存也不再缓存 `PURGE` 的 404 响应。[PR #14454](https://github.com/apache/apisix/pull/14454)

**升级计划：** 向上游发送看似等价的 URL，核对结果并更新缓存清理任务。升级时清理有效期较长的磁盘缓存。仅当上游对这些 URL 的处理完全一致时，才使用 `["$host", "$uri", "$is_args", "$args"]` 让它们共用缓存。

### 测试结构化 Anthropic 提示词

`ai-prompt-guard` 现在会从系统消息数组、工具结果、内嵌文档和搜索结果中提取文本，可能改变放行或拒绝的结果。设置 `match_all_conversation_history: false` 后，如果最后一条消息没有可检测的文本，插件不会再回溯检查之前的消息。[PR #14298](https://github.com/apache/apisix/pull/14298)

**升级计划：** 使用典型对话测试现有匹配规则。如需检查工具结果，请启用 `match_all_roles`。如需检查历史消息，请启用 `match_all_conversation_history`。这两个选项都无法完全恢复原来的回溯行为。

### 更新函数服务集成

`aws-lambda`、`azure-functions` 和 `openfunction` 不再转发 `Expect` 以及 `Connection`、`TE`、`Upgrade` 等与客户端连接相关的请求头。APISIX 会跳过临时响应，收到 101 响应或超过十个临时响应时返回 502。[PR #14452](https://github.com/apache/apisix/pull/14452)

**升级计划：** 移除函数对上述请求头的依赖，测试函数的最终响应。将需要升级协议的请求移至支持该协议的监听端口。函数插件无法恢复原先的交互方式。

### 检查大体积 gRPC 转码请求

`grpc-transcode` 现在默认拒绝超过 64 MiB 的 JSON 请求体并返回 413，包括已缓冲到文件中的请求体。[PR #14251](https://github.com/apache/apisix/pull/14251)

**升级计划：** 统计正常请求体的最大字节数。必要时，在缓冲资源允许的范围内将 `max_req_body_size` 调高为合适的正整数字节数。分别测试略低于和略高于限制的请求。无法设为无限制。

### 按实际请求头和查询字符串大小规划批量请求

当所有子请求的请求头和查询字符串总大小超过默认的 64 MiB 时，`batch-requests` 会在发送任何子请求前返回 400。即使公共字段在内存中共享存储，每个继承这些字段的子请求仍会分别计入其大小。[PR #14453](https://github.com/apache/apisix/pull/14453)

**升级计划：** 使用 NGINX 默认配置时，能够完整处理的批量请求不会超过新增的 64 MiB 上限。如果调大了 `large_client_header_buffers` 或 `keepalive_requests`，请检查最大的批量请求。每个实际生效的请求头和查询参数均按名称长度、值长度再加四个字节计算。拆分过大的批量请求，或在插件元数据中将 `max_request_header_size_total` 调高为合适的正整数。确认超限时不会发送任何子请求。设为零无法关闭限制。

### 迁移含冒号的 AWS Secret 引用

现在可以使用 `$secret://aws/<id>/<secret-id>:<json-key>` 选择 JSON 字段，明确区分含斜杠的密钥名称与字段名。原有引用 `$secret://aws/1/creds/user:alice` 现在会读取 `creds/user` 中的 `alice` 字段，可能改变实际使用的凭据。[PR #14425](https://github.com/apache/apisix/pull/14425)

**升级计划：** 检查资源 ID 之后含冒号的引用。如需读取 `creds` 中的 `user:alice`，请使用 `$secret://aws/1/creds:user%3Aalice`。字段名中的百分号应写成 `%25`。保留 ARN 中的分隔符。逐一测试改写后的引用能否通过认证。无法切换回旧版解析方式。

### 调整 Admin API 访问日志解析器

Admin API 访问日志现在使用固定的纯文本格式，省略查询参数。若共享访问日志的解析器要求每行均为 JSON，这些记录可能无法解析。[PR #14262](https://github.com/apache/apisix/pull/14262)

**升级计划：** 将 Admin API 日志交给纯文本解析器处理，移除对查询参数的依赖。分别发送管理请求和业务请求，验证日志采集结果。无法为这些记录恢复原先共用的 JSON 格式。

### 更新自定义插件读取元数据的方式

APISIX 将请求运行时状态保存在插件配置之外，使各工作进程的配置版本保持一致，避免 `limit-conn` 计数器和 `graphql-proxy-cache` 缓存键分散到不同版本，并隔离 `apisix.yaml` 中各空配置的默认值。读取 `conf._meta.parent` 的自定义插件可能无法获取父资源。[PR #14238](https://github.com/apache/apisix/pull/14238)

**升级计划：** 改为读取 `conf._meta._parent`，并在多个工作进程中使用不同父资源测试插件。旧字段没有兼容别名。

## 新功能

新插件支持在认证前检测 HTTP 请求，并在多个网关节点间共享 TLS 会话票据密钥。对于 OpenID Connect，管理员还可以控制用户登出后已复制的 Cookie 何时失效。

### 使用 Coraza 检测请求

在使用 glibc 2.28 或更高版本的 Linux x86_64 和 aarch64 平台上，`coraza-waf` 在每个 HTTP 工作进程中运行内置的 OWASP Core Rule Set。将插件配置在路由或服务上，即可在认证前检测请求行、请求头和符合条件的请求体。插件不检测响应。[PR #14288](https://github.com/apache/apisix/pull/14288) [PR #14484](https://github.com/apache/apisix/pull/14484)

建议先使用默认的 `monitor` 模式，在记录命中规则的同时记录 `$coraza_waf_body` 和 `$coraza_waf_error`。默认检测上限为 128 KiB。由于 JSON、XML 和 multipart 请求体无法只解析一部分，超出上限时插件会跳过这些请求体。插件也会跳过压缩的请求体。

排查误报后，可使用以下路由配置片段。命中会中断请求的规则时，插件默认返回 403。规则编译失败等检测错误会导致插件返回 503。使用默认设置 `allow_degradation: true` 时，插件在遇到这类错误时会放行请求。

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

### 跨网关节点恢复 TLS 会话

使用 `ssl-session-ticket` 系统插件后，即使负载均衡器将客户端的重连请求转发到另一节点，也可以恢复 TLS 会话。请通过 Admin API 在插件元数据中提交完整且有序的 `keys` 数组，或在独立模式配置中提供该数组。每个元素为 80 个随机字节的 Base64 编码。第一把密钥用于签发票据，所有列出的密钥均可解密票据。[PR #14290](https://github.com/apache/apisix/pull/14290) [PR #14364](https://github.com/apache/apisix/pull/14364)

密钥由运维人员生成和轮换。为避免旧票据立即失效，可先将新密钥放在当前密钥之后，等所有节点收到新密钥后再将其移到首位。待旧票据无需继续使用时再移除旧密钥。请限制密钥访问权限。在 etcd 中加密字段时，各节点应使用相同的私有密钥环。

### 在登出时吊销 OpenID Connect Cookie 会话

使用 Cookie 存储会话时，仅清除浏览器中的 Cookie 无法让其他副本失效。将 `session.revocation` 设为 `redis` 并配置 `session.redis` 后，会话仍保存在 Cookie 中，Redis 只存储吊销记录。吊销在处理登出的工作进程中立即生效。其他工作进程仍可能在 `session.revocation_cache_ttl` 指定的时间内接受已缓存的会话，默认最长为 5 秒。[PR #14242](https://github.com/apache/apisix/pull/14242)

以下 `openid-connect` 配置片段让每个请求都查询 Redis，以增加查询次数为代价缩短吊销生效的等待时间。使用前请替换示例中的密钥和连接配置。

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

无法检查会话时，默认的 `open` 模式会接受该会话，`closed` 模式则返回 503。两种模式下，登录和登出都要求存储可写。登出失败时仍会清除浏览器中的 Cookie，但会返回 503。刷新时如果写入失败，`open` 模式保留旧 Cookie，`closed` 模式返回 503。使用不同 Redis 配置的路由应使用不同的 Cookie 名称。

### 配置监听端口和日志

新版 APISIX Dashboard 支持为 Stream 路由配置多个 SNI 和 TLS 透传。首次连接时，请在设置对话框中输入 Admin API 密钥。[PR #14318](https://github.com/apache/apisix/pull/14318)

你可以在 `apisix.node_listen` 或 `apisix.ssl.listen` 的各监听项中配置 `backlog`，分别调整 HTTP 或 HTTPS 监听端口的待连接队列长度。通过 `nginx_config.http.access_log_if` 可以按条件记录 HTTP 访问日志。以下片段使用 NGINX 变量 `$loggable`，请在使用前定义该变量。[PR #14031](https://github.com/apache/apisix/pull/14031)

```yaml
apisix:
  node_listen:
    - port: 9083
      backlog: 4096
nginx_config:
  http:
    access_log_if: $loggable
```

当 `endpoint_addr` 使用 HTTPS 时，`skywalking-logger` 现在会建立 TLS 连接，并默认校验采集端证书。如果此前使用 HTTPS 地址连接仅接受明文 TCP 的采集端，请在升级前修正协议或启用 TLS。[PR #14260](https://github.com/apache/apisix/pull/14260)

### 控制缓存后台刷新行为

在 `core.lrucache` 中使用 `refresh_stale` 的自定义代码可以在对象已删除时返回 `nil, err, true`。APISIX 会移除缓存条目，下次查询时再同步加载。临时刷新失败时，旧值仍可使用。某个缓存刷新缓慢不再阻塞其他缓存，每个缓存每分钟最多记录一次刷新失败日志。[PR #14390](https://github.com/apache/apisix/pull/14390)

## 缺陷修复

以下修复按请求处理环节和受影响的组件分组，涵盖路由选择、认证、上游连接和响应日志等方面。

### 路由与认证

在执行 `vars` 或 `filter_func` 时，即使当前请求让出执行权，其他并发请求也不会再干扰其路由匹配。启用 `normalize_uri_like_servlet` 后，APISIX 还会保留通过 `ngx.var` 设置的上游 URI，包括仅移除查询字符串的修改。[PR #14378](https://github.com/apache/apisix/pull/14378) [PR #14436](https://github.com/apache/apisix/pull/14436)

- 恢复 TLS 会话后，访问受保护的路径仍需校验客户端证书。[PR #14331](https://github.com/apache/apisix/pull/14331)
- 消费者插件覆盖消费者组中的同名插件时，其 `rewrite` 处理函数会正常执行。`consumer-restriction` 的允许列表、拒绝列表和请求方法规则均可匹配整数类型的 `group_id`。[PR #14240](https://github.com/apache/apisix/pull/14240) [PR #14322](https://github.com/apache/apisix/pull/14322)
- `jwt-auth` 在时间恰好达到 `nbf` 时即接受令牌。RS256 验证失败后，日志中不再出现残留的 OpenSSL 错误。[PR #14274](https://github.com/apache/apisix/pull/14274) [PR #14486](https://github.com/apache/apisix/pull/14486)
- 修改请求头后，`ctx.var.http_*` 中该名称各种写法的缓存都会失效。在 `forward-auth` 中，`extra_headers` 会覆盖自动生成的同名请求头，匹配时忽略大小写。[PR #14209](https://github.com/apache/apisix/pull/14209) [PR #14256](https://github.com/apache/apisix/pull/14256)
- `openapi-to-mcp` 使用强随机源生成 SSE 会话 ID。[PR #14323](https://github.com/apache/apisix/pull/14323)

### 配置与密钥轮换

通过 Control API 重新加载插件时，APISIX 会保留从 `/plugins` 同步的列表，每次成功的加载只生效一次。重新启动的 Stream 工作进程即使发现初始配置已过期，也能处理流量。etcd 客户端在同一次读取中先收到监听事件再收到进度通知时，会保留该事件。[PR #14402](https://github.com/apache/apisix/pull/14402) [PR #14186](https://github.com/apache/apisix/pull/14186) [PR #14182](https://github.com/apache/apisix/pull/14182)

- APISIX 会一并获取和刷新同一 SSL 资源中的证书和密钥。请将每对证书和密钥存放在同一个密钥管理条目中，以便一次读取。后台刷新失败时仍可使用缓存中的证书和密钥。如果握手时必须重新获取却获取失败，握手会失败。无法获取用于连接上游的客户端证书时返回 502。[PR #14047](https://github.com/apache/apisix/pull/14047)
- 使用 etcd 存储配置时，修改 Secret 资源只会使指向该资源的引用缓存失效。独立模式下重新加载配置仍会刷新所有引用。[PR #14388](https://github.com/apache/apisix/pull/14388)
- 并发读取 Vault、AWS 或 GCP 中的同一密钥时，多个请求可共用一次读取结果。消费者凭据中的引用解析失败时，无需修改配置，APISIX 就会重试。[PR #14425](https://github.com/apache/apisix/pull/14425)

### 健康检查与 Redis 连接

健康检查器会直接更新节点和 `checks` 配置。保留在列表中的目标会保留原有的健康状态和计数器。目标列表变化时，缓存的健康判断会失效，移除后重新添加的目标可以重新开始计数。APISIX 会重试失败的更新，并记录清理失败的错误。[PR #14261](https://github.com/apache/apisix/pull/14261) [PR #14245](https://github.com/apache/apisix/pull/14245) [PR #14218](https://github.com/apache/apisix/pull/14218) [PR #14410](https://github.com/apache/apisix/pull/14410)

Redis 集群首次连接和重试现在均使用 `redis_timeout`，包括 TLS 握手。如果配置的超时时间超过原先首次连接的 100 毫秒和重试的 800 毫秒，请检查实际延迟是否符合要求。[PR #14191](https://github.com/apache/apisix/pull/14191)

### AI 网关

透传模式下，请求路径中已编码的分隔符会保留编码。AI 代理在向模型提供方发送已缓冲的请求前，还会移除 `Transfer-Encoding`、`Expect` 和与客户端连接相关的请求头。[PR #14440](https://github.com/apache/apisix/pull/14440) [PR #14172](https://github.com/apache/apisix/pull/14172)

- 当 Responses API 流以 `response.incomplete` 或 `response.failed` 结束时，`ai-rate-limiting` 会计入响应中报告的令牌用量。[PR #14328](https://github.com/apache/apisix/pull/14328)
- Vertex AI 的 `global` 区域使用 `aiplatform.googleapis.com`。嵌入模型的选项会传入 `:predict` 的参数中，模型提供方返回的错误也会传递给客户端。[PR #14336](https://github.com/apache/apisix/pull/14336) [PR #14337](https://github.com/apache/apisix/pull/14337)

### 请求转发与日志

APISIX 会对镜像请求和 WebSocket 请求的路径以及追加到函数 URL 的路径进行百分号编码。批量请求中的每个子请求均根据自身请求体确定消息边界，忽略外部传入的 `Content-Length`、`Transfer-Encoding` 和 `Expect` 请求头。[PR #14334](https://github.com/apache/apisix/pull/14334) [PR #14329](https://github.com/apache/apisix/pull/14329) [PR #14249](https://github.com/apache/apisix/pull/14249) [PR #14317](https://github.com/apache/apisix/pull/14317)

- Brotli 压缩完成一个响应数据块后会立即输出该块。日志插件可以解码空的或被截断的压缩响应，并对解码后的内容同样应用 `max_resp_body_bytes` 限制。[PR #14252](https://github.com/apache/apisix/pull/14252) [PR #14232](https://github.com/apache/apisix/pull/14232)
- Nacos 服务发现日志不再包含凭据和访问令牌。`basic-auth` 和 `ldap-auth` 的警告日志不再记录格式错误的 `Authorization` 值。[PR #14371](https://github.com/apache/apisix/pull/14371) [PR #14438](https://github.com/apache/apisix/pull/14438)

## 其他更新

- APISIX 会增量更新 `key-auth`、`basic-auth`、`hmac-auth` 和 `jwt-auth` 的字面量查找键索引。每个工作进程的 `apisix.lru.consumer.count` 默认为 4096。请确保消费者和凭据的查找键唯一。字面量索引优先尝试 `modifiedIndex` 最大的条目。如果某个插件的任一查找键为 Secret 引用，该插件会构建完整查找表，重复键按加载顺序处理。[PR #14407](https://github.com/apache/apisix/pull/14407)
- 转换 Anthropic Messages 消息时，APISIX 现在线性拼接助手消息中的文本块，并按每次转换汇总重复警告，减少处理长消息时的内存分配和日志量。[PR #14450](https://github.com/apache/apisix/pull/14450)

## 更新日志

完整变更列表请参阅 [3.22.0 更新日志](https://github.com/apache/apisix/blob/3.22.0/CHANGELOG.md#3220)。
