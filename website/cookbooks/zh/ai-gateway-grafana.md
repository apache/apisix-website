---
title: 导入 AI 网关 Grafana 仪表盘并监控模型延迟
slug: ai-gateway-grafana
translation_of: ai-gateway-grafana
description: 为 APISIX AI 网关导入 Grafana 仪表盘，按路由查看流式请求的首个 Token 延迟、完整响应耗时、模型用量和缓存命中率，排查图表缺失问题。
difficulty: 中等
duration: 15 分钟
---

[下载 AI 网关 Grafana 仪表盘 JSON](https://raw.githubusercontent.com/apache/apisix-website/master/examples/ai-gateway-grafana/dashboard.json)，比较流式请求的首块数据延迟和上游响应总耗时。仪表盘使用 APISIX 3.21.0 导出的 Prometheus 指标，默认汇总所选数据源中所有路由 ID 非空的数据。

## 导入仪表盘并选择路由

1. [将 Grafana 接入 Prometheus](/zh/integrations/grafana/)，确认 AI 路由使用默认的 `apisix_` 前缀、默认标签和 `prefer_name: false` 导出指标。
2. 将上方链接的文件保存为 `dashboard.json`。在 Grafana 中选择 **Dashboards → New → Import dashboard**，[上传 JSON 文件](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/import-dashboards/)。
3. 选择采集 APISIX 指标的 Prometheus 数据源及目标文件夹，点击 **Import**。如果已有相同 UID 的仪表盘且希望保留两份，请先修改本次导入的 UID。
4. 通过该路由分别发送一次普通对话请求和一次流式请求。等待至少两轮采集，再重复发送这两类请求。选择相应的 **Route ID** 和覆盖请求的时间范围。Prometheus 需要先采集计数器的基线，才能计算变化速率。

<a href="/img/ai-gateway/grafana-dashboard.png"><img src="/img/ai-gateway/grafana-dashboard.png" alt="APISIX AI 网关仪表盘展示请求速率、流式延迟、模型 Token 用量和缓存结果" width="1480" height="1590" loading="lazy" /></a>

## 解读延迟和 Token 用量

| 面板 | 指标含义 |
|---|---|
| AI request rate | 每秒分类为 `ai_chat` 或 `ai_stream` 的响应数，包含错误响应。可按 HTTP 状态码查看明细。 |
| Streaming TTFT | APISIX 读到第一块上游响应数据所需的时间。对比 p50 和 p95，了解响应较慢的请求需要多等多久。 |
| Full response | 到上游响应读取结束时的总耗时，单位为毫秒。若首个 Token 延迟稳定而完整响应的 p95 上升，可以检查输出长度。 |
| Input / Output tokens | 按模型统计每秒输入和输出的 Token 数。提供商未返回用量时可能显示为零，缓存命中可能归入 **Unspecified**。 |

对于流式请求，APISIX [在解码第一块数据之前就记录 TTFT](https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/ai-providers/base.lua#L568-L673)。这一块可能只包含元数据，此时用户还看不到生成的文本。即使数据流在发送 HTTP 200 后中断，请求也可能计入响应总耗时。排查响应截断时，还需要核对模型服务是否发出了结束事件。

APISIX 仅在状态码小于 400 且首个 Token 耗时非零时[记录延迟](https://github.com/apache/apisix/blob/07446140f87b475330ab86f280b94eaf2aeda020/apisix/plugins/prometheus/exporter.lua#L876-L900)。Prometheus [根据直方图的桶估算分位数](https://prometheus.io/docs/prometheus/latest/querying/functions/#histogram_quantile)。两个 p95 的差值不能用来推算某个请求从首个 Token 到结束的耗时。

## 排查面板数据缺失

### 为什么请求成功但 TTFT 为空？

普通对话请求只贡献完整响应延迟。发送一次实际到达模型并返回 Token 的流式请求，在 Prometheus 中检查 `apisix_llm_latency_count{type="ttft",request_type="ai_stream"}`。

### 为什么缓存命中率为空？

命中率等于命中速率除以命中和未命中的速率之和。绕过缓存的请求不参与计算。没有观测到缓存查询时，图表会留空。[启用 AI 缓存](/zh/cookbooks/redis-ai-cache/)后，在有效期内重复发送符合缓存条件的提示词，查看命中和未命中两组数据。

### 为什么各面板的路由数据对不上？

HTTP 计数器使用 `route`，而大模型和缓存指标使用 `route_id`。请检查 `prefer_name`、禁用的标签和集群间是否复用了路由 ID。短请求还可能在两次活跃连接采样之间就已结束。

完成后可删除导入的仪表盘。只有在采集任务和路由插件专为本次练习创建且没有其他使用者时，才将它们移除。
