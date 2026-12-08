---
title: "Control retries for metered upstream lookups in Apache APISIX"
authors:
  - name: "Zhang Bo"
    title: "EasyDown maintainer"
    url: "https://github.com/Mr-ZhangBo"
    image_url: "https://raw.githubusercontent.com/Mr-ZhangBo/website/2d13d15b1254ebf04706f3c486c712b36edae412/content/authors/zhang-bo/zhang-bo.jpg"
keywords:
  - Apache APISIX
  - API Gateway
  - upstream retries
  - metered API
  - fault injection
description: "Reproduce a failed response from a metered upstream in Apache APISIX and compare how one retry and zero retries affect the number of upstream calls."
tags: [Ecosystem]
---

A gateway can recover from an upstream connection failure by trying another node. For a metered API, the first node may already have recorded usage before the connection failed. A successful retry can leave the caller with one response while the upstream receives the same lookup twice.

<!--truncate-->

I maintain EasyDown. The [EasyDown API documentation](https://easydown.org/docs/en/api) describes a metered public-post lookup that illustrates why the number of upstream attempts matters. The following experiment uses two local fixtures in place of a live API. Its paths, response, and usage log belong to the fixture.

## Set up a file-driven gateway

Create a directory and save the four files below. Apache APISIX runs in file-driven standalone mode, with the gateway bound to a loopback port on the host. Both routes use the same priority order. Only the upstream retry budget changes.

Save this as `config.yaml`.

```yaml
apisix:
  node_listen: 9080
deployment:
  role: data_plane
  role_data_plane:
    config_provider: yaml
```

Save this as `apisix.yaml`. Keep the `#END` marker at the end of the file.

```yaml
routes:
  - id: retry-on
    uri: /retry-on
    methods: [GET]
    upstream:
      type: roundrobin
      retries: 1
      nodes:
        - host: fixture
          port: 8081
          weight: 1
          priority: 10
        - host: fixture
          port: 8082
          weight: 1
          priority: 0
  - id: retry-off
    uri: /retry-off
    methods: [GET]
    upstream:
      type: roundrobin
      retries: 0
      nodes:
        - host: fixture
          port: 8081
          weight: 1
          priority: 10
        - host: fixture
          port: 8082
          weight: 1
          priority: 0
#END
```

Save this as `fixture.py`. The primary records the lookup and closes the connection before writing response headers. The secondary records the same path and returns a JSON response. An attempt recorded here represents a completed upstream side effect for the purposes of the experiment.

```python
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread


class Fixture(BaseHTTPRequestHandler):
    def do_GET(self):
        trace_id = self.headers.get("X-Test-Run", "-")
        if self.server.server_port == 8081:
            print(f"{trace_id} {self.path} primary lookup recorded", flush=True)
            self.close_connection = True
            return

        print(f"{trace_id} {self.path} secondary lookup recorded", flush=True)
        body = b'{"result":"secondary"}'
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_args):
        pass


primary = ThreadingHTTPServer(("0.0.0.0", 8081), Fixture)
secondary = ThreadingHTTPServer(("0.0.0.0", 8082), Fixture)
Thread(target=primary.serve_forever, daemon=True).start()
secondary.serve_forever()
```

Save this as `compose.yaml`.

```yaml
services:
  fixture:
    image: python:3.12-slim
    command: ["python", "-u", "/fixture.py"]
    volumes:
      - ./fixture.py:/fixture.py:ro
  gateway:
    image: apache/apisix:3.21.0-debian
    depends_on: [fixture]
    ports:
      - "127.0.0.1::9080"
    volumes:
      - ./config.yaml:/usr/local/apisix/conf/config.yaml:ro
      - ./apisix.yaml:/usr/local/apisix/conf/apisix.yaml:ro
```

## Compare what the caller sees with what the upstream did

Start the fixture and gateway. Once the containers are running, resolve the port assigned by Docker.

```sh
docker compose up -d
gateway="http://$(docker compose port gateway 9080)"
curl -sS -w '\nHTTP %{http_code}\n' -H 'X-Test-Run: demo' "$gateway/retry-on"
curl -sS -w '\nHTTP %{http_code}\n' -H 'X-Test-Run: demo' "$gateway/retry-off"
docker compose logs --no-log-prefix fixture
```

For the connection failure this fixture simulates, `retries: 1` gives APISIX one additional attempt. In the local run, the caller received HTTP 200 from the secondary. With `retries: 0`, the upstream failure reached the caller as HTTP 502. The matching lines in the fixture log show how many requests reached the upstream.

```text
demo /retry-on primary lookup recorded
demo /retry-on secondary lookup recorded
demo /retry-off primary lookup recorded
```

The log shows a single primary attempt for `/retry-off`, even though the caller sees a failure. A failed HTTP response alone cannot tell the client whether that attempt already had an effect.

When you finish, run `docker compose down` from the demo directory.

## Set retry policy per endpoint

Review the API contract before choosing a retry budget. A GET request can still count against usage limits, so choosing by HTTP method alone misses part of the behavior. For an endpoint that supports an idempotency key, preserve that key across retries and verify its scope and lifetime. For a metered endpoint without a documented deduplication guarantee, treat a failure after dispatch as an unknown outcome. Decide whether to reconcile it before asking the client to repeat the lookup.

Keep retries available for routes whose upstream semantics allow them. Separating those routes makes it possible to tune availability without silently increasing the number of attempts on metered lookups.

*I ran the example locally with Apache APISIX 3.21.0 and synthetic traffic. AI assisted with drafting.*
