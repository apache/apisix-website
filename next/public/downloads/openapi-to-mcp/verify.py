# Licensed under the Apache License, Version 2.0 (the "License").
# https://www.apache.org/licenses/LICENSE-2.0
"""Check the local OpenAPI to MCP example using the official MCP Python SDK."""

import asyncio
import json

import httpx
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client


async def get_jobs(http):
    # A fresh Prometheus can answer successfully before its first scrape.
    async with asyncio.timeout(60):
        while True:
            try:
                response = await http.get("http://127.0.0.1:19890/api/v1/label/job/values")
            except httpx.ConnectError:
                response = None
            if response is not None and response.status_code != 503:
                response.raise_for_status()
                data = response.json()
                if data == {"status": "success", "data": ["prometheus"]}:
                    return data
                if data != {"status": "success", "data": []}:
                    raise RuntimeError("Unexpected job labels. Check the Prometheus instance.")
            await asyncio.sleep(1)


async def main():
    async with httpx.AsyncClient(trust_env=False, timeout=15) as http:
        direct = await get_jobs(http)
        endpoint = "http://127.0.0.1:19880/mcp"
        async with http.stream("GET", endpoint, headers={"Accept": "text/event-stream"}) as probe:
            if probe.status_code != 405:
                raise RuntimeError(f"Expected HTTP 405 on GET /mcp, got {probe.status_code}.")
        async with streamable_http_client(endpoint, http_client=http) as (read, write, _):
            async with ClientSession(read, write) as session:
                await session.initialize()
                tools = (await session.list_tools()).tools
                if [t.name for t in tools] != ["listLabelValues"]:
                    raise RuntimeError("Expected only the listLabelValues tool.")
                schema = tools[0].inputSchema
                if (
                    schema["required"] != ["name"]
                    or schema["properties"]["name"].get("enum") != ["job"]
                ):
                    raise RuntimeError("Expected a required name parameter restricted to job.")
                print("tools/list: listLabelValues")

                result = await session.call_tool("listLabelValues", {"name": "job"})
                if result.isError:
                    raise RuntimeError(result.content)
                response = json.loads(result.content[0].text)
                if response["status"] != 200 or response["data"] != direct:
                    raise RuntimeError("The tool result differs from the Prometheus response.")
                print("tools/call: matches Prometheus", response["data"]["data"])

                missing = await session.call_tool("listLabelValues", {})
                if not (
                    missing.isError
                    and 'property "name" is required' in missing.content[0].text
                ):
                    raise RuntimeError("Expected a missing name error.")
                print("tools/call: rejected missing name")


if __name__ == "__main__":
    asyncio.run(main())
