# Kubernetes Ingress Controller and Gateway API | Apache APISIX

Publish Kubernetes Services with Apache APISIX Ingress Controller. Use Ingress, Gateway API or APISIX CRDs to share plugins and follow Pod changes.

Manage routes alongside your Kubernetes workloads. Use Ingress, Gateway API or APISIX custom resources to publish services, share authentication policies and follow Pods as they scale.

[Install controller](https://apisix.apache.org/docs/ingress-controller/getting-started/get-apisix-ingress-controller/)

[Compare routes](https://apisix.apache.org/ingress-controller/#why-apisix)

[3 Ways to define routes](https://apisix.apache.org/ingress-controller/#case-formats)

[5 Gateway API route types](https://apisix.apache.org/docs/ingress-controller/concepts/gateway-api/#supported-kubernetes-gateway-api-resources)

[v2.3.0 Controller release](https://github.com/apache/apisix-ingress-controller/releases/tag/2.3.0)

[Apache 2.0 Open-source license](https://www.apache.org/licenses/LICENSE-2.0)

Why Apache APISIX

## Give teams control of their routes.

### One service, three routing APIs

Use an Ingress v1 path rule to send requests for /ip to the httpbin Service. Select the IngressClass managed by APISIX.

Attach an HTTPRoute to a Gateway. A path match selects /ip and the backend reference points to the same httpbin Service.

Match /ip in an ApisixRoute and select the httpbin Service. This APISIX resource also lets you attach plugins directly to the rule.

[Compare the three manifests](https://apisix.apache.org/docs/ingress-controller/getting-started/configure-routes/)

### One policy for multiple routes

Define key authentication once in a PluginConfig. Reference it from the orders and cart HTTPRoutes so both teams use the same access policy.

[Explore shared plugins](https://apisix.apache.org/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-plugin-config)

### Keep the Service name as Pods change

When the orders Service gains new Pods, the controller watches changes to EndpointSlices and updates APISIX. Teams keep the route pointed at the Service.

[See how discovery works](https://apisix.apache.org/docs/ingress-controller/concepts/resources/)

### Find a rejected change in Kubernetes

In controller 2.3.0, check DataPlaneAvailable on GatewayProxy for sync failures. When the controller can identify the rejected resource, it marks that resource with SyncFailed.

[Read the 2.3.0 release notes](https://github.com/apache/apisix-ingress-controller/releases/tag/2.3.0)

Kubernetes traffic management

## From a manifest to a running service.

### Keep Ingress rules Publish a Service by host and path.

Use native Ingress v1 and select the IngressClass for APISIX. Map provider-specific annotations to APISIX policies during migration.

[Learn more](https://apisix.apache.org/docs/ingress-controller/getting-started/configure-routes/)

### Separate team roles Let app teams attach routes to a shared Gateway.

Platform engineers own listeners on the Gateway. Application owners can attach HTTPRoutes where the Gateway allows them.

[Learn more](https://apisix.apache.org/docs/ingress-controller/concepts/gateway-api/)

### Reuse plugin policies Share authentication across ApisixRoutes.

Reference an ApisixPluginConfig from multiple ApisixRoutes to manage access in one place. For HTTPRoute, use a PluginConfig extension reference.

[Learn more](https://apisix.apache.org/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-plugin-config)

### Follow Pod changes Keep backend targets in sync as Pods change.

The controller watches the Service’s EndpointSlices and updates APISIX upstream targets. The route can keep the same Service reference.

[Learn more](https://apisix.apache.org/docs/ingress-controller/concepts/resources/)

### Test a new release Split requests between two Kubernetes Services.

Assign a weight to each backend reference in HTTPRoute or each backend in ApisixRoute. Relative weights let a new version start with a small share.

[Learn more](https://apisix.apache.org/docs/ingress-controller/reference/apisix-ingress-controller/examples/#configure-weighted-services)

### Find sync errors See a rejected change in Kubernetes status.

Controller 2.3.0 reports data plane availability on GatewayProxy. A rejected resource gets a SyncFailed reason when the controller can attribute the failure.

[Learn more](https://github.com/apache/apisix-ingress-controller/releases/tag/2.3.0)

[Explore the Ingress Controller](https://apisix.apache.org/docs/ingress-controller/overview/)

Deployment

## From a route change to a live request.

Publish a route alongside your application. The controller syncs the change and APISIX routes each request.

[Configuration sync In Admin API mode, the controller sends translated routes to APISIX, which stores them in etcd.](https://apisix.apache.org/docs/ingress-controller/concepts/deployment-architecture/#admin-api-mode)

[Request routing APISIX applies the route’s plugins and forwards requests to the Pods behind the Service.](https://apisix.apache.org/docs/ingress-controller/getting-started/configure-routes/)

### Release a route with GitOps

- Review the change With both Services ready, change the HTTPRoute backend for /orders from orders-v1 to orders-v2. Review and merge the manifest change. [See an HTTPRoute manifest](https://apisix.apache.org/docs/ingress-controller/getting-started/configure-routes/)

- Sync the route Sync the merged revision to Kubernetes with Argo CD. APISIX Ingress Controller watches the HTTPRoute and updates the gateway. [Set up Argo CD auto-sync](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/)

- Verify live traffic Check GatewayProxy status for sync errors. Send GET /orders through APISIX and confirm the request appears in the orders-v2 logs. [Trace a failed sync](https://apisix.apache.org/ingress-controller/#case-status)

- Roll back If the check fails, revert the route change in Git. Merge and sync the revert, then repeat the request and check the orders-v1 logs. [Use git revert](https://git-scm.com/docs/git-revert)

Unity Group lets e-commerce teams manage routes alongside their application manifests. The teams use APISIX metrics in Prometheus to build dashboards and alerts.

[Read the 2023 case study](https://apisix.apache.org/blog/2023/04/07/apisix-unity-group-q&a/)

Learn more

## Frequently asked questions

### Which component handles application traffic?

APISIX proxies client requests to the backends. The controller watches Kubernetes resources and sends configuration updates to APISIX.

[Learn more →](https://apisix.apache.org/docs/ingress-controller/concepts/deployment-architecture/)

### Can I keep my Ingress rules?

Yes. Use native Ingress v1 with the APISIX IngressClass and map annotations specific to your previous controller to APISIX policies.

[Learn more →](https://apisix.apache.org/docs/ingress-controller/getting-started/configure-routes/)

### Which Gateway API routes can I use?

HTTPRoute, GRPCRoute, TLSRoute, TCPRoute and UDPRoute are supported. Layer 4 routing requires Gateway API 1.6 or later.

[Learn more →](https://apisix.apache.org/docs/ingress-controller/concepts/gateway-api/)

### How does routing follow new Pods?

The controller watches EndpointSlices and updates upstream targets as Pods change. The route keeps its Service reference.

[Learn more →](https://apisix.apache.org/docs/ingress-controller/concepts/resources/)

## Publish your first Kubernetes Service.

[Create a route](https://apisix.apache.org/docs/ingress-controller/getting-started/configure-routes/)

[View on GitHub ↗](https://github.com/apache/apisix-ingress-controller)
