---
title: "API 网关抗量子与后量子 TLS 实践：X25519MLKEM768 指南"
authors:
  - name: "温铭"
    title: "Apache APISIX PMC Member"
    url: "https://github.com/moonming"
    image_url: "https://github.com/moonming.png"
keywords:
  - Apache APISIX
  - API 网关
  - 后量子密码学
  - 抗量子
  - 抗量子加密
  - 抗量子 TLS
  - PQC
  - X25519MLKEM768
  - ML-KEM
  - ML-KEM-768
  - FIPS 203
  - TLS 1.3
  - OpenSSL 3.5
description: "Apache APISIX API 网关 3.20.0+ 内置 OpenSSL 3.5.9，默认开启抗量子 TLS 1.3（X25519MLKEM768），详解验证与排查。"
tags: [Ecosystem]
---

在安全与合规评审中，越来越多团队开始评估 API 网关对后量子与抗量子密码（PQC）的支持情况。聊下来大家碰到的场景很一致：安全或合规团队发来一张评估表，问 API 网关有没有应对量子计算的准备，而运维同学打开配置一看，并不清楚现在到底做到哪一步、升级会不会把老客户端打断。

<!--truncate-->

其实从 Apache APISIX 3.20.0 开始，这件事已经在底层往前走了一大步。3.20.0 内置的 `apisix-runtime 1.4.2` 把 OpenSSL 升到了 3.5.9，TLS 1.3 握手默认带上了一个混合后量子密钥交换组：`X25519MLKEM768`。

这篇文章不讲密码学公式，就聊三个上线前真正要搞清楚的问题：为什么先做密钥交换而不是证书、APISIX 3.20+ 在各条链路上默认发生了什么变化，以及升级时最容易踩的坑怎么排查和兜底。

## 先分清两码事：为什么先做密钥交换，不急着换证书

安全评估里常把“后量子密码”笼统写成一行，但落到 TLS 协议里，**密钥交换**和**数字签名证书**面对的风险时间点完全不同。

密钥交换现在就要防，是因为存在“先窃取、后解密（HNDL）”的现实风险。攻击者今天把链路上跑的 TLS 密文抓下来存着，等以后实用量子计算机出来，再把当年用经典椭圆曲线协商出来的会话密钥解开。金融、医疗、政务这类数据生命周期动辄十年以上，今天的密文将来依然值钱，所以密钥交换拖不得。

证书签名则是另一回事。想靠量子计算机伪造服务器证书，必须在握手发生的**当下**实时算出来，没法事后对着历史抓包伪造一次已经结束的握手。加上公共 CA、浏览器信任根和各类 SDK 对后量子签名（NIST FIPS 204 `ML-DSA`、FIPS 205 `SLH-DSA`）的支持还在推进中，现阶段生产环境继续用经典的 RSA 或 ECDSA 证书是行业通行做法。

所以目前各大浏览器、云厂商和网关统一先落地的是 NIST FIPS 203 `ML-KEM`，并且采用混合模式 `X25519MLKEM768`——每次 TLS 1.3 握手同时把经典 `X25519` 和后量子 `ML-KEM-768` 的密钥材料合在一起算会话密钥。说白了，只要这两种算法里至少有一种没被攻破，连接就是安全的，不会因为引入新算法反而拉低原有安全下限。

## APISIX 3.20.0 及以上版本默认覆盖了哪些链路

只要跑在 APISIX 3.20.0 及以上版本（`apisix-runtime 1.4.2+`、OpenSSL 3.5.9+），并且没在 `apisix.ssl.ssl_protocols` 里把 `TLSv1.3` 关掉，`X25519MLKEM768` 就是开箱生效的，不需要改业务配置：

- **客户端到 APISIX**：新版 Chrome、Firefox、基于 OpenSSL 3.5+ 的 curl 以及 Go 1.24+ 客户端连上来，会直接协商出 `X25519MLKEM768`。老版本客户端不支持也没关系，TLS 1.3 会自动回退到 `X25519` 或 `prime256v1`，TLS 1.2 则继续走传统 ECDHE。
- **APISIX 到上游服务**：APISIX 往 HTTPS 上游建连时会主动带上 `X25519MLKEM768`；如果上游支持就走混合后量子，不支持就自动退回经典曲线。
- **APISIX 到 etcd**：如果 etcd 开启了 HTTPS/mTLS 且本身用 Go 1.24+ 构建，这条配置链路同样会协商 `X25519MLKEM768`；旧版本 etcd 则自动回退。

多说一句，如果你是自己从源码编译 OpenResty 和 OpenSSL 来跑 APISIX，记得用 `openresty -V` 确认一下链接的 OpenSSL 版本不低于 3.5.0。

## 别只看版本号，两条命令实测一遍

升级完之后，顺手用装了 OpenSSL 3.5 及以上版本的机器实测一下，比看发布说明靠谱得多。先测混合后量子协商：

```shell
openssl s_client -connect "<apisix-host>:9443" -servername "<your-domain>" -tls1_3 -groups X25519MLKEM768:X25519 -brief </dev/null
```

正常生效时，输出里能直接看到：

```text
Protocol version: TLSv1.3
Negotiated TLS1.3 group: X25519MLKEM768
```

再测一次只带 `X25519` 的请求，确认经典客户端回退正常：

```shell
openssl s_client -connect "<apisix-host>:9443" -servername "<your-domain>" -tls1_3 -groups X25519 -brief </dev/null
```

如果安全团队不光要单点截图，还要看线上到底有多少比例的流量走了后量子，可以直接在 `conf/config.yaml` 的访问日志格式里把 NGINX 变量 `$ssl_protocol` 和 `$ssl_curve` 打出来：

```yaml
nginx_config:
  http:
    enable_access_log: true
    access_log_format: '$remote_addr - $remote_user [$time_local] $http_host "$request" $status $body_bytes_sent $request_time "$ssl_protocol" "$ssl_curve"'
    access_log_format_escape: default
```

这样日志里就会明确标出 `"TLSv1.3" "X25519MLKEM768"` 或者 `"X25519"`，拿去做合规统计很直接。性能方面，混合密钥交换只是在新建 TLS 握手时多了一点计算和约 1.1 KB 的报文体积，只要开了 HTTP Keep-Alive 和上游连接池，稳态吞吐和延迟几乎看不出差别。

## 生产升级真正要注意的坑：分片后的 ClientHello

按理说对端不支持 `X25519MLKEM768` 会自动回退，那为什么升级指南里还要专门提醒测试上游链路？问题通常不出在上游服务本身，而出在**中间网络设备**上。

传统 TLS 1.3 的 `ClientHello` 一般只有 300–500 字节，一个 TCP 包就能装下；加上 `ML-KEM-768` 的密钥共享后，`ClientHello` 会涨到 1,200–1,500 字节左右，经常要拆成两个 TCP 分片发出去。有些老旧的状态防火墙、负载均衡器或者深度包检测（DPI）设备写死了只看第一个 TCP 包，遇到跨包分片的 `ClientHello` 就会直接丢包或重置连接。

如果升级到 APISIX 3.20.0+ 之后，发现访问某条 HTTPS 上游开始报握手超时，可以在 APISIX 宿主机上直接跑两条对比命令定位：

```shell
openssl s_client -connect "<upstream-host>:443" -servername "<upstream-sni>" -tls1_3 -groups X25519MLKEM768 -brief </dev/null
openssl s_client -connect "<upstream-host>:443" -servername "<upstream-sni>" -tls1_3 -groups X25519 -brief </dev/null
```

只要出现“`X25519` 秒通、`X25519MLKEM768` 卡住或重置”，基本就能锁定是中间设备不兼容多包 `ClientHello`。在网络团队升级防火墙固件之前，可以先在 `conf/config.yaml` 里把发往 HTTP 上游的组临时退回经典曲线兜底：

```yaml
nginx_config:
  http_server_configuration_snippet: |
    proxy_ssl_conf_command Groups X25519:prime256v1:secp384r1;
```

如果有 `grpcs://` 上游受影响，在同一个 snippet 里补一行 `grpc_ssl_conf_command Groups X25519:prime256v1:secp384r1;`；APISIX 到 etcd 等 OpenResty Lua cosocket 连接（不走 `proxy_pass`）则改用 `nginx_config.http_configuration_snippet` 里的 `lua_ssl_conf_command Groups X25519:prime256v1:secp384r1;`；对于终结或发起 TLS 的 L4 Stream 路由（不含 `tls_passthrough`），则放到 `nginx_config.stream_configuration_snippet`。

这里顺带提一个容易搞混的细节：服务端配置的 `ssl_ecdh_curve` 只影响 APISIX 自己选组和 `ServerHello` 的大小，**没法解决中间设备丢弃客户端发来的入向 `ClientHello`**——因为客户端发 `ClientHello` 时还没收到服务端任何回应，入向被拦还是得修中间设备或调整客户端。

## 写在最后

关于版本要求、完整配置示例和排查步骤，都已经整理进了官方的 [Apache APISIX 后量子密码学文档](/zh/docs/apisix/post-quantum-cryptography/)，可搭配 [SSL 协议](/zh/docs/apisix/ssl-protocol/) 与 [双向认证（mTLS）](/zh/docs/apisix/mtls/) 文档一起查看。如果你的线上环境在升级 OpenSSL 3.5 或对接老旧网络设备时遇到边界情况，欢迎直接到 [Apache APISIX GitHub 仓库](https://github.com/apache/apisix/issues) 提 issue 交流。
