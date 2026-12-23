---
title: Grafana 和 Prometheus 监控 AI 网关指标
slug: grafana
translation_of: grafana
description: 将 Grafana 接入 Prometheus，监控 APISIX AI 网关。导入仪表盘前，检查指标端点、采集间隔和路由标签，避免混淆多个集群的数据。
method: Prometheus 数据源
---

Grafana 通过 Prometheus 查询 AI 网关指标。APISIX 3.21.0 的 [Prometheus 插件](/zh/docs/apisix/plugins/prometheus/)默认在 `127.0.0.1:9091/apisix/prometheus/metrics` 提供指标。请在需要监控的路由上启用插件，并仅允许采集器访问该端点。

## 让 Prometheus 采集 APISIX 指标

在现有的 [AI 代理路由](/zh/docs/apisix/plugins/ai-proxy/)的 `plugins` 对象中添加 `"prometheus": {"prefer_name": false}`，保留默认的指标前缀和标签。

如果 Prometheus 和 APISIX 共享网络命名空间，在 [prometheus.yml](https://prometheus.io/docs/prometheus/latest/configuration/configuration/#scrape_config) 的 `scrape_configs` 下添加以下任务。

```yaml
scrape_configs:
  - job_name: apisix-ai
    scrape_interval: 15s
    metrics_path: /apisix/prometheus/metrics
    static_configs:
      - targets: ['127.0.0.1:9091']
```

如果两者位于不同主机或容器，将 `plugin_attr.prometheus.export_addr.ip` 设为 Prometheus 可达的内网地址，相应修改采集目标，并限制为仅采集器可访问。指标可能包含模型名、消费者和内部地址。

重新加载 Prometheus 配置。查询 `up{job="apisix-ai"}`，每个目标的值都应为 `1`。通过 APISIX 发送一次对话请求，等指标导出并完成采集后，检查 `apisix_llm_prompt_tokens{job="apisix-ai"}` 是否包含对应路由 ID。

## 检查 Grafana 数据源

在 Grafana 中[添加 Prometheus 数据源](https://grafana.com/docs/grafana/latest/datasources/prometheus/configure/)，填写 Grafana 可访问的 Prometheus 服务地址。将 **Scrape interval** 设为与采集任务相同的值（此处为 15 秒），选择 **Save & test**，在 Explore 中重复上述查询。

仪表盘会合并同一数据源里路由 ID 相同的指标。若多个集群复用 ID，请分开配置数据源，或在变量和所有面板查询中加入相同的集群标签筛选条件。访问凭据应保存在数据源设置中。
