---
title: "MCP & AI Gateway Architecture for LLMs"
description: "Learn how MCP fits into an AI gateway. Convert one OpenAPI operation to an MCP tool with Apache APISIX and verify a REST API call from Python."
slug: mcp-protocol-ai-gateway
date: 2026-04-14
tags: [mcp, ai-gateway, ai-agents, llm]
related: [apisix-vs-aisix, api-gateway-authentication, api-gateway-rate-limiting]
hide_table_of_contents: false
faq:
  - q: "What is the difference between an AI gateway and a traditional API gateway?"
    a: >-
      An AI gateway extends traditional API gateway routing, authentication, and load balancing with LLM-specific controls such as token-based rate limiting, model routing, prompt inspection, response caching, and streaming telemetry. Platforms such as Apache APISIX support both traditional API traffic and LLM proxy plugins in one gateway runtime.
  - q: "How does MCP relate to function calling and tool use in LLMs?"
    a: >-
      Function calling is the model capability that emits structured tool-invocation arguments, whereas Model Context Protocol (MCP) standardizes how the host application discovers tool servers, sends tool requests, and returns results to the model. MCP complements function calling rather than replacing it.
  - q: "Can I use an AI gateway without adopting MCP?"
    a: >-
      Yes. AI gateways manage direct LLM API calls, multi-provider routing, token rate limiting, and observability regardless of whether applications use MCP, custom tool integrations, or single-turn prompt workflows.
  - q: "Does Apache APISIX provide a dedicated gateway product for MCP?"
    a: >-
      No. Apache APISIX should not be described as a dedicated gateway product for MCP. MCP-related architectures can still use APISIX around HTTP and LLM API traffic for routing, authentication, rate limiting, observability, and security controls.
---

An AI gateway is a specialized API gateway that manages traffic between applications and large language models (LLMs), enforcing token-based rate limiting, model routing, cost controls, and content safety policies. As AI agents adopt the Model Context Protocol (MCP) to interact with external tools and data sources, AI gateways become essential infrastructure for securing, observing, and scaling these interactions in production environments.

## What is an AI Gateway

An AI gateway sits between your applications and AI model providers (OpenAI, Anthropic, Google, open-source models), routing requests, enforcing policies, and providing observability across all AI interactions. Unlike traditional API gateways that focus on REST and gRPC traffic patterns, AI gateways understand LLM-specific concerns: token consumption, prompt structure, model-specific rate limits, and response streaming.

The market for AI infrastructure is expanding rapidly, with enterprise adoption of generative AI APIs and models accelerating across industries. This growth creates urgent demand for infrastructure that manages AI traffic with the same rigor applied to traditional API traffic. For more on AI gateway capabilities, see the [APISIX AI Gateway overview](/ai-gateway/).

## The Rise of AI Agents and LLM Traffic

AI agents represent a shift from simple prompt-response interactions to autonomous, multi-step workflows where LLMs invoke tools, query databases, browse the web, and orchestrate complex tasks. Unlike a single chatbot API call, an agent workflow may generate dozens of LLM invocations, tool calls, and data retrievals to complete a single user request.

Much of the economic value from generative AI will flow through agentic AI systems that operate autonomously on behalf of users and organizations. Developer adoption of AI agent frameworks has accelerated rapidly, as reflected in growing open-source activity and ecosystem investment.

This growth in agentic AI creates a traffic management challenge. A single agent interaction might produce 10-50 API calls across multiple model providers and tool servers. Without gateway-level management, organizations face unpredictable costs, security blind spots, and no centralized observability over AI operations.

## What is MCP (Model Context Protocol)

The Model Context Protocol (MCP) is an open standard introduced by Anthropic that defines how AI assistants connect to external tools, data sources, and services. MCP provides a standardized interface that replaces the fragmented, vendor-specific tool integration patterns that emerged as AI agents proliferated.

Before MCP, every AI application needed custom integration code for each tool and data source. An agent that needed to query a database, search documents, and call an API required three separate integration implementations, each with its own authentication, error handling, and data formatting logic. MCP standardizes this interaction into a single protocol that any AI assistant can use with any MCP-compatible server.

The protocol draws inspiration from the Language Server Protocol (LSP), which standardized how code editors communicate with language-specific tooling. Just as LSP eliminated the need for every editor to implement every language's features independently, MCP aims to eliminate the need for every AI application to implement every tool integration independently. Since its release, MCP adoption has grown significantly, with a large number of community-built MCP servers available and major AI platforms including support for the protocol.

## MCP Architecture

MCP follows a client-server architecture with clear separation of concerns across four components.

### Host

The host is the AI application that initiates interactions. It could be a desktop AI assistant, an IDE with AI capabilities, a chatbot platform, or any application that leverages LLMs. The host creates and manages MCP client instances and controls which servers the AI model can access, enforcing security boundaries.

### Client

The MCP client is a protocol handler embedded within the host application. Each client maintains a one-to-one connection with a single MCP server. The client handles protocol negotiation, capability discovery, and message routing between the host and the server.

### Server

MCP servers expose tools, resources, and prompts to AI clients through a standardized interface. A server might wrap a database, a file system, a web API, a code repository, or any other data source or capability. Servers declare their capabilities during an initialization handshake, allowing clients to discover available tools dynamically.

### Transport

MCP supports multiple transport mechanisms. The **stdio** transport communicates through standard input/output streams, suitable for local server processes. The **Streamable HTTP** transport (which supersedes the earlier SSE-based transport) uses HTTP for remote server communication, enabling servers to run as network services accessible across infrastructure boundaries. In production environments, the HTTP-based transport is widely preferred for its flexibility in distributed deployments.

## Why AI Traffic Needs Gateway Management

AI traffic introduces challenges that traditional API management was not designed to handle.

### Security

AI agents with tool access can potentially reach sensitive systems. Without centralized policy enforcement, an agent might access production databases, execute privileged operations, or leak sensitive data through prompts sent to third-party model providers. Data leakage is widely cited as a primary security concern among organizations deploying AI agents.

### Rate Limiting

LLM providers impose rate limits measured in tokens per minute and requests per minute. These limits differ by model, tier, and provider. An AI gateway tracks token consumption across all applications and enforces limits before requests are rejected by upstream providers, preventing cascading failures.

### Cost Control

LLM API costs scale with token consumption, and agentic workflows can generate substantial token volumes. A single complex agent task might consume 100,000 tokens across multiple model calls. Without gateway-level cost tracking and budget enforcement, organizations frequently discover unexpected AI spending.

### Observability

Debugging agentic AI workflows requires end-to-end visibility across model calls, tool invocations, and data retrievals. Traditional logging captures individual HTTP requests but misses the logical flow of an agent's reasoning chain. AI gateways correlate related requests into coherent traces, making it possible to understand why an agent made specific decisions.

### Multi-Provider Routing

Organizations increasingly use multiple model providers to optimize for cost, latency, and capability. An AI gateway routes requests to the appropriate provider based on model availability, cost thresholds, latency requirements, and task complexity, functioning as an intelligent load balancer for AI traffic.

## Key AI Gateway Features

Modern AI gateways provide capabilities specifically designed for LLM and agent traffic patterns.

**LLM load balancing** distributes requests across multiple model endpoints, providers, or self-hosted instances. This includes weighted routing, failover, and least-latency selection. Organizations running self-hosted models alongside commercial APIs use load balancing to optimize cost and performance simultaneously.

**Token-based rate limiting** tracks consumption in tokens rather than simple request counts. Since a single LLM request can consume anywhere from 100 to 100,000 tokens depending on context length, request-based rate limiting is insufficient. Token-aware rate limiting provides accurate cost and capacity management.

**Prompt caching** stores responses for repeated or similar prompts, reducing latency and cost for common queries. Semantic caching extends this by matching prompts based on meaning rather than exact text. Effective prompt caching strategies can meaningfully reduce both latency and cost for common queries.

**Model fallback** automatically redirects traffic to alternative models when a primary provider experiences outages, rate limit exhaustion, or elevated latency. Fallback chains can be configured with degradation policies (for example, falling back from GPT-4 to GPT-3.5 with a user notification).

**Content moderation** inspects prompts and responses for policy violations, sensitive data, prompt injection attempts, and harmful content. Gateway-level moderation ensures consistent enforcement regardless of which application or agent generates the traffic.

## How APISIX Supports AI Workloads

Apache APISIX provides AI gateway capabilities through its plugin architecture, enabling organizations to manage LLM traffic alongside traditional API traffic within a single gateway infrastructure.

The [ai-proxy plugin](/docs/apisix/plugins/ai-proxy/) provides a unified interface for routing requests to multiple LLM providers including OpenAI, Anthropic, Azure OpenAI, and self-hosted models. It handles provider-specific authentication, request format translation, and response normalization, allowing applications to switch between providers without code changes.

APISIX supports **token-based rate limiting** through its rate limiting plugins configured with token consumption metrics, enabling organizations to enforce per-consumer and per-route token budgets. Combined with the logging and metrics plugins, this provides complete visibility into AI spending across all applications and teams.

**Proxying an MCP server** and **exposing a REST API as MCP tools** solve different problems. If your backend already speaks MCP over HTTP, a gateway route can forward the client's requests to that server. If your backend only serves REST, the [openapi-to-mcp plugin](/docs/apisix/plugins/openapi-to-mcp/) reads an OpenAPI document, lists the operations as tools and translates calls into HTTP requests.

APISIX's dynamic configuration through etcd is particularly valuable for AI workloads where model endpoints, rate limits, and routing rules change frequently as new models are released, pricing changes, and usage patterns evolve. Configuration changes take effect in milliseconds without gateway restarts, enabling rapid response to provider outages or cost threshold breaches.

## OpenAPI to MCP with an API gateway

To try a REST API as an MCP tool, expose one read-only operation from the [Prometheus HTTP API](https://prometheus.io/docs/prometheus/latest/querying/api/#querying-label-values). The example runs Apache APISIX 3.21.0 and Prometheus 3.5.0 on your machine. You can test discovery and execution with the [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk/tree/v1.26.0) without a model or an API key.

### Start the gateway and the REST API

Save the [Docker Compose file](/downloads/openapi-to-mcp/compose.yaml) as `compose.yaml` and the [Python client](/downloads/openapi-to-mcp/verify.py) as `verify.py` in a new directory. Review both files. Use Python 3.12 and [Docker Compose 2.23.1 or later](https://docs.docker.com/reference/compose-file/configs/), which supports inline configuration files.

The [standalone gateway](/docs/apisix/deployment-modes/) reads a one-operation OpenAPI 3.0.3 document from its own loopback interface. The route selects `streamable_http` explicitly because the plugin defaults to SSE. Only the two lab ports are published on the host, both on `127.0.0.1`. Keep this unauthenticated example private.

Run these commands from the new directory on Linux or macOS.

```bash
python3.12 -m venv .venv
.venv/bin/python -m pip install 'mcp==1.26.0'
docker compose -p apisix-mcp-check up -d
.venv/bin/python verify.py
```

### Verify tool discovery and the upstream response

The client waits up to 60 seconds for Prometheus to collect its first sample. It then probes `GET /mcp`. The route accepts GET so that the plugin can return [HTTP 405](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#listening-for-messages-from-the-server) for this stateless endpoint. A 404 here means the request missed the route. The SDK uses POST to initialize a session at `http://127.0.0.1:19880/mcp`. Check the three lines of output.

```text
tools/list: listLabelValues
tools/call: matches Prometheus ['prometheus']
tools/call: rejected missing name
```

| Client action | What the client checks |
| --- | --- |
| [`tools/list`](https://modelcontextprotocol.io/specification/2025-11-25/server/tools#listing-tools) | The only tool is `listLabelValues`, the OpenAPI operation ID. Its schema requires `name` and permits the value `job`. |
| `tools/call` with `{"name":"job"}` | APISIX sends `GET /api/v1/label/job/values`. The SDK client decodes `content[0].text`, checks the upstream status and compares the data with a direct request to Prometheus on port 19890. |
| `tools/call` with `{}` | The tool reports a missing parameter. The MCP HTTP exchange can return 200 while the tool result has `isError: true`. |

If a client expects `pathParameters`, check the schema returned by `tools/list`. This example sets `flatten_parameters: true`, so `name` is a top-level argument. If discovery works but the call fails, check the upstream `status` and the reachability of `base_url` from APISIX. The plugin fetches the document from a separate address, `openapi_url`.

When adapting the example, publish only operations meant for the same callers. The input schema constrains arguments. Configure [authentication and access controls](/learning-center/api-gateway-authentication/) separately. The plugin applies configured upstream headers to every operation on the route.

When finished, remove the lab containers and their temporary data.

```bash
docker compose -p apisix-mcp-check down -v
```

## Future of AI Infrastructure

The convergence of AI gateways and traditional API gateways is accelerating. As AI capabilities become embedded in every application, the distinction between "AI traffic" and "regular API traffic" will blur. Gateways that manage both traffic types within a unified policy framework will have a significant advantage over point solutions.

MCP adoption is likely to grow as more AI platforms and tool providers implement the protocol, creating demand for infrastructure that can manage MCP traffic at enterprise scale. The protocol's evolution toward more sophisticated transport mechanisms, authentication models, and capability negotiation will require gateway-level support to handle securely.

As worldwide spending on AI infrastructure continues to grow rapidly, a meaningful portion will flow through AI gateway infrastructure that provides the security, observability, and cost management enterprises require before deploying AI agents in production environments.

## FAQ

### What is the difference between an AI gateway and a traditional API gateway?

An AI gateway extends traditional API gateway capabilities with LLM-specific features: token-based rate limiting, prompt inspection, model routing, cost tracking, and response streaming support. A traditional API gateway manages REST and gRPC traffic with request-based rate limiting, authentication, and load balancing. Modern platforms like Apache APISIX blur this distinction by supporting both traditional and AI-specific traffic management within a single gateway, eliminating the need for separate infrastructure.

### How does MCP relate to function calling and tool use in LLMs?

Function calling (also called tool use) is the LLM capability to generate structured outputs that invoke external functions. MCP standardizes the infrastructure layer that connects these function calls to actual tool implementations. Where function calling defines *what* the model wants to do, MCP defines *how* the request reaches the tool server and *how* results return to the model. MCP is complementary to function calling, not a replacement.

### Can I use an AI gateway without adopting MCP?

Yes. AI gateways manage all types of AI traffic, including direct LLM API calls that do not use MCP. Most organizations start with basic LLM proxy and rate limiting features before adopting MCP for tool integration. The gateway provides value regardless of whether your AI applications use MCP, custom tool integrations, or simple prompt-response patterns.

### Does Apache APISIX provide a dedicated gateway product for MCP?

No. Apache APISIX should not be described as a dedicated gateway product for MCP. MCP-related architectures can still use APISIX around HTTP and LLM API traffic for routing, authentication, rate limiting, observability, and security controls.

## Related

- [What is an API gateway?](/learning-center/what-is-an-api-gateway/)
- [Apache APISIX AI Gateway](/ai-gateway/)
- [Compare API gateways](/comparisons/)
