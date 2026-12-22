---
name: orbel-versioning
description: Version the routes of an Orbel Node.js API and document them. Use when a change would break clients, when adding /v2, or when deprecating a version.
---

# Versions

- `routes/v1.ts` declares version 1, served under `/v1`: one line per module, which calls the routes
  of `routes/v1/products.ts`. A client may also send `Accept-Version: 1` on a path without a prefix.
- A breaking change goes in a new version: `bunx orbel version new` copies the last one, its file and its folder, and declares the
  copy in `routes/api.ts`. Adding a field or a route is not breaking.
- Deprecate an old version: `bunx orbel version deprecate --sunset=2027-07-01 1`. Its responses then carry the headers
  `Deprecation` and `Sunset`.

# Documentation

- `bunx orbel openapi --output=openapi.json` writes the OpenAPI 3.1 document. With `APP_DEBUG=true`,
  http://localhost:8000/docs shows every route.
- The contract of a route gives its input and its output; `summary` names the operation.
