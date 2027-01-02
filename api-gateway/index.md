# Open Source API Gateway for Dynamic Routing | Apache APISIX

Route HTTP, gRPC and WebSocket traffic with Apache APISIX. Shift traffic between releases, update policies without a restart and combine 120 gateway plugins.

Connect HTTP, gRPC and WebSocket services through one open source API gateway. Roll out a new backend, tune rate limits and update access policies while APISIX serves requests.

[Get started](https://apisix.apache.org/docs/apisix/getting-started/README/)

[Try a rollout](https://apisix.apache.org/api-gateway/#why-apisix)

[120 Gateway plugins](https://apisix.apache.org/plugins/)

[3 Deployment modes](https://apisix.apache.org/api-gateway/#deployment)

[1M QPS HONOR cluster case study](https://apisix.apache.org/api-gateway/#customer)

[Apache 2.0 Open-source license](https://www.apache.org/licenses/LICENSE-2.0)

Why Apache APISIX

## A safer path to your next release.

### How much traffic should v2 get?

Drag the slider to preview the target split for /orders. Increase the share for v2 as you roll out the new release.

[See weighted routing](https://apisix.apache.org/docs/apisix/plugins/traffic-split/)

### Reject a missing key at the edge

Enable key authentication on /ip. APISIX rejects a missing or invalid key with a 401 response before the request reaches the service. A valid key lets the call through.

[Try key authentication](https://apisix.apache.org/docs/apisix/getting-started/key-authentication/)

### A JSON response from a gRPC service

Keep the HTTP interface your clients use. With the protobuf definition, service and method configured, APISIX translates the request into a gRPC call and converts the response to JSON.

[Explore gRPC transcoding](https://apisix.apache.org/docs/apisix/plugins/grpc-transcode/)

### Give each client its own allowance

Rate limit by consumer name on an authenticated route. Use a Redis counter when several gateway nodes need to enforce the same allowance for a client.

[Explore consumer limits](https://apisix.apache.org/docs/apisix/plugins/limit-count/)

Gateway capabilities

## One gateway for every API team.

### Update live routes Change paths and traffic rules without a restart.

APISIX supports dynamic rewrites, traffic splits and health checks. In file-driven Standalone mode, it can load new rules from local files without replacing workers.

[Learn more](https://apisix.apache.org/docs/apisix/deployment-modes/#standalone)

### Release in stages Try a new backend with a fraction of requests.

Match a subset of requests and distribute them by upstream weight. Change the weights to expand the rollout or send traffic back to the original service.

[Learn more](https://apisix.apache.org/docs/apisix/plugins/traffic-split/)

### Translate HTTP to gRPC Offer HTTP access to a protobuf service.

Configure the gRPC method and protobuf definition in APISIX. The gateway maps the HTTP request to that method and sends a JSON response to the client.

[Learn more](https://apisix.apache.org/docs/apisix/plugins/grpc-transcode/)

### Discover new instances Route by service name with Consul.

Configure the Consul discovery integration and point an upstream at a registered service. The list of server addresses comes from the registry.

[Learn more](https://apisix.apache.org/docs/apisix/discovery/consul/)

### Set TLS by hostname Choose TLS versions independently for each SNI.

Set allowed protocol versions on individual SSL resources. You can change the per-SNI configuration dynamically.

[Learn more](https://apisix.apache.org/docs/apisix/ssl-protocol/)

### Find slow routes Track requests and response times in Prometheus.

Enable the Prometheus plugin to compare request latency by route and identify where to investigate an upstream slowdown.

[Learn more](https://apisix.apache.org/docs/apisix/plugins/prometheus/)

[Browse all 120 plugins](https://apisix.apache.org/plugins/)

Deployment

## Run APISIX on your terms.

Start with one instance, separate control from traffic, or manage routes from local files.

[Traditional Run the control plane and data plane together on each APISIX instance.](https://apisix.apache.org/docs/apisix/deployment-modes/#traditional)

[Decoupled Keep management on separate nodes while data plane instances serve requests.](https://apisix.apache.org/docs/apisix/deployment-modes/#decoupled)

[Standalone Load routes from local YAML or JSON files without an etcd cluster.](https://apisix.apache.org/docs/apisix/deployment-modes/#standalone)

### How APISIX handles outages

- Control plane In decoupled mode, data planes keep serving loaded routes if the control plane goes offline. Changes through the Admin API must wait for recovery. [Separate the two planes](https://apisix.apache.org/docs/apisix/deployment-modes/#decoupled)

- etcd connectivity Running instances keep their in-memory routes and retry the connection. Updates pause. A cold start needs etcd by default, so restore connectivity before restarting. [See how APISIX loads routes](https://github.com/apache/apisix/blob/9c5ca93c1d332f305a55df654754cbef151fbbfb/apisix/core/config_etcd.lua#L1209-L1250)

- Redis rate limits If Redis counters fail, limit-count returns HTTP 500 by default. Set allow_degradation to true only for routes that can accept requests without this limit. [Configure limit-count](https://apisix.apache.org/docs/apisix/plugins/limit-count/)

In Q4 2024, HONOR reached one million queries per second on a single cluster of its customized APISIX gateway.

[Read the 2025 case study](https://apisix.apache.org/blog/2025/04/27/apisix-honor-gateway-practice-in-massive-business/)

Learn more

## Frequently asked questions

### Which changes can I make without restarting APISIX?

Traffic splits, health checks, plugin reloads and request rewrites can change dynamically. You can also adjust TLS versions per hostname on individual SSL resources.

[Learn more →](https://apisix.apache.org/docs/apisix/FAQ/)

### How does weighted routing work?

APISIX distributes matching requests by relative weight. Give v1 a weight of 9 and v2 a weight of 1 to target 10% of traffic for v2.

[Learn more →](https://apisix.apache.org/docs/apisix/plugins/traffic-split/)

### Can I manage routes from Kubernetes?

Yes. The APISIX Ingress Controller translates Ingress, Gateway API and APISIX custom resources into gateway configuration.

[Learn more →](https://apisix.apache.org/ingress-controller/)

### Can the same gateway handle LLM requests?

Yes. APISIX AI plugins add model routing, token limits and prompt controls to the gateway that already serves your APIs.

[Learn more →](https://apisix.apache.org/ai-gateway/)

## Put your first API behind APISIX.

[Create a route](https://apisix.apache.org/docs/apisix/getting-started/configure-routes/)

[View on GitHub ↗](https://github.com/apache/apisix)
