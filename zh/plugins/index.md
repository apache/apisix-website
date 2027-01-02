# API 网关插件

Source: https://apisix.apache.org/zh/plugins/

探索 100+ Apache APISIX 插件，覆盖认证、安全、流量控制、可观测、Serverless 和 AI。

## 流量管理

### [limit-req](https://apisix.apache.org/zh/docs/apisix/plugins/limit-req/)

使用漏桶算法限制请求速率，平滑突发流量。

### [limit-conn](https://apisix.apache.org/zh/docs/apisix/plugins/limit-conn/)

限制并发请求数，对超出阈值的请求延迟处理或直接拒绝。

### [limit-count](https://apisix.apache.org/zh/docs/apisix/plugins/limit-count/)

按固定窗口或滑动窗口限制请求总数。

### [proxy-cache](https://apisix.apache.org/zh/docs/apisix/plugins/proxy-cache/)

在内存或磁盘上缓存上游响应。

### [request-validation](https://apisix.apache.org/zh/docs/apisix/plugins/request-validation/)

按 JSON Schema 校验请求头和请求体。

### [proxy-mirror](https://apisix.apache.org/zh/docs/apisix/plugins/proxy-mirror/)

将请求副本发送到指定上游，保留原有请求路径。

### [api-breaker](https://apisix.apache.org/zh/docs/apisix/plugins/api-breaker/)

当上游连续返回错误时，暂时熔断请求。

### [traffic-split](https://apisix.apache.org/zh/docs/apisix/plugins/traffic-split/)

按条件和权重在多个上游之间分流，支持灰度发布。

### [request-id](https://apisix.apache.org/zh/docs/apisix/plugins/request-id/)

为请求添加唯一标识，便于跨服务追踪。

### [proxy-control](https://apisix.apache.org/zh/docs/apisix/plugins/proxy-control/)

动态调整 NGINX 向上游转发请求的方式。

### [client-control](https://apisix.apache.org/zh/docs/apisix/plugins/client-control/)

按路由设置客户端请求体的大小上限。

### [traffic-label](https://apisix.apache.org/zh/docs/apisix/plugins/traffic-label/)

按匹配规则和权重设置请求头，为灰度流量打标签。

### [graphql-limit-count](https://apisix.apache.org/zh/docs/apisix/plugins/graphql-limit-count/)

根据 GraphQL 查询深度扣减配额，限制查询速率。

### [graphql-proxy-cache](https://apisix.apache.org/zh/docs/apisix/plugins/graphql-proxy-cache/)

缓存 GraphQL 查询结果，自动跳过包含写操作的请求。

### [oas-validator](https://apisix.apache.org/zh/docs/apisix/plugins/oas-validator/)

根据 OpenAPI 3.x 文档校验入站 HTTP 请求。

### [proxy-buffering](https://apisix.apache.org/zh/docs/apisix/plugins/proxy-buffering/)

按路由关闭响应缓冲，即时转发 SSE 等流式内容。

### [workflow](https://apisix.apache.org/zh/docs/apisix/plugins/workflow/)

按条件组合多个动作，处理不同类型的请求。

## 请求与响应转换

### [response-rewrite](https://apisix.apache.org/zh/docs/apisix/plugins/response-rewrite/)

修改响应状态码、响应头和响应体。

### [proxy-rewrite](https://apisix.apache.org/zh/docs/apisix/plugins/proxy-rewrite/)

重写发往上游的请求方法、路径和请求头。

### [grpc-transcode](https://apisix.apache.org/zh/docs/apisix/plugins/grpc-transcode/)

在 HTTP 与 gRPC 之间转换请求和响应。

### [grpc-web](https://apisix.apache.org/zh/docs/apisix/plugins/grpc-web/)

将浏览器的 gRPC-Web 请求转换为标准 gRPC 调用。

### [body-transformer](https://apisix.apache.org/zh/docs/apisix/plugins/body-transformer/)

使用模板转换请求体或响应体的格式。

### [degraphql](https://apisix.apache.org/zh/docs/apisix/plugins/degraphql/)

将 GraphQL 查询映射到 HTTP 接口。

### [exit-transformer](https://apisix.apache.org/zh/docs/apisix/plugins/exit-transformer/)

用 Lua 函数改写 APISIX 生成的错误响应。

### [fault-injection](https://apisix.apache.org/zh/docs/apisix/plugins/fault-injection/)

模拟请求延迟或错误，验证应用的容错能力。

### [mocking](https://apisix.apache.org/zh/docs/apisix/plugins/mocking/)

在网关直接返回自定义状态码、响应头和响应体。

### [error-page](https://apisix.apache.org/zh/docs/apisix/plugins/error-page/)

为网关生成的 HTTP 错误设置自定义错误页。

### [request-decompress](https://apisix.apache.org/zh/docs/apisix/plugins/request-decompress/)

在其他插件处理前解压 gzip 或 deflate 请求体。

### [attach-consumer-label](https://apisix.apache.org/zh/docs/apisix/plugins/attach-consumer-label/)

将已认证调用方的标签传递给上游服务。

## 认证

### [key-auth](https://apisix.apache.org/zh/docs/apisix/plugins/key-auth/)

用 API 密钥验证调用方身份。

### [jwt-auth](https://apisix.apache.org/zh/docs/apisix/plugins/jwt-auth/)

使用 JSON Web Token（JWT）验证请求身份。

### [basic-auth](https://apisix.apache.org/zh/docs/apisix/plugins/basic-auth/)

使用 HTTP Basic 认证校验用户名和密码。

### [authz-keycloak](https://apisix.apache.org/zh/docs/apisix/plugins/authz-keycloak/)

将访问权限判断交给 Keycloak 授权服务。

### [authz-casdoor](https://apisix.apache.org/zh/docs/apisix/plugins/authz-casdoor/)

接入 Casdoor，统一管理用户身份认证。

### [wolf-rbac](https://apisix.apache.org/zh/docs/apisix/plugins/wolf-rbac/)

使用 Wolf 按角色控制 API 访问权限。

### [openid-connect](https://apisix.apache.org/zh/docs/apisix/plugins/openid-connect/)

通过 OpenID Connect（OIDC）接入身份提供商。

### [cas-auth](https://apisix.apache.org/zh/docs/apisix/plugins/cas-auth/)

通过 CAS 2.0 身份提供商实现单点登录。

### [hmac-auth](https://apisix.apache.org/zh/docs/apisix/plugins/hmac-auth/)

验证请求的 HMAC 签名，检查消息完整性。

### [authz-casbin](https://apisix.apache.org/zh/docs/apisix/plugins/authz-casbin/)

通过 Lua Casbin 应用多种访问控制模型。

### [ldap-auth](https://apisix.apache.org/zh/docs/apisix/plugins/ldap-auth/)

通过 LDAP 目录验证用户身份。

### [jwe-decrypt](https://apisix.apache.org/zh/docs/apisix/plugins/jwe-decrypt/)

解密请求头中的 JSON Web Encryption（JWE）令牌。

### [multi-auth](https://apisix.apache.org/zh/docs/apisix/plugins/multi-auth/)

让使用不同认证方式的调用方共享路由或服务。

### [opa](https://apisix.apache.org/zh/docs/apisix/plugins/opa/)

使用 Open Policy Agent（OPA）集中执行授权策略。

### [forward-auth](https://apisix.apache.org/zh/docs/apisix/plugins/forward-auth/)

调用外部授权服务，按返回结果决定是否放行。

### [dingtalk-auth](https://apisix.apache.org/zh/docs/apisix/plugins/dingtalk-auth/)

通过钉钉 OAuth 2.0 授权流程验证用户身份。

### [feishu-auth](https://apisix.apache.org/zh/docs/apisix/plugins/feishu-auth/)

通过飞书 OAuth 2.0 授权流程验证用户身份。

### [ldap-auth-advanced](https://apisix.apache.org/zh/docs/apisix/plugins/ldap-auth-advanced/)

先在 LDAP 目录中查找用户，再绑定并验证身份。

### [saml-auth](https://apisix.apache.org/zh/docs/apisix/plugins/saml-auth/)

接入 SAML 2.0 身份提供商，为 API 路由启用单点登录。

## 安全

### [cors](https://apisix.apache.org/zh/docs/apisix/plugins/cors/)

为路由配置跨域资源共享（CORS）规则。

### [uri-blocker](https://apisix.apache.org/zh/docs/apisix/plugins/uri-blocker/)

拦截 URI 匹配指定规则的请求。

### [ip-restriction](https://apisix.apache.org/zh/docs/apisix/plugins/ip-restriction/)

按来源 IP 地址或网段允许或拒绝访问。

### [ua-restriction](https://apisix.apache.org/zh/docs/apisix/plugins/ua-restriction/)

根据 User-Agent 请求头限制客户端访问。

### [referer-restriction](https://apisix.apache.org/zh/docs/apisix/plugins/referer-restriction/)

根据 Referer 请求头中的来源域名控制访问。

### [consumer-restriction](https://apisix.apache.org/zh/docs/apisix/plugins/consumer-restriction/)

按调用方、调用方组、路由或服务限制访问。

### [csrf](https://apisix.apache.org/zh/docs/apisix/plugins/csrf/)

使用双重提交 Cookie 防范跨站请求伪造（CSRF）。

### [chaitin-waf](https://apisix.apache.org/zh/docs/apisix/plugins/chaitin-waf/)

接入长亭雷池 WAF，检测并拦截恶意请求。

### [public-api](https://apisix.apache.org/zh/docs/apisix/plugins/public-api/)

通过路由对外提供其他插件创建的内部接口。

### [acl](https://apisix.apache.org/zh/docs/apisix/plugins/acl/)

根据调用方标签或外部用户属性执行访问控制。

### [gm](https://apisix.apache.org/zh/docs/apisix/plugins/gm/)

在 TLS 连接中启用国密算法。

### [data-mask](https://apisix.apache.org/zh/docs/apisix/plugins/data-mask/)

在写入访问日志或发送到日志插件前对敏感字段脱敏。

## AI

### [ai-proxy](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy/)

通过统一接口访问大语言模型和嵌入模型。

### [ai-proxy-multi](https://apisix.apache.org/zh/docs/apisix/plugins/ai-proxy-multi/)

跨多个模型实例分配请求，支持重试、健康检查和故障转移。

### [ai-request-rewrite](https://apisix.apache.org/zh/docs/apisix/plugins/ai-request-rewrite/)

用大语言模型对发往上游的请求进行脱敏、增强或格式转换。

### [ai-rate-limiting](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rate-limiting/)

按时间窗口限制大模型请求的令牌用量。

### [ai-prompt-decorator](https://apisix.apache.org/zh/docs/apisix/plugins/ai-prompt-decorator/)

在用户提示词前后添加预设内容，为模型补充上下文。

### [ai-prompt-template](https://apisix.apache.org/zh/docs/apisix/plugins/ai-prompt-template/)

定义可复用的提示词模板，按请求填入变量。

### [ai-prompt-guard](https://apisix.apache.org/zh/docs/apisix/plugins/ai-prompt-guard/)

按允许和拒绝规则检查发往模型的提示词。

### [ai-aws-content-moderation](https://apisix.apache.org/zh/docs/apisix/plugins/ai-aws-content-moderation/)

通过 Amazon Comprehend 检测并拦截有害请求内容。

### [ai-aliyun-content-moderation](https://apisix.apache.org/zh/docs/apisix/plugins/ai-aliyun-content-moderation/)

通过阿里云内容审核检查模型请求和响应的风险等级。

### [ai-rag](https://apisix.apache.org/zh/docs/apisix/plugins/ai-rag/)

检索相关文档，为大模型请求补充知识库上下文。

### [openapi-to-mcp](https://apisix.apache.org/zh/docs/apisix/plugins/openapi-to-mcp/)

将 OpenAPI 操作转换为 MCP 工具，由网关直接提供服务。

### [ai-cache](https://apisix.apache.org/zh/docs/apisix/plugins/ai-cache/)

在 Redis 中缓存模型回复，复用相同提示词的结果。

### [ai-lakera-guard](https://apisix.apache.org/zh/docs/apisix/plugins/ai-lakera-guard/)

接入 Lakera Guard，检测提示词注入、越狱和敏感信息。

## 可观测性

### [zipkin](https://apisix.apache.org/zh/docs/apisix/plugins/zipkin/)

向 Zipkin 上报 API 请求的链路追踪数据。

### [skywalking](https://apisix.apache.org/zh/docs/apisix/plugins/skywalking/)

接入 Apache SkyWalking 追踪请求链路。

### [opentelemetry](https://apisix.apache.org/zh/docs/apisix/plugins/opentelemetry/)

通过 OTLP over HTTP 上报 OpenTelemetry 追踪数据。

### [prometheus](https://apisix.apache.org/zh/docs/apisix/plugins/prometheus/)

提供 Prometheus 可采集的请求量、延迟等网关指标。

### [node-status](https://apisix.apache.org/zh/docs/apisix/plugins/node-status/)

通过状态接口查看 APISIX 节点的请求处理情况。

### [datadog](https://apisix.apache.org/zh/docs/apisix/plugins/datadog/)

通过 DogStatsD 向 Datadog 批量发送网关指标。

### [http-logger](https://apisix.apache.org/zh/docs/apisix/plugins/http-logger/)

将请求和响应日志批量发送到 HTTP 或 HTTPS 服务。

### [skywalking-logger](https://apisix.apache.org/zh/docs/apisix/plugins/skywalking-logger/)

将请求和响应日志批量发送到 SkyWalking OAP。

### [tcp-logger](https://apisix.apache.org/zh/docs/apisix/plugins/tcp-logger/)

通过 TCP 将日志发送到指定服务器。

### [kafka-logger](https://apisix.apache.org/zh/docs/apisix/plugins/kafka-logger/)

将请求和响应日志批量写入 Apache Kafka。

### [rocketmq-logger](https://apisix.apache.org/zh/docs/apisix/plugins/rocketmq-logger/)

将请求和响应日志批量发送到 Apache RocketMQ。

### [udp-logger](https://apisix.apache.org/zh/docs/apisix/plugins/udp-logger/)

通过 UDP 将日志发送到指定服务器。

### [clickhouse-logger](https://apisix.apache.org/zh/docs/apisix/plugins/clickhouse-logger/)

将请求和响应日志批量写入 ClickHouse。

### [syslog](https://apisix.apache.org/zh/docs/apisix/plugins/syslog/)

将请求和响应日志发送到 Syslog 服务器。

### [log-rotate](https://apisix.apache.org/zh/docs/apisix/plugins/log-rotate/)

定期切分访问日志和错误日志。

### [error-log-logger](https://apisix.apache.org/zh/docs/apisix/plugins/error-log-logger/)

按日志级别筛选并批量发送 APISIX 错误日志。

### [sls-logger](https://apisix.apache.org/zh/docs/apisix/plugins/sls-logger/)

按 RFC 5424 格式向阿里云日志服务 SLS 发送日志。

### [google-cloud-logging](https://apisix.apache.org/zh/docs/apisix/plugins/google-cloud-logging/)

将请求和响应日志批量发送到 Google Cloud Logging。

### [splunk-hec-logging](https://apisix.apache.org/zh/docs/apisix/plugins/splunk-hec-logging/)

通过 Splunk HTTP Event Collector 批量发送请求和响应事件。

### [file-logger](https://apisix.apache.org/zh/docs/apisix/plugins/file-logger/)

将请求和响应日志写入指定文件。

### [loggly](https://apisix.apache.org/zh/docs/apisix/plugins/loggly/)

将日志发送到 SolarWinds Loggly 进行存储和分析。

### [loki-logger](https://apisix.apache.org/zh/docs/apisix/plugins/loki-logger/)

通过 HTTP 接口将请求和响应日志批量发送到 Grafana Loki。

### [elasticsearch-logger](https://apisix.apache.org/zh/docs/apisix/plugins/elasticsearch-logger/)

将请求和响应日志批量写入 Elasticsearch。

### [tencent-cloud-cls](https://apisix.apache.org/zh/docs/apisix/plugins/tencent-cloud-cls/)

将日志发送到腾讯云日志服务 CLS。

### [lago](https://apisix.apache.org/zh/docs/apisix/plugins/lago/)

向 Lago 上报用量和计费事件。

## Serverless

### [serverless](https://apisix.apache.org/zh/docs/apisix/plugins/serverless/)

在请求处理的指定阶段运行自定义 Lua 函数。

### [azure-functions](https://apisix.apache.org/zh/docs/apisix/plugins/azure-functions/)

通过网关调用 Azure Functions 函数。

### [openwhisk](https://apisix.apache.org/zh/docs/apisix/plugins/openwhisk/)

通过 API 路由触发 Apache OpenWhisk 操作。

### [aws-lambda](https://apisix.apache.org/zh/docs/apisix/plugins/aws-lambda/)

通过网关调用 AWS Lambda 函数。

### [openfunction](https://apisix.apache.org/zh/docs/apisix/plugins/openfunction/)

通过网关访问 OpenFunction 函数。

## 其他协议

### [dubbo-proxy](https://apisix.apache.org/zh/docs/apisix/plugins/dubbo-proxy/)

将 HTTP 请求代理到 Apache Dubbo 服务。

### [http-dubbo](https://apisix.apache.org/zh/docs/apisix/plugins/http-dubbo/)

在 HTTP 与 Dubbo 之间转换请求和响应。

### [mqtt-proxy](https://apisix.apache.org/zh/docs/apisix/plugins/mqtt-proxy/)

代理 MQTT 连接，并在多个 MQTT 服务器之间分配流量。

### [kafka-proxy](https://apisix.apache.org/zh/docs/apisix/plugins/kafka-proxy/)

为 Kafka 上游设置 SASL 认证等连接参数。

### [websocket-proxy](https://apisix.apache.org/zh/docs/apisix/plugins/websocket-proxy/)

为 WebSocket 路由分别设置客户端和上游的单帧大小上限。

## 通用

### [batch-requests](https://apisix.apache.org/zh/docs/apisix/plugins/batch-requests/)

将多个 API 调用合并为一个批量请求。

### [redirect](https://apisix.apache.org/zh/docs/apisix/plugins/redirect/)

将客户端请求重定向到指定地址。

### [echo](https://apisix.apache.org/zh/docs/apisix/plugins/echo/)

直接返回预设的响应内容，用于验证路由。

### [gzip](https://apisix.apache.org/zh/docs/apisix/plugins/gzip/)

使用 gzip 压缩 HTTP 响应。

### [brotli](https://apisix.apache.org/zh/docs/apisix/plugins/brotli/)

使用 Brotli 压缩 HTTP 响应。

### [real-ip](https://apisix.apache.org/zh/docs/apisix/plugins/real-ip/)

从请求头或查询参数中获取客户端的真实 IP。

### [server-info](https://apisix.apache.org/zh/docs/apisix/plugins/server-info/)

定期向 etcd 上报网关节点信息。

### [inspect](https://apisix.apache.org/zh/docs/apisix/plugins/inspect/)

在 Lua 代码的指定位置查看运行时上下文。

### [ext-plugin-pre-req](https://apisix.apache.org/zh/docs/apisix/plugins/ext-plugin-pre-req/)

在内置 Lua 插件执行前调用外部插件。

### [ext-plugin-post-req](https://apisix.apache.org/zh/docs/apisix/plugins/ext-plugin-post-req/)

在内置 Lua 插件执行后、转发上游前调用外部插件。

### [ext-plugin-post-resp](https://apisix.apache.org/zh/docs/apisix/plugins/ext-plugin-post-resp/)

在收到上游响应后调用外部插件。

### [ocsp-stapling](https://apisix.apache.org/zh/docs/apisix/plugins/ocsp-stapling/)

为 TLS 证书动态配置 OCSP 装订。
