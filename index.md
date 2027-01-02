# Apache APISIX - Open Source API Gateway & AI Gateway

Route, secure and monitor APIs and LLM traffic with Apache APISIX, an open source API gateway and AI gateway with 100+ plugins and Kubernetes support.

Update routes without restarting Apache APISIX. Use one gateway to authenticate API and AI traffic, limit requests to services and set token budgets for models.

[Get started](https://apisix.apache.org/docs/apisix/getting-started/README/)

[Browse 100+ plugins](https://apisix.apache.org/plugins/)

In a decoupled deployment, the APISIX control plane accepts configuration through the Admin API and stores it in etcd. Data plane nodes watch for changes and update routes without restarting. They apply plugins to requests from clients and AI agents, forward traffic to services and AI models, and provide metrics and traces.

[Decoupled deployment](https://apisix.apache.org/docs/apisix/deployment-modes/#decoupled)

[Kubernetes](https://apisix.apache.org/docs/apisix/discovery/kubernetes/)

[Prometheus](https://apisix.apache.org/docs/apisix/plugins/prometheus/)

[Grafana](https://apisix.apache.org/integrations/grafana/)

[Apache Kafka](https://apisix.apache.org/docs/apisix/plugins/kafka-logger/)

[Redis](https://apisix.apache.org/integrations/redis/)

[OpenTelemetry](https://apisix.apache.org/docs/apisix/plugins/opentelemetry/)

## What are you routing?

Choose a workload to see how APISIX routes an API request, limits token usage or connects a Kubernetes service.

### Route a request to a service

Requests to /get go to httpbin.org on port 80. Add more upstream nodes to distribute requests using round robin.

[Explore API Gateway](https://apisix.apache.org/api-gateway/)

[Create your first route](https://apisix.apache.org/docs/apisix/getting-started/README/#configure-your-first-route)

Route · JSON

```json
{
  "uri": "/get",
  "upstream": {
    "type": "roundrobin",
    "nodes": {
      "httpbin.org:80": 1
    }
  }
}
```

### Set a token budget

Add this plugin to an ai-proxy route. Each gateway node has a budget of 1,000 tokens per 60 seconds. Once the budget is spent, later requests receive HTTP 429 until the window resets.

[Explore AI Gateway](https://apisix.apache.org/ai-gateway/)

[See the full configuration](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/#apply-rate-limiting-with-ai-proxy)

Plugin excerpt · JSON

```json
{
  "ai-rate-limiting": {
    "limit": 1000,
    "time_window": 60,
    "limit_strategy": "total_tokens",
    "rejected_code": 429
  }
}
```

### Route traffic with HTTPRoute

Define the path and backend in a Kubernetes resource. The Ingress Controller translates those rules for APISIX.

[Explore Ingress Controller](https://apisix.apache.org/ingress-controller/)

HTTPRoute · rules excerpt

```yaml
rules:
  - matches:
      - path:
          type: PathPrefix
          value: /get
    backendRefs:
      - name: httpbin
        port: 80
```

## APISIX in production

[Flipkart — How Flipkart unified seller authentication and sessions across web and mobile](https://blog.flipkart.tech/unifying-the-gates-building-flipkarts-centralized-api-gateway-for-10x-scale-d2023feec352)

[Airwallex — How Airwallex routes sign-in requests to the region that holds each user’s data](https://apisix.apache.org/blog/2021/11/03/airwallex-usercase/)

[DataVisor — How DataVisor shifts traffic between Kubernetes clusters during upgrades](https://apisix.apache.org/blog/2023/12/19/datavisor-uses-apisix/)

[Tencent Games — How TiMi Studio Group deploys game gateways on Kubernetes with GitOps](https://apisix.apache.org/blog/2025/05/07/apisix-gateway-practice-in-tencent-timi/)

[HONOR — How HONOR reached 1 million QPS on one gateway cluster in Q4 2024](https://apisix.apache.org/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/)

[Lenovo — How Lenovo combined decentralized gateways with a shared developer portal](https://apisix.apache.org/blog/2023/06/02/lenovo-uses-apisix/)

AI Gateway

## The same gateway, now for your LLM traffic

Route requests to OpenAI, Anthropic and OpenAI-compatible endpoints. Reuse your API authentication and monitoring for model traffic.

AI apps & agents → Apache APISIX → OpenAI, Anthropic, AWS Bedrock, DeepSeek, Ollama, and more

[Multi-LLM proxy Connect cloud and self-hosted models through one gateway.](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/)

[LLM load balancing Distribute traffic across providers and models for throughput and resilience.](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/)

[Retry & fallback Choose which upstream failures trigger a retry or a switch to a backup model.](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/)

[Token rate limiting Set a token allowance for each consumer and track provider-reported usage.](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/#load-balance-and-rate-limit-by-consumers)

[Prompt security Check prompts against allow and deny patterns before forwarding them to the model.](https://apisix.apache.org/docs/apisix/plugins/ai-prompt-guard/)

[Prompt transformation Apply predefined prompt templates before requests reach the configured LLM provider.](https://apisix.apache.org/docs/apisix/plugins/ai-prompt-template/)

[Explore the AI Gateway →](https://apisix.apache.org/ai-gateway/)

Architecture

## How does APISIX update routes without a restart?

In a decoupled deployment, NGINX continues to handle connections while APISIX updates routing rules across the cluster.

- Submit a route change through the Admin API.

- The control plane writes the new configuration to etcd.

- Data plane nodes pick up the change and update routes in memory.

[Compare deployment modes](https://apisix.apache.org/docs/apisix/deployment-modes/)

[View the full architecture diagram (SVG)](https://apisix.apache.org/img/architecture.svg)

## What can you extend with APISIX plugins?

Authenticate requests on a route, set rate limits per consumer and trace calls to upstream services. Write custom plugins for your own policies.

### Explore the plugin catalog

Look up a plugin by name or filter by category to find configuration examples.

[Browse plugins →](https://apisix.apache.org/plugins/)

Evaluating open-source options? [Compare open source API gateways →](https://apisix.apache.org/learning-center/open-source-api-gateway-comparison/)

- 120 open-source plugins

- 13 AI plugins

- Apache Software Foundation Top-level project

Compare throughput and latency with the same hardware, plugins and traffic profile. [APISIX vs Kong performance testing ↗](https://apisix.apache.org/learning-center/apisix-vs-kong/#how-to-compare-performance)

## Integrates with your stack

Connect APISIX to your observability, security, service discovery, and AI tools through 100+ plugins.

[Prometheus](https://apisix.apache.org/docs/apisix/plugins/prometheus/)

[Grafana](https://apisix.apache.org/integrations/grafana/)

[Datadog](https://apisix.apache.org/docs/apisix/plugins/datadog/)

[OpenTelemetry](https://apisix.apache.org/docs/apisix/plugins/opentelemetry/)

[Apache SkyWalking](https://apisix.apache.org/docs/apisix/plugins/skywalking/)

[Zipkin](https://apisix.apache.org/docs/apisix/plugins/zipkin/)

[Elasticsearch](https://apisix.apache.org/docs/apisix/plugins/elasticsearch-logger/)

[ClickHouse](https://apisix.apache.org/docs/apisix/plugins/clickhouse-logger/)

[Google Cloud](https://apisix.apache.org/docs/apisix/plugins/google-cloud-logging/)

[Apache Kafka](https://apisix.apache.org/docs/apisix/plugins/kafka-logger/)

[gRPC](https://apisix.apache.org/docs/apisix/plugins/grpc-transcode/)

[Kubernetes](https://apisix.apache.org/docs/apisix/discovery/kubernetes/)

[Consul](https://apisix.apache.org/docs/apisix/discovery/consul/)

[NGINX](https://apisix.apache.org/docs/apisix/architecture-design/apisix/)

[Redis](https://apisix.apache.org/integrations/redis/)

[OpenID Connect](https://apisix.apache.org/docs/apisix/plugins/openid-connect/)

[Keycloak](https://apisix.apache.org/docs/apisix/plugins/authz-keycloak/)

[Casbin](https://apisix.apache.org/docs/apisix/plugins/authz-casbin/)

[HashiCorp Vault](https://apisix.apache.org/docs/apisix/terminology/secret/)

[OpenAI](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/)

[Anthropic](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/)

[AWS Bedrock](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/)

[DeepSeek](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/)

[Ollama](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/)

[Explore integrations →](https://apisix.apache.org/integrations/)

## API gateway capabilities

Performance

### Match routes quickly

APISIX uses a radix tree to match requests to routes. An etcd watch keeps routing rules in sync across gateway nodes.

[Route matching](https://apisix.apache.org/docs/apisix/router-radixtree/)

Security

### Control access to each API

Authenticate callers with API keys, JWTs or OpenID Connect. Use Keycloak for authorization and configure CORS for browser access.

[OpenID Connect](https://apisix.apache.org/docs/apisix/plugins/openid-connect/)

Extensibility

### Customize load balancing

Extend APISIX with custom plugins, match requests with your own routing logic and choose how to balance traffic across service instances.

[Upstreams](https://apisix.apache.org/docs/apisix/terminology/upstream/)

Traffic management

### Update routing rules as traffic flows

Adjust traffic weights and reload plugins while APISIX serves requests. Health checks and circuit breakers help protect upstream services.

[Traffic splitting](https://apisix.apache.org/docs/apisix/plugins/traffic-split/)

Multi-platform and protocol

### Connect different protocols

Apache APISIX can run on bare metal or Kubernetes, giving teams deployment flexibility across infrastructure environments. It supports HTTP-to-gRPC transcoding, WebSocket, gRPC, Dubbo, MQTT proxy, and ARM64.

[gRPC transcoding](https://apisix.apache.org/docs/apisix/plugins/grpc-transcode/)

## Get started with Apache APISIX

[Try a canary release Start with 10% of traffic on a new version and adjust the split between releases. Adjust the traffic split →](https://apisix.apache.org/api-gateway/#case-rollout)

[Understand API gateways Learn how an API gateway routes, secures, and observes traffic, and where Apache APISIX fits. Read the API gateway guide →](https://apisix.apache.org/learning-center/what-is-an-api-gateway/)

[Case studies See how teams run Apache APISIX in production at scale. Read case studies →](https://apisix.apache.org/blog/tags/case-studies/)

## Frequently asked questions

### What is Apache APISIX?

Apache APISIX is an open source API gateway and AI gateway. It matches each request to a route, runs plugins such as authentication and rate limiting, then forwards the request to an upstream service or model. [Follow a request through APISIX](https://apisix.apache.org/docs/apisix/architecture-design/apisix/)

### How can I try APISIX locally?

Start APISIX with Docker, create a route through the Admin API on port 9180, then send a request to port 9080 to check that it reaches your service. [Docker quickstart](https://apisix.apache.org/docs/apisix/getting-started/README/)

### Does APISIX require etcd?

No. In standalone mode, APISIX can read local YAML or JSON files or receive the full configuration through the Standalone Admin API. Traditional and decoupled deployments use etcd. [Configure standalone mode](https://apisix.apache.org/docs/apisix/deployment-modes/#standalone)

### Does APISIX support Kubernetes Ingress and Gateway API?

Yes. APISIX Ingress Controller translates Kubernetes Ingress, Gateway API HTTPRoute and ApisixRoute resources into gateway configuration. APISIX then routes requests to the matching services. [Compare Kubernetes routing options](https://apisix.apache.org/ingress-controller/#case-formats)

### Can APISIX act as a load balancer?

Yes. Add your service instances to an upstream and select a load balancing algorithm. Round robin with equal weights sends requests to each instance in turn. [Set up load balancing](https://apisix.apache.org/docs/apisix/getting-started/load-balancing/)

### How do I protect an API with an API key?

Create a consumer with a key credential and enable the key-auth plugin on the route. By default, clients can send the key in the apikey request header. [Configure key authentication](https://apisix.apache.org/docs/apisix/getting-started/key-authentication/)

### How do I rate limit API requests per client?

On an authenticated route, set the limit-count plugin’s key to consumer_name. Each consumer gets a separate request quota. Use Redis to share those counters across gateway nodes. [See per-client rate limits](https://apisix.apache.org/api-gateway/#case-limits)

### How do I run a canary release with APISIX?

Use the traffic-split plugin to send a share of requests to a new version. For example, start with weights of 9 and 1 for the stable and new versions. That sends about 10% of traffic to the new version. [See a weighted rollout](https://apisix.apache.org/api-gateway/#case-rollout)

### Can HTTP clients call a gRPC service through APISIX?

Yes. Register the Protobuf definition and map an HTTP route to a gRPC service and method with grpc-transcode. APISIX converts the request to gRPC and returns the response as JSON. [Explore gRPC transcoding](https://apisix.apache.org/api-gateway/#case-protocol)

### Can the same gateway handle APIs and LLMs?

Yes. Use regular routes for your services and enable ai-proxy or ai-proxy-multi on model routes. Both can share authentication policies while you set separate request and token limits. [Explore the AI gateway](https://apisix.apache.org/ai-gateway/)

### How do I limit LLM token usage?

Set a token budget and a time window with ai-rate-limiting. By default, the plugin counts both prompt and completion tokens. You can also limit just the input or the output. [Set a token budget](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/)

### Can APISIX switch models when a token quota runs out?

Yes. In ai-proxy-multi, assign a lower priority to the backup model and enable the rate_limiting fallback strategy. When the primary model exhausts its quota, APISIX routes subsequent requests to the backup. [See model fallback in action](https://apisix.apache.org/ai-gateway/#case-backup)

## Try Apache APISIX today.

[Getting Started](https://apisix.apache.org/docs/apisix/getting-started/README/)
