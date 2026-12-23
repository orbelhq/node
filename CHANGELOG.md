# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `.ai/skills/orbel-response` and `.ai/skills/orbel-middleware`: what an endpoint returns, and what runs around the requests.
- The section of a version in this file becomes the notes of its GitHub release.
- Validation with [Zod](https://zod.dev): the params and the responses of a domain are its schemas.
- The API itself: `src/main.ts`, `bootstrap/`, version 1 and an example, the domain `users`, with validated input, pagination,
  filters, `ETag` and `If-Match`, 60 requests a minute per client and an OpenAPI 3.1 document in debug.
- `POST /v1/users/{id}/deactivate`, the example of a business rule: refused with 409 the second time.
- `bootstrap/app.ts`, what every domain shares, and `bootstrap/routes.ts`, a list of domains for each version.
- An empty `src/`: `orbel make resource` writes the first domain. `examples/flat` shows the users, a file per role, and
  `examples/layered` the orders, whose rules are pure TypeScript and which are placed once per
  `Idempotency-Key`. The CI checks both as projects.
- A domain in a flat folder, `src/<domain>/`, with a file per role: `routes.ts`, `controller.ts`, `params.ts`,
  `response.ts`, `service.ts` and the model.
- `tests/feature/`, which calls the API as a client does, a file per domain.
- `bun run dev` and `bun run start`, which run the API on Node.js.
- The users in SQLite, or in PostgreSQL or MySQL by `DATABASE_URL`: `bun run dev` and the container apply the migrations
  first.
- `bunx orbel db seed`, which adds 20 fake users from the seed of the example.
- `.ai/skills`, what an AI agent reads for each kind of work, with `bunx orbel ai install`, and `.mcp.json`, which starts
  `orbel mcp`.
- `.env.example`, and `.env.test` for the tests.
- `UPLOAD_PATH`, the folder of the files that the clients send, `storage/uploads` by default.
- The cache and the sessions in files of `storage/cache`, set by `CACHE_PATH`, `SESSION_LIFETIME` and `SESSION_COOKIE`.
- The email of a user is kept in lowercase: `Ada@Example.com` and `ada@example.com` are one user.
- `docker compose up`, which applies the migrations, then runs the API in a container, with its database, its cache and its sessions in a volume.
- `bunx orbel`, the command of the project: `routes`, `openapi`, `check`, `serve`, `up`, `version new` and more.
- `bunx orbel make resource`, which writes a domain, its migration and its tests, and `bunx orbel make api openapi.json`, which
  does it for each resource of an OpenAPI document.
- The core `@orbel/framework` `0.1.0-alpha.5`, from npm: with sessions, the page `/docs` that sends requests, gzip, a cache,
  files in a form and routes as tools for AI agents.
- The rules of the project (`AGENTS.md`) and the checks that enforce them: `bun run check`, git hooks and CI.
