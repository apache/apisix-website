# APISIX Documentation

https://apisix.apache.org/docs/

Route APIs, connect AI models and manage Kubernetes traffic with Apache APISIX.

## [Apache APISIX](https://apisix.apache.org/docs/apisix/getting-started/README/)

Install the gateway, create routes and secure your API and AI traffic.

## [Ingress Controller](https://apisix.apache.org/docs/ingress-controller/overview/)

Expose Kubernetes services with Ingress, Gateway API and APISIX resources.

## [Plugin Hub](https://apisix.apache.org/plugins/)

Find plugins by capability, then check parameters and examples.

## APIs

- [Create a route](https://apisix.apache.org/docs/apisix/getting-started/configure-routes/) — Match a path and send requests to an upstream.

- [Require an API key](https://apisix.apache.org/docs/apisix/getting-started/key-authentication/) — Identify and authenticate API consumers.

- [Limit requests](https://apisix.apache.org/docs/apisix/getting-started/rate-limiting/) — Set request quotas for individual consumers.

- [Monitor your APIs](https://apisix.apache.org/docs/apisix/tutorials/observe-your-api/) — Inspect traffic, latency and errors.

## AI Gateway

- [Connect a model](https://apisix.apache.org/docs/apisix/plugins/ai-proxy/#examples) — Proxy a request to an LLM provider.

- [Route across models](https://apisix.apache.org/docs/apisix/plugins/ai-proxy-multi/) — Balance requests and configure retries.

- [Limit token usage](https://apisix.apache.org/docs/apisix/plugins/ai-rate-limiting/) — Apply a token budget over a time window.

- [Expose MCP tools](https://apisix.apache.org/docs/apisix/plugins/openapi-to-mcp/) — Turn an OpenAPI operation into an MCP tool.

## Kubernetes

- [Install with Helm](https://apisix.apache.org/docs/ingress-controller/install/) — Deploy the controller to your cluster.

- [Understand Gateway API](https://apisix.apache.org/docs/ingress-controller/concepts/gateway-api/) — Connect Gateways, routes and Services.

- [Publish a Service](https://apisix.apache.org/docs/ingress-controller/getting-started/configure-routes/) — Forward incoming requests to a Service.

- [Browse configuration examples](https://apisix.apache.org/docs/ingress-controller/reference/apisix-ingress-controller/examples/) — Find YAML for common routing scenarios.

## Reference

- [Admin API](https://apisix.apache.org/docs/apisix/admin-api/) — Manage gateway resources over HTTP.

- [APISIX variables](https://apisix.apache.org/docs/apisix/apisix-variable/) — Look up request and response variables.

- [Develop a plugin](https://apisix.apache.org/docs/apisix/plugin-develop/) — Add custom behavior to APISIX.

- [Deployment modes](https://apisix.apache.org/docs/apisix/deployment-modes/) — Choose how to distribute configuration.
