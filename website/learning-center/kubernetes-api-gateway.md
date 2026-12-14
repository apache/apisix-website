---
title: "Kubernetes API Gateway: Gateway API Guide"
description: "Compare Kubernetes API gateway options and migrate from ingress-nginx to Apache APISIX with Gateway API, rewrite examples, traffic checks and rollback."
keywords: [Kubernetes API gateway, Gateway API, ingress-nginx migration, HTTPRoute, APISIX Ingress Controller]
slug: kubernetes-api-gateway
date: 2026-04-14
tags: [kubernetes, ingress-controller, gateway-api]
related: [apisix-vs-nginx, open-source-api-gateway-comparison, api-gateway-vs-service-mesh]
hide_table_of_contents: false
faq:
  - q: "Should I use Ingress or Gateway API for new Kubernetes deployments?"
    a: >-
      Use Gateway API for new deployments that benefit from role-based ownership, native traffic splitting, header matching, and multi-protocol routes. Ingress remains supported for simple HTTP routing, and APISIX Ingress Controller supports both for incremental migration.
  - q: "How does APISIX Ingress Controller compare to the NGINX Ingress Controller?"
    a: >-
      APISIX Ingress Controller pairs a Kubernetes control plane with Apache APISIX for dynamic route updates without worker reloads, Gateway API support, and plugin-based authentication and traffic policies. Compare exact Gateway API conformance, lifecycle status, and workload benchmarks for your target versions.
  - q: "Can I run multiple ingress controllers in the same Kubernetes cluster?"
    a: >-
      Yes. Kubernetes isolates controllers using IngressClass on Ingress resources and GatewayClass on Gateway API resources, allowing teams to run Apache APISIX for external APIs alongside another controller for internal endpoints.
  - q: "Can I copy ingress-nginx annotations to an HTTPRoute?"
    a: >-
      No. Translate each annotation into a Gateway API field or an APISIX policy. Test the request path seen by the backend, especially when replacing a regex rewrite with a prefix match.
  - q: "What is the resource overhead of running APISIX in Kubernetes?"
    a: >-
      Resource usage depends on payload sizes, TLS termination, active plugins, logging, and traffic concurrency. Size the controller separately from APISIX data-plane pods and tune CPU, memory, and HorizontalPodAutoscaler thresholds from load tests of your production policy chain.
---

A Kubernetes API gateway manages external traffic entering a cluster and routes it to the appropriate Services. APISIX Ingress Controller supports both Ingress and Gateway API. To [migrate from ingress-nginx](#migrate-from-ingress-nginx-to-gateway-api), translate each host into HTTPRoutes and test the policies that previously depended on controller annotations.

## What is a Kubernetes API Gateway

Kubernetes does not include a built-in data plane for external traffic management. The platform defines APIs (Ingress, Gateway API) that describe how traffic should be routed, but the actual implementation is delegated to third-party controllers. These controllers run as pods within the cluster, watch for resource changes, and configure their underlying proxy accordingly.

Apache APISIX can also use [Kubernetes service discovery](/docs/apisix/discovery/kubernetes/) when a route needs to resolve changing backend endpoints without static upstream addresses.

The original Ingress resource provides a deliberately limited HTTP routing model. The newer Gateway API offers a richer, role-oriented model with support for traffic splitting, header-based routing, and additional protocols, with feature maturity varying by resource and implementation.

## Kubernetes Ingress vs Gateway API

### Ingress Resource

The Ingress resource is Kubernetes' original API for defining external HTTP routing rules. An Ingress object specifies host-based and path-based routing rules that map incoming requests to backend Services.

Ingress is simple but limited. It supports only HTTP and HTTPS traffic, has no native concept of traffic splitting, and lacks a standard way to express advanced routing (header matching, query parameter routing, request mirroring). To work around these limitations, every ingress controller defines its own annotations, creating vendor lock-in and configuration inconsistency.

Ingress remains supported, while Kubernetes recommends Gateway API as its successor for teams that need its expanded model. Migration timing depends on controller conformance and the policies a workload uses.

### Gateway API

The Gateway API is a collection of Kubernetes custom resources that provide a more expressive and role-oriented model for traffic management. Its core resources are:

- **GatewayClass:** Defines a class of gateway implementations (analogous to StorageClass for volumes).
- **Gateway:** Declares a gateway instance with listeners for specific protocols and ports.
- **HTTPRoute:** Defines HTTP routing rules with support for path matching, header matching, query parameter matching, request mirroring, traffic splitting, and request/response header modification.
- **GRPCRoute, TCPRoute, TLSRoute, UDPRoute:** Protocol-specific route types for non-HTTP traffic.

Gateway API's role-oriented design separates infrastructure concerns (managed by platform teams via GatewayClass and Gateway) from application routing (managed by service teams via HTTPRoute). This separation mirrors real organizational structures where platform engineers control the gateway infrastructure and application teams define their own routes.

Gateway API replaces many controller-specific annotations with structured resources and fields, improving portability for capabilities included in the specification and supported by the chosen implementation.

### Comparison Table

| Capability | Ingress | Gateway API |
|-----------|---------|-------------|
| HTTP host/path routing | Yes | Yes |
| Header-based routing | Via annotations (non-standard) | Native |
| Traffic splitting | Via annotations (non-standard) | Native (HTTPRoute weights) |
| Request mirroring | Via annotations (non-standard) | Native |
| gRPC routing | Via annotations (non-standard) | Native (GRPCRoute) |
| TCP/UDP routing | Not supported | Native (TCPRoute, UDPRoute) |
| TLS passthrough | Via annotations (non-standard) | Native (TLSRoute) |
| Role-based ownership | No separation | GatewayClass/Gateway vs Route |
| Cross-namespace routing | Not supported | Native (ReferenceGrant) |
| Request header modification | Via annotations (non-standard) | Native |
| Status reporting | Basic | Detailed per-route conditions |
| API maturity | Stable (v1, limited scope) | Core features GA, extended features beta |

## What is an Ingress Controller

An ingress controller is a Kubernetes controller that watches Ingress (and optionally Gateway API) resources and configures a reverse proxy to implement the defined routing rules. The controller runs as a Deployment or DaemonSet within the cluster and typically exposes itself via a LoadBalancer or NodePort Service.

Every ingress controller uses a different underlying proxy technology. APISIX Ingress Controller uses Apache APISIX. NGINX Ingress Controller uses NGINX. Traefik and Kong act as both the controller and the proxy. The choice of controller determines the available features, performance characteristics, and operational model.

Common options include NGINX Ingress Controller, Apache APISIX Ingress Controller, Traefik, and Kong Ingress Controller. Compare their supported Kubernetes APIs, policy models, release lifecycles, and operational requirements against your cluster needs.

## Choosing an Ingress Controller

### Apache APISIX Ingress Controller

APISIX Ingress Controller pairs a Kubernetes-native control plane with the Apache APISIX data plane. It supports Ingress resources and Gateway API, allowing gradual migration. Its differentiators include dynamic configuration without gateway restarts and access to APISIX traffic, security, and observability plugins.

APISIX is built on NGINX and LuaJIT. Its plugin architecture means that authentication, rate limiting, request transformation, and observability can be configured through Kubernetes custom resources without modifying application code. Measure throughput and latency with the plugin chain, TLS settings, and traffic profile intended for production.

### NGINX Ingress Controller

NGINX Ingress Controller uses NGINX as its data plane and supports annotations and other project-specific configuration for features beyond the core Ingress API. Teams should account for the lifecycle and configuration model of the specific NGINX controller distribution they choose.

### Traefik

Traefik provides provider-based service discovery and integrates with multiple orchestrators beyond Kubernetes. Its middleware system offers a model for cross-cutting concerns such as authentication, headers, and rate limiting.

### Kong Ingress Controller

Kong pairs its API gateway with a Kubernetes controller and supports PostgreSQL-backed, DB-less, and hybrid deployment modes. Available plugins and management capabilities vary by Kong edition and deployment mode.

## How Apache APISIX Works as a Kubernetes API Gateway

The [APISIX Ingress Controller](/docs/ingress-controller/overview/) uses Apache APISIX as its data plane and acts as the Kubernetes control plane. Teams can install the controller and data plane together or connect the controller to a separately managed APISIX deployment.

### Architecture

The control plane watches Kubernetes resources (Ingress, Gateway API, and APISIX custom resources) and translates them into APISIX routing configurations via the Admin API. The data plane (APISIX instances) handles actual traffic processing. This separation allows the data plane to scale independently based on traffic volume.

A production deployment normally runs multiple APISIX data-plane replicas behind a load balancer and separately manages controller availability. Choose replica counts, disruption budgets, and autoscaling thresholds from availability objectives and load tests rather than a universal sizing rule.

### Gateway API Support

APISIX Ingress Controller implements the Gateway API specification, supporting GatewayClass, Gateway, and HTTPRoute resources. Platform teams define GatewayClass and Gateway resources that configure the APISIX data plane. Application teams create HTTPRoute resources that define routing rules for their services.

This role-based model aligns with enterprise organizational structures and helps reduce misconfigurations compared to annotation-based Ingress resources.

### Custom Resources

Beyond standard Kubernetes APIs, APISIX Ingress Controller provides custom resources (ApisixRoute, ApisixUpstream, ApisixPluginConfig) that expose the full power of APISIX's plugin ecosystem. These CRDs allow Kubernetes-native configuration of features like JWT authentication, rate limiting, request transformation, and traffic mirroring without resorting to annotations.

### Plugin Configuration

APISIX plugins can be configured through Kubernetes custom resources. For example, enabling JWT authentication on a route requires adding a plugin reference to the ApisixRoute resource. The controller translates this into APISIX plugin configuration automatically. Plugin configurations can be shared across routes using ApisixPluginConfig resources, reducing duplication.

## Migrate from ingress-nginx to Gateway API

Kubernetes [retired the community ingress-nginx controller in March 2026](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/) and still supports the Ingress API. Move one hostname at a time. Run APISIX on a separate address, translate the routes and policies for that host, and compare both paths before moving traffic.

### Map ingress-nginx annotations to APISIX

This example targets [APISIX Ingress Controller 2.2.0](https://github.com/apache/apisix-ingress-controller/releases/tag/2.2.0) on Kubernetes 1.31+ with Gateway API 1.6.0 CRDs. Check the [controller support matrix](/docs/ingress-controller/concepts/gateway-api/) for your release. A field accepted by the Kubernetes API server can still be unsupported by the controller.

List every Ingress for the hostname, including canaries. Record the controller defaults and TLS settings. Check the IngressClass controller and any custom annotation prefix. The table uses the [ingress-nginx annotations](https://kubernetes.github.io/ingress-nginx/user-guide/nginx-configuration/annotations/) without their default `nginx.ingress.kubernetes.io/` prefix.

| Existing setting | Mapping | What to check |
| --- | --- | --- |
| Host, path and Service | Gateway API core | Use `HTTPRoute.spec.hostnames`, `rules[].matches[].path` and `backendRefs`. Use the Service port, even if the Pod listens on another port. |
| `canary`, `canary-weight`, `canary-weight-total` | Gateway API core | For a weight-only canary of 5 out of 100, give the stable and canary backends [weights of 95 and 5](https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/) in one rule. Model header and cookie overrides separately. |
| `rewrite-target` | Gateway API extended | Use a rule-level [URLRewrite filter](https://gateway-api.sigs.k8s.io/guides/user-guides/http-redirect-rewrite/). Choose `ReplaceFullPath` for a fixed destination or `ReplacePrefixMatch` with `PathPrefix` to preserve the suffix. |
| `proxy-connect-timeout`, `proxy-read-timeout`, `proxy-send-timeout` | APISIX extension | Set `connect`, `read` and `send` under [BackendTrafficPolicy.spec.timeout](/docs/ingress-controller/reference/apisix-ingress-controller/api-reference/#backendtrafficpolicyspec) on the Service. Convert seconds such as `"30"` to `30s`. Check other routes sharing that Service. Version 2.2.0 does not implement `HTTPRoute.spec.rules[].timeouts`. |
| `limit-rps` | APISIX extension | Use a [PluginConfig referenced by ExtensionRef](/docs/ingress-controller/getting-started/rate-limiting/). For requests per second, evaluate [limit-req](/docs/apisix/plugins/limit-req/). Test the client key, burst allowance, rejection status and behavior across replicas. |
| `use-regex` with arbitrary captures, `configuration-snippet`, `server-snippet` | No direct equivalent | Recreate the required behavior with explicit rules, reviewed plugins or application code. Block the cutover if any access check is missing. |

### Convert a prefix rewrite from Ingress to HTTPRoute

Suppose the `catalog` Service in `ingress-apisix` serves `/status` on port 80. Clients use `/shop/status`. The existing Ingress strips `/shop` using [regex captures](https://kubernetes.github.io/ingress-nginx/examples/rewrite/). Keep this Ingress in place during verification.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: catalog
  namespace: ingress-apisix
  annotations:
    nginx.ingress.kubernetes.io/use-regex: "true"
    nginx.ingress.kubernetes.io/rewrite-target: /$2
spec:
  ingressClassName: nginx
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /shop(/|$)(.*)
            pathType: ImplementationSpecific
            backend:
              service:
                name: catalog
                port:
                  number: 80
```

Follow the [APISIX Gateway setup](/docs/ingress-controller/getting-started/configure-routes/) to prepare the `apisix` GatewayClass and a Gateway named `apisix` linked to a GatewayProxy in `ingress-apisix`. This isolated HTTP example assumes its `http` listener accepts the host on port 80. For HTTPS, preserve TLS termination, certificate references and HTTP redirects as described in the [Kubernetes migration guide](https://gateway-api.sigs.k8s.io/guides/getting-started/migrating-from-ingress/). Keep automated DNS updates disabled for the new route until cutover.

Save the following as `catalog-route.yaml`. The [2.2.0 rewrite implementation](https://github.com/apache/apisix-ingress-controller/blob/2.2.0/internal/adc/translator/httproute.go#L97-L152) handles both the bare prefix and a suffix when the replacement is `/`.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: catalog
  namespace: ingress-apisix
spec:
  parentRefs:
    - name: apisix
      sectionName: http
  hostnames:
    - shop.example.com
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /shop
      filters:
        - type: URLRewrite
          urlRewrite:
            path:
              type: ReplacePrefixMatch
              replacePrefixMatch: /
      backendRefs:
        - name: catalog
          port: 80
```

Check case sensitivity before applying this translation. Ingress-nginx can use case-insensitive regex matching for every path on a host when any Ingress uses `rewrite-target` or `use-regex: "true"`. Gateway API [PathPrefix](https://github.com/kubernetes-sigs/gateway-api/blob/v1.6.0/apis/v1/httproute_types.go) matches case-sensitive path segments. If clients depend on `/SHOP/status`, resolve that difference first.

### Verify both addresses before moving traffic

First validate the new manifest and check which controller accepted the route.

```bash
kubectl apply --dry-run=server -f catalog-route.yaml
kubectl apply -f catalog-route.yaml
kubectl -n ingress-apisix get gateway apisix -o yaml
kubectl -n ingress-apisix get httproute catalog -o yaml
```

Require `Accepted=True` and `Programmed=True` on the Gateway. Under the HTTPRoute's `status.parents`, find the `apisix` parent managed by `apisix.apache.org/apisix-ingress-controller`. Require both `Accepted=True` and `ResolvedRefs=True` for the current generation. If either is missing, check the listener, Service port and controller events before proceeding.

Set `OLD_IP` and `NEW_IP` to the two load balancer IPv4 addresses. Probe each one with the original hostname while DNS still points to ingress-nginx.

```bash
for ip in "${OLD_IP:?set OLD_IP}" "${NEW_IP:?set NEW_IP}"; do
  for path in /shop /shop/ '/shop/status?probe=1' /shopping /SHOP/status; do
    printf '\n%s %s\n' "$ip" "$path"
    curl --noproxy '*' --resolve "shop.example.com:80:$ip" \
      --max-time 10 -sS -i "http://shop.example.com$path"
  done
done
```

Compare response codes, bodies and redirect locations with the original. Check the backend access log too. Both `/shop` and `/shop/` should reach `/`, and the status request should reach `/status?probe=1`. Neither `/shopping` nor `/SHOP/status` should match the new rule. Review any difference with the application owner. For HTTPS, repeat with port 443 and `https://` so curl verifies the certificate against the hostname. Test authorized and denied requests for protected routes.

### Cut over and roll back

Record the existing DNS target, TTL and load balancer weights. Keep the old controller, Ingress and certificates available during the rollback window. Shift a small share of traffic at the external load balancer if it supports weighting, or change the DNS target for this host. HTTPRoute backend weights split traffic between Services behind APISIX, so they cannot move clients between controllers.

Watch errors, upstream paths and access decisions on both gateways. If a route reaches the wrong Service, a denied request succeeds or errors exceed your agreed threshold, restore the saved weights or DNS target immediately. Repeat the probes through normal DNS and check the old gateway's logs. Allow for cached DNS records and open connections before removing either endpoint.

## Deployment Patterns

### Single Cluster Gateway

The simplest pattern deploys APISIX as the sole ingress point for a single Kubernetes cluster. All external traffic enters through APISIX, which handles TLS termination, routing, authentication, and rate limiting before forwarding requests to cluster services. This pattern suits organizations with a single production cluster handling moderate traffic volumes.

### Multi-Cluster with Shared Gateway

For organizations running multiple Kubernetes clusters (multi-region, staging/production, or domain-separated), a shared APISIX deployment can route traffic to configured upstream endpoints across clusters. This pattern requires explicit network connectivity, service discovery, health checks, and failure-domain planning.

### Gateway Per Namespace

Large organizations with multiple teams sharing a cluster may deploy separate APISIX instances per namespace or per team. Each team manages its own gateway configuration through Gateway API resources scoped to their namespace. ReferenceGrant resources control cross-namespace access. This pattern provides strong isolation between teams while sharing cluster infrastructure.

## FAQ

### Should I use Ingress or Gateway API for new Kubernetes deployments?

Use Gateway API for new deployments. Gateway API provides a richer feature set, role-based ownership, and native support for traffic splitting, header matching, and multi-protocol routing. Ingress will continue to work but receives no new features. The Kubernetes SIG-Network has stated that Gateway API is the future of Kubernetes traffic management. APISIX Ingress Controller supports both, so you can migrate incrementally.

### How does APISIX Ingress Controller compare to the NGINX Ingress Controller?

APISIX offers dynamic configuration without gateway reloads, Gateway API support, and plugins for authentication, rate limiting, and request transformation. NGINX controller capabilities and configuration mechanisms vary by distribution. Compare the exact Gateway API conformance, policy surface, release lifecycle, and benchmark results for the versions you plan to deploy.

### Can I run multiple ingress controllers in the same Kubernetes cluster?

Yes. Kubernetes supports multiple ingress controllers differentiated by IngressClass (for Ingress resources) or GatewayClass (for Gateway API resources). A common pattern runs APISIX for external-facing APIs requiring authentication and rate limiting, and a lightweight controller like Traefik for internal developer tools. Each Ingress or HTTPRoute resource specifies which controller should handle it.

### Can I copy ingress-nginx annotations to an HTTPRoute?

No. Translate each annotation into a Gateway API field or an APISIX policy. Test the request path seen by the backend, especially when replacing a regex rewrite with a prefix match.

### What is the resource overhead of running APISIX in Kubernetes?

Resource requirements depend on request and response size, TLS, enabled plugins, logging, upstream latency, and availability targets. Start with explicit resource requests and limits, then load-test the intended policy chain and tune replica counts or autoscaling from observed CPU, memory, latency, and saturation. Size the controller separately from the data plane because configuration churn and request traffic create different load profiles.

## Related

- [What is an API gateway?](/learning-center/what-is-an-api-gateway/)
- [API gateway for microservices](/learning-center/api-gateway-for-microservices/)
- [Compare API gateways](/comparisons/)
- [Install APISIX and the Ingress Controller](/docs/ingress-controller/getting-started/get-apisix-ingress-controller/)
