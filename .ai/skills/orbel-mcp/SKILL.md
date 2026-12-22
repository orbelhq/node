---
name: orbel-mcp
description: Use the MCP servers of an Orbel Node.js API. Use when an agent needs the routes, the OpenAPI document or the checks, or when the API must be callable by AI agents.
---

# MCP

## While writing the project

`.mcp.json` starts `orbel mcp`, a server on the standard input and output, with three tools that answer JSON: `routes`,
`openapi` and `check`. Prefer them to reading files: `routes` lists every route with its input and its method.

## In the API

`mcp: true` in the contract of a route makes it a tool of `POST /mcp` for AI agents: `GET /v1/products` becomes the tool
`get_v1_products`, whose arguments are the path parameters, the query and the fields of the body. A call goes through the
same middlewares, validation, session and controller as an HTTP request. Expose only what an agent should do.
