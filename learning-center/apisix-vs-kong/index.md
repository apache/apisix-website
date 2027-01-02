# APISIX vs Kong · API Gateway Comparison | Apache APISIX

Compare Apache APISIX and Kong API Gateway plugins, licensing, deployment and performance. See which plugins are open source and how to migrate to APISIX.

[API gateway comparison](https://apisix.apache.org/comparisons/)

Apache APISIX includes open source plugins for OpenID Connect, request validation, Open Policy Agent authorization and weighted traffic splitting. Kong marks the four corresponding plugins as “Enterprise only”.

[Compare plugins](https://apisix.apache.org/learning-center/apisix-vs-kong/#apisix-vs-kong-at-a-glance)

[Migrate from Kong](https://apisix.apache.org/learning-center/apisix-vs-kong/#migration-considerations)

[OpenID Connect](https://apisix.apache.org/learning-center/apisix-vs-kong/#openid-connect)

[Request validation](https://apisix.apache.org/learning-center/apisix-vs-kong/#request-validation)

[OPA authorization](https://apisix.apache.org/learning-center/apisix-vs-kong/#opa)

[Traffic splitting](https://apisix.apache.org/learning-center/apisix-vs-kong/#traffic-split)

## Which plugins are open source?

APISIX 3.21.0 includes all six plugins under Apache 2.0. Explore each use case to see how it applies to an orders API.

- Use case · Apache APISIX · Kong Gateway

- User authentication Sign shoppers in through an OpenID Connect provider and check access to the orders API. · [openid-connect](https://apisix.apache.org/docs/apisix/plugins/openid-connect/) Open source · [OpenID Connect](https://developer.konghq.com/plugins/openid-connect/) Enterprise only

- Request validation Require a product ID and a positive quantity before a new order reaches the backend. · [request-validation](https://apisix.apache.org/docs/apisix/plugins/request-validation/) Open source · [Request Validator](https://developer.konghq.com/plugins/request-validator/) Enterprise only

- Policy checks with OPA Ask Open Policy Agent whether the caller can approve an order for this store. · [opa](https://apisix.apache.org/docs/apisix/plugins/opa/) Open source · [OPA](https://developer.konghq.com/plugins/opa/) Enterprise only

- Canary releases Send a 10% target share of matching orders to v2. Increase its weight as the new service rolls out. · [traffic-split](https://apisix.apache.org/docs/apisix/plugins/traffic-split/) Open source · [Canary Release](https://developer.konghq.com/plugins/canary/) Enterprise only

- LLM token limits Give each consumer a token allowance for the assistant that answers order questions. · [ai-rate-limiting](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/) Open source · [AI Rate Limiting Advanced](https://developer.konghq.com/plugins/ai-rate-limiting-advanced/) AI license required

- HTTP to gRPC Keep the existing HTTP interface for shoppers as the orders service moves to gRPC. · [grpc-transcode](https://apisix.apache.org/docs/apisix/plugins/grpc-transcode/) Open source · [gRPC-Gateway](https://developer.konghq.com/plugins/grpc-gateway/) Open source

[APISIX 3.21.0](https://github.com/apache/apisix/blob/3.21.0/apisix/cli/config.lua#L209-L270)

[Apache 2.0](https://github.com/apache/apisix/blob/3.21.0/LICENSE)

[Kong Plugin Hub](https://developer.konghq.com/plugins/)

[Explore 120 APISIX plugins](https://apisix.apache.org/plugins/)

Architecture and configuration

## How does a route change go live?

Move the orders API to v2. Choose a deployment model to follow the change from configuration to traffic.

### A new backend for /orders

[Apache APISIX](https://github.com/apache/apisix/blob/3.21.0/apisix/core/config_etcd.lua#L198-L207)

Change the upstream once. In traditional mode, APISIX nodes watch etcd and apply the new route in memory while workers serve traffic.

[Kong Gateway](https://developer.konghq.com/gateway/traditional-mode/)

In traditional mode, Kong stores the change in PostgreSQL. Other nodes poll the database on a configured interval and refresh affected cache entries.

### Ship the change as a file

[Apache APISIX](https://apisix.apache.org/docs/apisix/deployment-modes/#standalone)

Deliver the new configuration to each APISIX node. Standalone mode checks the local file every second by default and loads the change in place.

[Kong Gateway](https://developer.konghq.com/gateway/db-less-mode/)

Kong DB-less nodes load a declarative document at startup. For a live change, send the complete configuration to each node’s /config endpoint.

### Manage routes across data planes

[Apache APISIX](https://apisix.apache.org/docs/apisix/deployment-modes/#decoupled)

In decoupled mode, the APISIX control plane writes configuration to etcd. Data plane instances watch that store and serve API traffic.

[Kong Gateway](https://developer.konghq.com/gateway/hybrid-mode/)

In self-managed hybrid mode, the Kong control plane manages the database and pushes configuration to connected data planes. Each data plane caches its configuration.

Extensibility

## How do the gateways fit your stack?

### Plugin development

[APISIX](https://apisix.apache.org/docs/apisix/plugin-develop/)

Write Lua plugins or use runners for Java, Go and Python. Each runner executes in its own process.

[Kong](https://developer.konghq.com/custom-plugins/)

Develop plugins with Lua, Go, Python or JavaScript using Kong’s plugin development kits.

### Protocols

[APISIX](https://apisix.apache.org/docs/apisix/plugins/mqtt-proxy/)

Route HTTP, gRPC, WebSocket, TCP and UDP. Use mqtt-proxy to balance MQTT connections.

[Kong](https://developer.konghq.com/gateway/traffic-control/proxying/)

Route HTTP, gRPC and TCP traffic. Use HTTP routes for WebSocket connections or WS routes for message processing.

### Kubernetes routing

[APISIX](https://apisix.apache.org/ingress-controller/)

Use Ingress, Gateway API or ApisixRoute. Share plugin settings across routes with ApisixPluginConfig.

[Kong](https://developer.konghq.com/kubernetes-ingress-controller/)

Kong Ingress Controller translates Ingress, HTTPRoute and Kong custom resources into gateway configuration.

APISIX in production

HONOR reached one million queries per second on a single cluster of its customized APISIX gateway in Q4 2024.

[Read the HONOR case study](https://apisix.apache.org/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/)

## How do APISIX and Kong compare on performance?

Replay the same orders workload on both gateways. Match CPU, memory, TLS, concurrency and payload size. Start with routing, then enable authentication, rate limiting and tracing.

After warm-up, compare throughput, errors and p50, p95 and p99 latency. Time how long a route change takes to reach every node.

[APISIX benchmark](https://apisix.apache.org/docs/apisix/benchmark/)

[Kong benchmark](https://developer.konghq.com/gateway/performance/benchmarks/)

Migration guide

## Move from Kong to APISIX, one route at a time.

[Create an APISIX route](https://apisix.apache.org/docs/apisix/getting-started/configure-routes/)

### 01Map one API and its policies

Start with /orders. Map the Kong Route to an APISIX Route and the service destination to an Upstream. Match hosts, paths, methods and rewrite rules. Inventory consumers, credentials, certificates and plugins.

### 02Replay requests in parallel

Run APISIX alongside Kong. Replay test orders against isolated backends and compare status codes, responses, logs and traces. Exercise invalid credentials, retries, timeouts, rate limits and upstream failure.

### 03Shift traffic in stages

Use the load balancer in front of both gateways to send a small share to APISIX. Increase the share as latency and error rates meet your targets. Keep the previous pool available for rollback.

APISIX vs Kong

## Frequently asked questions

### When should I choose APISIX over Kong?

Choose Apache APISIX for an Apache-governed gateway with OpenID Connect, OPA and traffic splitting in its open source distribution. Teams that release often can update routes and plugin policies while the gateway serves requests.

[Explore APISIX API Gateway →](https://apisix.apache.org/api-gateway/)

### How does Kong fit an existing platform?

Teams running Kong can build on existing Services, Routes, plugin configurations and release tools. Kong Konnect also offers a managed control plane for teams that want to delegate its operation.

[Kong deployment options →](https://developer.konghq.com/gateway/deployment-topologies/)

### Can I run Apache APISIX without etcd?

Yes. In file-driven Standalone mode, APISIX reads a complete local YAML or JSON file. Distribute the file to each node and end YAML configurations with #END. For centralized updates, use etcd with a backup and recovery plan.

[APISIX deployment modes →](https://apisix.apache.org/docs/apisix/deployment-modes/)

### Can I keep using Kubernetes Gateway API?

Both controllers support HTTPRoute. For APISIX, bind it to a Gateway and route to the same Kubernetes Service. Map controller-specific annotations and plugin references to the APISIX resources.

[Gateway API support matrix →](https://apisix.apache.org/docs/ingress-controller/concepts/gateway-api/)

### How do I convert a Kong configuration to APISIX?

Map Kong Services and Routes to APISIX routing and upstream resources. Translate the plugin settings and consumer credentials to the APISIX schemas. Use the embedded Dashboard or Admin API to manage the result.

[APISIX Dashboard →](https://apisix.apache.org/docs/apisix/dashboard/)

[All comparisons](https://apisix.apache.org/comparisons/)

[Open source gateways](https://apisix.apache.org/learning-center/open-source-api-gateway-comparison/)

[APISIX vs NGINX](https://apisix.apache.org/learning-center/apisix-vs-nginx/)

[APISIX vs Envoy](https://apisix.apache.org/learning-center/apisix-vs-envoy/)

## Run your first API on APISIX.

[Explore API Gateway](https://apisix.apache.org/api-gateway/)

[Get started](https://apisix.apache.org/docs/apisix/getting-started/README/)
