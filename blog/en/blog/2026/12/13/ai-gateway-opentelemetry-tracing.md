---
title: "AI Gateway Tracing with OpenTelemetry"
description: "Trace an AI Gateway request in Apache APISIX. Use Prometheus to find a slow chat route, then look up one request in Jaeger with a W3C trace ID."
keywords:
  - AI Gateway
  - Apache APISIX
  - OpenTelemetry
  - Prometheus
  - Jaeger
tags: [Ecosystem]
image: /img/ai-gateway/jaeger-chat.png
imageAlt: "Jaeger span for the chat route and local-ai service ID showing an upstream HTTP 200 response"
---

When chat latency rises, use Prometheus to find the affected AI Gateway route and time window. Search Jaeger for OpenTelemetry spans on that route. To follow one new request through Apache APISIX, send a known trace ID. A p95 chart alone cannot tell you which request was slow.

<!--truncate-->

## Which chat route got slower?

For non-streaming requests, run this PromQL query against the [APISIX Prometheus metrics](/docs/apisix/plugins/prometheus/). Replace `apisix-ai` with the scrape job for one gateway deployment. If you are starting with an empty lab, run the next two sections first.

```text
histogram_quantile(0.95,
  sum by (le, route_id, service_id) (
    rate(apisix_llm_latency_bucket{
      job="apisix-ai", type="total", request_type="ai_chat"
    }[5m])
  )
)
```

The result estimates the 95th percentile of full upstream response time in milliseconds for each route and service over five minutes. Use a window with steady traffic and multiple scrapes. A single request is enough to verify trace delivery but gives you too little data to characterize tail latency.

Suppose the line for `chat` and `local-ai` rises. In Jaeger, choose the gateway service, set the same time range and filter on the tag `apisix.route_id=chat`. Look for long spans and check their status codes. If sampling skipped the original request, reproduce it on the isolated route below with `always_on` sampling.

## How do I enable tracing on a chat route?

Use [file-driven standalone mode](/docs/apisix/deployment-modes/). In `conf/config.yaml`, set `deployment.role` to `data_plane` and `deployment.role_data_plane.config_provider` to `yaml`. This example uses a local OpenAI-compatible model and [Jaeger](https://www.jaegertracing.io/docs/1.76/getting-started/) with an OTLP/HTTP receiver. Keep this unauthenticated lab off public networks.

1. In `conf/config.yaml`, add [`opentelemetry`](/docs/apisix/plugins/opentelemetry/) to the complete `plugins` list. Keep the existing plugins, including [`ai-proxy`](/docs/apisix/plugins/ai-proxy/) and `prometheus`. The tracing plugin is disabled by default.
2. Have Prometheus scrape `/apisix/prometheus/metrics` under the job name `apisix-ai`. The exporter listens on `127.0.0.1:9091` by default. For separate containers, set `plugin_attr.prometheus.export_addr.ip` to a reachable private address and restrict access to the scraper. Reload APISIX after changing the static configuration. Check that `up{job="apisix-ai"}` is 1 for your target.
3. Use the following `conf/apisix.yaml` in the isolated lab. Replace `jaeger:4318` and the model endpoint with addresses reachable from APISIX. Here `host.docker.internal` resolves to the host running the model on port 19782. Change the model alias in both the route and the request if needed. Keep `#END` on the last line.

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

The plugin metadata gives the gateway the Jaeger service name `apisix-ai`. The APISIX Service ID `local-ai` identifies the service behind the route. With `prefer_name: false`, both HTTP and LLM metrics use IDs. With `true`, even `route_id` and `service_id` in the LLM histogram can hold names. Use the actual route ID in Jaeger.

## How do I find one request in Jaeger?

Run this command with curl and OpenSSL. Adjust the local gateway port if needed. It generates a new [W3C trace ID and parent ID](https://www.w3.org/TR/trace-context/#traceparent-header) for each request. Keep the printed 32-character trace ID.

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

Check for HTTP 200 and a chat response. Give APISIX a few seconds to export the span, then paste the trace ID into **Lookup by Trace ID** in Jaeger. Open **POST /v1/chat/completions** and expand **Tags**.

[View the full-size Jaeger trace for route `chat` and service ID `local-ai`](/img/ai-gateway/jaeger-chat.png)

In this run the gateway recorded one server span. Curl supplied the parent ID without exporting a client span, so Jaeger may warn about an invalid parent span ID. An instrumented client can export that parent.

## How do I check the same route in Prometheus?

Run each query separately. Wait until both return a sample before recording the values. Send one more request with a fresh trace ID, then wait for the exporter to refresh and Prometheus to scrape again. APISIX refreshes metrics every 15 seconds by default. We used a one-second refresh and a five-second scrape interval.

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

With no other traffic or restarts, the HTTP 200 series from `upstream` and the total latency sample count each rose from 2 to 3 in our lab. Use the change in the counters to verify collection. Use the trace ID to identify the request.

| HTTP metric label | LLM latency label | Jaeger span tag | Example value |
| --- | --- | --- | --- |
| `route` | `route_id` | `apisix.route_id` | `chat` |
| `service` | `service_id` | `apisix.service_id` | `local-ai` |
| `code` | — | `http.response.status_code` | `200` |
| `response_source` | — | `apisix.response_source` | `upstream` |

## What if the signals disagree?

- **Missing trace.** Retry the lookup after export. Check that APISIX can reach the OTLP/HTTP receiver on port 4318 and that the plugin metadata is present. The default route sampler is `always_off`.
- **Errors without latency samples.** Check the HTTP status counters. The [LLM latency histogram](https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/prometheus/exporter.lua#L876-L900) excludes responses with status 400 or higher.
- **Slow span with no model detail.** The gateway span covers the request at APISIX. To separate queueing from inference, instrument the model server as well. For streaming chat, use `request_type="ai_stream"` and `type="ttft"` in the histogram query to examine the time to the first response chunk.

After testing, restore your sampling policy and batch settings. Keep trace IDs out of [Prometheus labels](https://prometheus.io/docs/practices/naming/#labels) to avoid creating a series per request. Keep secrets out of URLs because the [gateway span](https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/opentelemetry.lua#L397-L425) can include the query string in `http.target`.

We ran this example on [APISIX commit 03647e53](https://github.com/apache/apisix/commit/03647e53db3c5eb66b67f0ff3c7f076a40ee0aad) with Prometheus 3.5.0 and Jaeger 1.76.0. The OpenTelemetry plugin and Prometheus exporter match the corresponding files in APISIX 3.21.0.
