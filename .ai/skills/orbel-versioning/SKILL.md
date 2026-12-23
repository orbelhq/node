---
name: orbel-versioning
description: Version the routes of an Orbel Node.js API and document them. Use when a change would break clients, when adding /v2, or when deprecating a version.
---

# Versions

- The list `v1` of `bootstrap/routes.ts` is version 1, served under `/v1`: the routes of each domain, `productsRoutes`. A client may also send `Accept-Version: 1` on a path without a prefix.
- A breaking change goes in a new version: `bunx orbel version new` copies the last list as `v2` and
  declares it with `app.version(2, ...v2)`. Give the domain that breaks a function `productsRoutesV2`, and list it in `v2` in
  place of `productsRoutes`. Adding a field or a route is not breaking.
- Deprecate an old version: `bunx orbel version deprecate --sunset=2027-07-01 1`. Its responses then carry the headers
  `Deprecation` and `Sunset`.

# Documentation

- `bunx orbel openapi --output=openapi.json` writes the OpenAPI 3.1 document. With `APP_DEBUG=true`,
  http://localhost:8000/docs shows every route.
- `query`, `body`, `returns` and `creates` of a route give its input and its output; `summary` names the operation.
