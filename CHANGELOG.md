# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- The API itself: `src/main.ts`, `src/api.ts`, version 1 and the module `users`, with validated input, pagination,
  filters, `ETag` and `If-Match`, 60 requests a minute per client and an OpenAPI 3.1 document in debug.
- `bun run dev` and `bun run start`, which run the API on Node.js.
- `.env.example`, and `.env.test` for the tests.
- `docker compose up`, which runs the API in a container, with its database in a volume.
- `bunx orbel make resource`, which writes a module, its routes and its tests.
- The package of the core, `0.1.0-alpha.1`, in `vendor/` until it is published on npm: with sessions, the page `/docs`,
  gzip, a cache, files in a form and routes as tools for AI agents.
- The rules of the project (`AGENTS.md`) and the checks that enforce them: `bun run check`, git hooks and CI.
