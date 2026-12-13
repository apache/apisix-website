---
title: "用 OpenTelemetry 追踪 AI 网关的聊天请求"
description: "用 Prometheus 找出 AI 网关中延迟升高的路由，再用 OpenTelemetry 和 Jaeger 追踪经过 APISIX 的聊天请求。"
keywords:
  - AI 网关
  - Apache APISIX
  - OpenTelemetry
  - Prometheus
  - Jaeger
tags: [Ecosystem]
image: /img/ai-gateway/jaeger-chat.png
imageAlt: "Jaeger 中的网关 span 显示路由为 chat，服务 ID 为 local-ai，上游返回 HTTP 200"
---

聊天响应变慢时，先用 Prometheus 找出 AI 网关中延迟升高的路由和时间段，再到 Jaeger 查找这条路由的 OpenTelemetry span。要追踪一次新的请求，可以在调用 Apache APISIX 时指定 Trace ID。单凭 p95 曲线无法反推出具体是哪次请求慢。

<!--truncate-->

## 哪条聊天路由变慢了？

对于非流式请求，在 Prometheus 中用下面的 PromQL 查询 [APISIX 指标](/zh/docs/apisix/plugins/prometheus/)。将 `apisix-ai` 换成对应网关集群的抓取任务名。如果刚搭好实验环境，还没有流量，可以先完成后面两节。

```text
histogram_quantile(0.95,
  sum by (le, route_id, service_id) (
    rate(apisix_llm_latency_bucket{
      job="apisix-ai", type="total", request_type="ai_chat"
    }[5m])
  )
)
```

查询按路由和服务分组，估算过去 5 分钟内收到上游完整响应所需时间的第 95 百分位数，单位为毫秒。分析时，选择流量稳定且经过多次抓取的时间段。一次请求足以验证追踪链路，但样本太少，无法据此判断尾延迟。

假设路由 `chat` 和服务 `local-ai` 对应的曲线升高了。在 Jaeger 选择网关的服务名，设置相同的时间范围，在 **Tags** 中输入 `apisix.route_id=chat`，查看耗时较长的 span 及其响应状态码。如果当时没有采样，可在下文配置了 `always_on` 的隔离路由上复现请求，查看新生成的追踪记录。

## 如何在聊天路由上启用追踪？

在隔离网络中使用[文件驱动的 APISIX 独立模式](/zh/docs/apisix/deployment-modes/)。在 `conf/config.yaml` 中将 `deployment.role` 设为 `data_plane`，将 `deployment.role_data_plane.config_provider` 设为 `yaml`。本例使用兼容 OpenAI 接口的本地模型和提供 OTLP/HTTP 接收端的 [Jaeger](https://www.jaegertracing.io/docs/1.76/getting-started/)。实验环境未配置鉴权，请勿对公网开放。

1. 在 `conf/config.yaml` 的完整 `plugins` 列表中加入默认未加载的 [`opentelemetry`](/zh/docs/apisix/plugins/opentelemetry/)。保留 [`ai-proxy`](/zh/docs/apisix/plugins/ai-proxy/)、`prometheus` 及其他已有插件。
2. 让 Prometheus 通过名为 `apisix-ai` 的任务抓取 `/apisix/prometheus/metrics`。指标端点默认监听 `127.0.0.1:9091`。跨容器抓取时，将 `plugin_attr.prometheus.export_addr.ip` 设为可达的内网地址，只允许抓取端访问。修改静态配置后，重新加载 APISIX，确认目标的 `up{job="apisix-ai"}` 值为 1。
3. 在隔离环境中使用下面的 `conf/apisix.yaml`。将 `jaeger:4318` 和模型接口换成 APISIX 能访问的地址。这里的 `host.docker.internal` 指向在 19782 端口提供模型服务的宿主机。如果模型别名不同，需同时修改路由和后面的请求体。保留最后一行的 `#END`。

```yaml
plugin_metadata:
  - id: opentelemetry
    resource:
      service.name: apisix-ai
    collector:
      address: "jaeger:4318"
    batch_span_processor:
      max_export_batch_size: 1
services:
  - id: local-ai
    name: local-inference
    plugins:
      prometheus:
        prefer_name: false
routes:
  - id: chat
    name: chat-completions
    uri: /v1/chat/completions
    methods: [POST]
    service_id: local-ai
    plugins:
      opentelemetry:
        sampler:
          name: always_on
      ai-proxy:
        provider: openai
        auth: {}
        options:
          model: smollm2-135m
        override:
          endpoint: http://host.docker.internal:19782/v1/chat/completions
#END
```

插件元数据中的 `apisix-ai` 是网关在 Jaeger 中的服务名。路由绑定的 APISIX 服务 ID 是 `local-ai`。设置 `prefer_name: false` 时，HTTP 和 LLM 指标都使用 ID。改成 `true` 后，LLM 直方图的 `route_id` 和 `service_id` 标签也可能显示名称。在 Jaeger 中仍要用实际的路由 ID。

## 如何在 Jaeger 中找到一次请求？

用 curl 和 OpenSSL 运行以下命令，按需修改本地网关端口。每次执行都会生成新的 [W3C Trace ID 和父 span ID](https://www.w3.org/TR/trace-context/#traceparent-header)。复制终端输出的 32 位十六进制 Trace ID。

```bash
trace_id=$(openssl rand -hex 16)
parent_id=$(openssl rand -hex 8)
printf 'Trace ID: %s\n' "$trace_id"
curl -sS --max-time 60 -i \
  -H "traceparent: 00-${trace_id}-${parent_id}-01" \
  -H 'Content-Type: application/json' \
  --data '{
    "model": "smollm2-135m",
    "messages": [{"role": "user", "content": "Name a fruit."}],
    "max_tokens": 16,
    "temperature": 0
  }' http://127.0.0.1:9080/v1/chat/completions
```

确认收到 HTTP 200 和聊天回复。等几秒钟，让 APISIX 导出 span，然后把 Trace ID 粘贴到 Jaeger 的 **Lookup by Trace ID** 搜索框中。点击 **POST /v1/chat/completions**，展开 **Tags**。

[查看路由 `chat`、服务 ID `local-ai` 的 Jaeger 追踪原图](/img/ai-gateway/jaeger-chat.png)

这次请求记录了一个网关服务端 span。curl 只传入父 span ID，没有导出客户端 span，因此 Jaeger 可能会提示父 span ID 无效。为客户端接入追踪后，可以同时导出父 span。

## 如何在 Prometheus 核对这条路由？

分别执行下面两条查询，等两者都返回样本后记下结果。使用新的 Trace ID 再发一次请求，等待 APISIX 刷新指标、Prometheus 再次抓取，然后重新查询。APISIX 默认每 15 秒刷新一次指标。本例将刷新间隔设为 1 秒，Prometheus 每 5 秒抓取一次。

```text
sum by (route, service, code, response_source) (
  apisix_http_status{job="apisix-ai", request_type="ai_chat",
    route="chat", service="local-ai"}
)
```

```text
sum(apisix_llm_latency_count{job="apisix-ai", request_type="ai_chat",
  route_id="chat", service_id="local-ai", type="total"})
```

在没有其他流量或重启的情况下，我们看到来源为 `upstream` 的 HTTP 200 计数和完整响应延迟样本数都从 2 增至 3。计数的变化可以验证指标采集是否生效，Trace ID 则用来定位这一次调用。

| HTTP 指标标签 | LLM 延迟标签 | Jaeger span 属性 | 示例值 |
| --- | --- | --- | --- |
| `route` | `route_id` | `apisix.route_id` | `chat` |
| `service` | `service_id` | `apisix.service_id` | `local-ai` |
| `code` | — | `http.response.status_code` | `200` |
| `response_source` | — | `apisix.response_source` | `upstream` |

## 指标与追踪记录对不上怎么办？

- **查不到追踪记录。** 等待导出后重试。确认 APISIX 能访问 4318 端口的 OTLP/HTTP 接收端，并检查插件元数据。路由采样器默认是 `always_off`。
- **有错误响应，却没有延迟样本。** 查看 HTTP 状态码计数。[LLM 延迟直方图](https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/prometheus/exporter.lua#L876-L900)会排除状态码大于或等于 400 的响应。
- **网关 span 耗时长，看不到模型内部耗时。** 网关 span 记录的是请求经过 APISIX 的耗时。要区分排队和推理耗时，还需为模型服务接入追踪。对于流式聊天，将直方图查询改为 `request_type="ai_stream"` 和 `type="ttft"`，即可查看收到首个响应数据块所需的时间。

测试结束后，恢复原有的采样和批量导出设置。不要把 Trace ID 放进 [Prometheus 标签](https://prometheus.io/docs/practices/naming/#labels)，否则每次请求都可能产生新的时间序列。[网关 span](https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/opentelemetry.lua#L397-L425) 的 `http.target` 可能包含查询参数，避免在 URL 中传递敏感信息。

本例使用 [APISIX 提交 03647e53](https://github.com/apache/apisix/commit/03647e53db3c5eb66b67f0ff3c7f076a40ee0aad)、Prometheus 3.5.0 和 Jaeger 1.76.0 验证。该提交的 OpenTelemetry 插件和 Prometheus 指标导出代码与 APISIX 3.21.0 的对应文件一致。
