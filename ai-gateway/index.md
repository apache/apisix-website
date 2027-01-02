# Open Source AI Gateway for LLMs and Agents | Apache APISIX

Route LLM traffic and expose APIs as MCP tools with Apache APISIX AI Gateway. Reuse API authentication and monitoring, filter prompts and set token quotas.

Connect applications and agents to your APIs, LLMs and MCP tools. Route across models, guard prompts and set token limits with the same open-source gateway that already protects your services.

[Get started](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#examples)

[Explore capabilities](https://apisix.apache.org/ai-gateway/#features)

[120 Gateway plugins](https://apisix.apache.org/plugins/)

[13 AI & MCP plugins](https://apisix.apache.org/plugins/#AI)

[5 Model request formats](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#request-protocol-detection)

[Apache 2.0 Open-source license](https://www.apache.org/licenses/LICENSE-2.0)

[Model providers ↗](https://apisix.apache.org/ai-gateway/#providers)

[OpenAI](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#proxy-to-openai)

[Anthropic](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#proxy-to-anthropic)

[DeepSeek](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#proxy-to-deepseek)

[Azure OpenAI](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#proxy-to-azure-openai)

[Amazon Bedrock](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#proxy-to-amazon-bedrock)

Why Apache APISIX

## Bring AI to the gateway you already run.

### One identity, two kinds of limits

Give each application a token quota tied to its existing APISIX identity. Teams can share a model endpoint without sharing one allowance.

[See per-consumer quotas](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/#load-balance-and-rate-limit-by-consumers)

### From an OpenAPI operation to a tool

Publish operations from a trusted OpenAPI document. APISIX runs the MCP server and applies authentication and rate limits to the route before tools are called.

[Explore OpenAPI to MCP](https://apisix.apache.org/docs/apisix/plugins/openapi-to-mcp/#serve-an-api-over-streamable-http)

### Follow a slow chat request

Use Prometheus for HTTP latency, token counts and time to first token on streams. When a route slows down, inspect sampled requests in Jaeger.

[Follow the tracing example](https://apisix.apache.org/blog/2026/12/13/ai-gateway-opentelemetry-tracing/)

### One endpoint, two providers

OpenAI reports 31 tokens after the first request completes. This exceeds the 10-token quota in the APISIX example.

With quota fallback enabled, APISIX sends the next request in that 60-second window to DeepSeek. The application keeps the same endpoint.

[View the quota example](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/#configure-instance-priority-and-rate-limiting)

AI capabilities

## Choose what each route needs.

Combine model routing, security and observability on the same route. Explore a capability or [choose a plugin by task](https://apisix.apache.org/ai-gateway/#plugin-reference).

### Route by intent Send similar prompts to the model that fits the task.

Use weighted round robin or consistent hashing, or configure semantic routing from prompt similarity to per-instance examples.

[Multi-LLM load balancing](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/)

### Keep requests moving Retry selected failures with a backup provider.

Configure bounded retries and fallback strategies for selected upstream failures without changing application endpoints.

[Retry and fallback](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/)

### Control token usage Give each consumer a limit, even across nodes.

Track provider-reported token usage with local or Redis-backed counters, then reject subsequent requests after the configured quota is consumed.

[Token rate limiting](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/)

### Filter prompts Check input before it reaches the model.

Apply allow and deny patterns with Prompt Guard, and compose separate plugins for templates, decoration, or moderation.

[Prompt and content controls](https://apisix.apache.org/docs/apisix/plugins/ai-prompt-guard/)

### Reuse answers Serve repeat questions from a Redis cache.

With ai-proxy or ai-proxy-multi, cache completed LLM responses using Redis-backed exact matching and optional semantic matching.

[AI response caching](https://apisix.apache.org/docs/apisix/plugins/ai-cache/)

### Connect agent tools Expose existing endpoints to MCP clients.

APISIX serves MCP in the gateway process. Authentication and rate limits apply to the route. Group operations by access policy so each tool gets the intended protection.

[OpenAPI → MCP](https://apisix.apache.org/docs/apisix/plugins/openapi-to-mcp/)

### Ground answers in your data Add context from your knowledge base with Azure AI Search.

Retrieve relevant passages with Azure AI Search and add them to the request sent to Azure OpenAI.

[AI RAG](https://apisix.apache.org/docs/apisix/plugins/ai-rag/)

### Inspect content Scan prompts and model responses with Lakera Guard.

Pair ai-proxy or ai-proxy-multi with the Lakera Guard v2 API to inspect requests, responses or both.

[Lakera Guard integration](https://apisix.apache.org/docs/apisix/plugins/ai-lakera-guard/)

### See model usage Track token usage and latency by model.

Record model, latency, token usage, and time-to-first-token summaries when AI proxy logging is enabled.

[Token observability](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/)

## Which AI plugin do I need?

- Task · APISIX plugin · How it works

- Connect a model · [ai-proxy](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/) · Proxy requests to OpenAI, Anthropic or an OpenAI-compatible endpoint. [Try LocalAI](https://apisix.apache.org/cookbooks/localai-chat-completions/)

- Route across models · [ai-proxy-multi](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/) · Balance requests across instances or select a model by prompt similarity.

- Set a token budget · [ai-rate-limiting](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/) · Count tokens reported by the provider and reject new requests once the quota is spent. [Share a quota with Redis](https://apisix.apache.org/cookbooks/redis-shared-token-quota/)

- Add retrieval context · [ai-rag](https://apisix.apache.org/docs/apisix/plugins/ai-rag/) · Enrich Azure OpenAI requests with results from Azure AI Search.

- Filter prompts · [ai-prompt-guard](https://apisix.apache.org/docs/apisix/plugins/ai-prompt-guard/) · Allow or block prompts that match a regular expression.

- Reuse responses · [ai-cache](https://apisix.apache.org/docs/apisix/plugins/ai-cache/) · Cache responses in Redis for exact matches or enable semantic matching. [Configure caching](https://apisix.apache.org/cookbooks/redis-ai-cache/)

- Scan requests and responses · [ai-lakera-guard](https://apisix.apache.org/docs/apisix/plugins/ai-lakera-guard/) · Check prompts and model output with the Lakera Guard v2 API.

[Explore all 13 AI and MCP plugins](https://apisix.apache.org/plugins/#AI)

Self-hosted · Apache 2.0

## Run APISIX where your APIs live.

Choose how to manage configuration and where to run the gateway. Keep control of your deployment as your AI workloads grow.

[Standalone Load routes and AI policies from local files without running etcd.](https://apisix.apache.org/docs/apisix/deployment-modes/#standalone)

[Separate control and traffic Manage configuration on a control plane while data planes serve requests.](https://apisix.apache.org/docs/apisix/deployment-modes/#decoupled)

[Kubernetes Use the APISIX Ingress Controller with Ingress or Gateway API resources.](https://apisix.apache.org/docs/ingress-controller/overview/)

Tencent Cloud used APISIX on Kubernetes to handle HTTP, gRPC and WebSocket traffic for its TI-ONE machine learning platform.

[Read the 2021 infrastructure story](https://apisix.apache.org/blog/2021/09/16/tencent-cloud/)

Learn more

## Frequently asked questions

### How is an AI gateway different from an API gateway?

An API gateway routes and protects requests to services. An AI gateway adds model-specific operations such as choosing a provider, checking prompts and counting tokens. APISIX handles both using [plugins](https://apisix.apache.org/plugins/#AI).

### Which LLM providers can I connect?

The [ai-proxy documentation](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/) lists OpenAI, DeepSeek, Azure, Anthropic, OpenRouter, Gemini, Vertex AI, Amazon Bedrock and other compatible endpoints. Match each provider to its request format.

### When should I use ai-proxy-multi?

Use [ai-proxy-multi](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/) to distribute requests across multiple instances. Choose a routing algorithm with the retry, fallback and health check behavior your service needs.

### Can several gateways share a token quota?

Yes. Local counters are separate on each node. Configure a shared [Redis counter](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/#share-rate-limiting-counters-across-nodes-with-redis) for a quota across nodes.

### What happens to token limits if Redis goes offline?

[ai-rate-limiting](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/) blocks requests by default if it cannot reach the Redis counter. Setting allow_degradation to true lets requests through without enforcing that quota until Redis recovers.

### How do I limit the duration of an LLM stream?

In [ai-proxy](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/), timeout applies to each connection, send or read operation. Set max_stream_duration_ms to cap the entire stream. If APISIX closes it before the final event, treat the response as incomplete.

### Can I track token usage without logging prompts?

In [ai-proxy](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/), enable logging.summaries for model, duration and token counts. Keep logging.payloads off to omit request and response bodies from the plugin’s access log fields. Review error logs and other loggers separately.

### What is an AI gateway?

AI Gateway explained

An AI gateway is a traffic control layer between applications and model providers. It gives teams one place to apply provider access, routing, usage limits, prompt processing, and telemetry to model requests.

APISIX handles model routing, token limits and telemetry at the gateway. Application teams control user permissions, select tools, orchestrate agent workflows and evaluate model quality.

[Understand how AI gateways work](https://apisix.apache.org/blog/2025/03/06/what-is-an-ai-gateway/)

[Compare AI gateways and API gateways](https://apisix.apache.org/blog/2025/03/21/ai-gateway-vs-api-gateway-differences-explained/)

### Manage API and AI traffic together

One gateway, two workloads

Keep the routing, security, observability, and operations model your teams already use while adding LLM traffic.

Apache APISIX

### Open-source deployment control

Run the Apache 2.0-licensed gateway in infrastructure you control and extend it through its open plugin model.

100+

### Gateway capabilities

Authentication, traffic control, observability, serverless, and AI plugins.

### Open AI plugin ecosystem

Combine AI plugins for provider access, routing, token controls, retrieval augmentation, prompt processing, moderation, and gateway logging.

### A control point between applications and models

Architecture

### Connect cloud and self-hosted models

Provider choice

Connect providers such as OpenAI, DeepSeek and Anthropic with AI Proxy. Add hosted or self-managed models through OpenAI-compatible endpoints and choose a provider for each route.

[See the AI Gateway capabilities](https://apisix.apache.org/blog/2025/02/24/apisix-ai-gateway-features/)

[What is an AI gateway?](https://apisix.apache.org/blog/2025/03/06/what-is-an-ai-gateway/)

[Read the AI Gateway learning guide](https://apisix.apache.org/learning-center/mcp-protocol-ai-gateway/)

[Explore the AI proxy plugin docs](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/)

[Monitor AI Gateway routes with Grafana](https://apisix.apache.org/cookbooks/ai-gateway-grafana/)

### How do I limit token usage?

Add ai-rate-limiting to a route with an AI proxy. This example uses a local counter with a 1,000-token budget per 60 seconds. The request that crosses the limit can finish. Subsequent requests receive HTTP 429.

[See the full plugin configuration](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/)

```
{
  "ai-rate-limiting": {
    "limit": 1000,
    "time_window": 60,
    "limit_strategy": "total_tokens",
    "rejected_code": 429
  }
}
```

## Put your first model behind APISIX.

[Connect a model](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#proxy-to-openai)

[View on GitHub ↗](https://github.com/apache/apisix)
