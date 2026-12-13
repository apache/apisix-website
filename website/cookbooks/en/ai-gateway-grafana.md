---
title: Import the AI Gateway Grafana dashboard
slug: ai-gateway-grafana
description: Import a Grafana dashboard for Apache APISIX AI Gateway. Track streaming time to first token, full response latency, token usage and cache hits by route.
category: reliability
verification: documented
owner: Apache APISIX community
difficulty: Intermediate
duration: 15 minutes
apisix_version: 3.21.0
external_version: Grafana 12.2.0, Prometheus 3.5.0
integrations:
  - grafana
plugins:
  - prometheus
  - ai-proxy
  - ai-cache
reviewed_at: "2026-12-13"
evidence_url: https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/prometheus/exporter.lua#L876-L926
---

[Download the AI Gateway Grafana dashboard JSON](https://raw.githubusercontent.com/apache/apisix-website/master/examples/ai-gateway-grafana/dashboard.json) to compare time to first token with full upstream response time. The dashboard uses APISIX 3.21.0 Prometheus metrics. By default it combines all nonempty route IDs in the selected data source.

## Import the dashboard and select a route

1. [Connect Grafana to Prometheus](/integrations/grafana/) and check that your AI route exports metrics with the default `apisix_` prefix, default labels and `prefer_name: false`.
2. Save the linked file as `dashboard.json`. In Grafana, open **Dashboards → New → Import dashboard** and [upload the JSON file](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/import-dashboards/).
3. Select the Prometheus data source that scrapes APISIX, choose a folder and click **Import**. If the dashboard UID already exists, change it before importing to keep both copies.
4. Send a chat request and a streaming request through the route. Wait for at least two scrapes and repeat both requests. Choose your **Route ID** and a time range covering the requests. A counter needs a baseline before Prometheus can calculate its rate.

<a href="/img/ai-gateway/grafana-dashboard.png"><img src="/img/ai-gateway/grafana-dashboard.png" alt="APISIX AI Gateway dashboard showing request rates, streaming latency, model token usage and cache outcomes" width="1480" height="1590" loading="lazy" /></a>

## Read the latency and token panels

| Panel | What it measures |
|---|---|
| AI request rate | Responses per second classified as `ai_chat` or `ai_stream`, including errors. Check the HTTP status chart for the breakdown. |
| Streaming TTFT | Time until APISIX reads the first upstream body chunk. Compare p50 with p95 to see how much longer slower requests take to start. |
| Full response | Elapsed time until the upstream read ends, in milliseconds. A stable TTFT and rising full response p95 can be a reason to check response lengths. |
| Input and output tokens | Prompt and completion tokens per second by model. A provider that omits usage can leave these at zero. Cache hits can appear under **Unspecified**. |

For streams, APISIX [records TTFT before decoding the first chunk](https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/ai-providers/base.lua#L568-L673). That chunk can contain metadata before any text appears. A stream interrupted after HTTP 200 can still contribute to full response latency. Check the provider’s completion event separately when diagnosing truncated responses.

APISIX [records latency](https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/prometheus/exporter.lua#L876-L900) only when the status code is below 400 and APISIX has recorded upstream timing. Prometheus [estimates percentiles from histogram buckets](https://prometheus.io/docs/prometheus/latest/querying/functions/#histogram_quantile). Subtracting two p95 values cannot tell you how long an individual stream took after its first token.

## Troubleshoot missing data

### Why is TTFT empty when requests succeed?

Regular chat requests only contribute to full response latency. Send a streaming request that reaches the model and returns tokens. Check for `apisix_llm_latency_count{type="ttft",request_type="ai_stream"}` in Prometheus.

### Why is cache hit ratio blank?

The ratio is the hit rate divided by the combined hit and miss rates. Bypasses do not count. Without measured lookups the graph shows a gap. With [AI caching enabled](/cookbooks/redis-ai-cache/), repeat an eligible prompt within its TTL and check the hit and miss series.

### Why do route panels disagree?

The HTTP counter uses `route`, while LLM and cache metrics use `route_id`. Check `prefer_name`, disabled labels and whether multiple clusters reuse an ID. Short requests can also finish between samples of the active connection gauge.

To remove this example, delete the imported dashboard. Remove the scrape job and route plugin only if you created them for this exercise and no other consumers depend on them.
