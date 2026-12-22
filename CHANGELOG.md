# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `.ai/skills/orbel-response` and `.ai/skills/orbel-middleware`: what an endpoint returns, and what runs around the requests.
- The section of a version in this file becomes the notes of its GitHub release.
- Validation with [Zod](https://zod.dev): the params and the responses of a module are its schemas.
- The API itself: `src/main.ts`, `routes/api.ts`, version 1 and the module `users`, with validated input, pagination,
  filters, `ETag` and `If-Match`, 60 requests a minute per client and an OpenAPI 3.1 document in debug.
- `routes/api.ts`, the only file of routes: a list of modules for each version. The endpoints of a module are in
  `src/<module>/interface/routes.ts`, answered by its controller.
- A module in `src/<module>/`: a façade and four layers, `interface/`, `application/`, `domain/` and `infrastructure/`.
- `tests/`: `tests/feature/` calls the API as a client does, a file per module, and `tests/unit/` has the folders of `src/`.
- `bun run dev` and `bun run start`, which run the API on Node.js.
- The users in JSON files of `storage/data`, or in a database with `STORAGE_DRIVER=database` and `DATABASE_URL`: the first
  migration is `database/migrations/0001_create_users.sql`.
- `bunx orbel db seed`, which adds 20 fake users from `database/seeds/users.ts`.
- `.ai/skills`, what an AI agent reads for each kind of work, with `bunx orbel ai install`, and `.mcp.json`, which starts
  `orbel mcp`.
- `.env.example`, and `.env.test` for the tests.
- `UPLOAD_PATH`, the folder of the files that the clients send, `storage/uploads` by default.
- The cache and the sessions in files of `storage/cache`, set by `CACHE_PATH`, `SESSION_LIFETIME` and `SESSION_COOKIE`.
- `docker compose up`, which runs the API in a container, with its database, its cache and its sessions in a volume.
- `bunx orbel`, the command of the project: `routes`, `openapi`, `check`, `serve`, `up`, `version new` and more.
- `bunx orbel make resource`, which writes a module, its routes and its tests, and `bunx orbel make api openapi.json`, which
  does it for each resource of an OpenAPI document.
- The core `@orbel/framework` `0.1.0-alpha.2`, from npm: with sessions, the page `/docs` that sends requests, gzip, a cache,
  files in a form and routes as tools for AI agents.
- The rules of the project (`AGENTS.md`) and the checks that enforce them: `bun run check`, git hooks and CI.
