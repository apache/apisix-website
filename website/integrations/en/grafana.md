---
title: AI Gateway metrics in Grafana and Prometheus
slug: grafana
description: Connect Grafana to Prometheus to monitor Apache APISIX AI Gateway routes. Check the metrics endpoint, scrape interval and route labels before importing panels.
category: observability
method: Prometheus data source
verification: documented
owner: Apache APISIX community
apisix_version: 3.21.0
external_version: Grafana 12.2.0, Prometheus 3.5.0
protocols:
  - HTTP
  - PromQL
reviewed_at: "2026-12-13"
evidence_url: https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/cli/config.lua#L358-L366
---

Grafana queries Prometheus for AI Gateway metrics. On APISIX 3.21.0, the [Prometheus plugin](/docs/apisix/plugins/prometheus/) exposes metrics at `127.0.0.1:9091/apisix/prometheus/metrics` by default. Enable the plugin on the routes you want to monitor. Only the collector needs network access to this endpoint.

## Connect Prometheus to APISIX

Start with a working [AI proxy route](/docs/apisix/plugins/ai-proxy/). Add `"prometheus": {"prefer_name": false}` to its existing `plugins` object. Keep the default metric prefix and labels.

Add this job under `scrape_configs` in [prometheus.yml](https://prometheus.io/docs/prometheus/latest/configuration/configuration/#scrape_config) when Prometheus and APISIX share a network namespace.

```yaml
scrape_configs:
  - job_name: apisix-ai
    scrape_interval: 15s
    metrics_path: /apisix/prometheus/metrics
    static_configs:
      - targets: ['127.0.0.1:9091']
```

For separate hosts or containers, bind `plugin_attr.prometheus.export_addr.ip` to a private interface reachable from Prometheus, restrict access to the collector, and replace the target address. Metrics can reveal model names, consumers and internal addresses.

Reload Prometheus. Confirm that `up{job="apisix-ai"}` returns `1` for each target. Send a chat request through APISIX, then check that `apisix_llm_prompt_tokens{job="apisix-ai"}` contains your route ID after the next export and scrape.

## Check the Grafana data source

In Grafana, [add a Prometheus data source](https://grafana.com/docs/grafana/latest/datasources/prometheus/configure/). Enter the Prometheus server URL reachable from Grafana, set **Scrape interval** to match the job (15 seconds here) and select **Save & test**. Run the same queries in Explore.

The dashboard combines matching route IDs across the data source. If two clusters reuse an ID, use separate data sources or add the same cluster label filter to the variable and all panel queries. Keep credentials in the data source settings.
