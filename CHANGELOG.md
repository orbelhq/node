# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- The skill `orbel-endpoint` publishes a product with `PUT /products/{id}/publication`, where its example had a verb in the
  path, and says that a path names a thing.

## [1.10.0] - 2026-12-26

### Added

- `AGENTS.md` and the skill `orbel-data` say how to remove, rename or change a background job without losing one.

### Changed

- The core moves to [1.10.0](https://github.com/orbelhq/node-framework/releases/tag/v1.10.0): a worker leaves the jobs that its code
  does not declare, where it counted a failure before, and `orbel jobs status` lists them. A project changes nothing else. An
  alert on the failed jobs should also watch the undeclared ones.

## [1.9.0] - 2026-12-26

### Added

- Jobs at set times, that the core runs from this version with `schedule`. `AGENTS.md` and the skills `orbel-data` and
  `orbel-testing` say how to write and test one.
- `examples/layered` has a job, with its schedule: each night, it deletes the cancelled orders that were placed more than 30 days ago.

### Changed

- The core moves to [1.9.0](https://github.com/orbelhq/node-framework/releases/tag/v1.9.0). A project changes nothing else, and one
  that has the tables of the jobs needs no migration.

## [1.8.0] - 2026-12-26

### Added

- Background jobs, that the core runs from this version. `AGENTS.md` gives their two files, `receipt.job.ts` and `order.jobs.ts`, a
  place in a domain, flat or in layers, and the skills `orbel-data` and `orbel-testing` say how to write and test one.
- `compose.yaml` has a worker, that `COMPOSE_PROFILES=jobs` in `.env` starts beside the API. A project without a job starts none.
- `.env.example` has the settings of the jobs, `JOB_MAX_ATTEMPTS`, `JOB_LEASE` and `JOB_POLL_INTERVAL`, with their defaults.

### Changed

- The core moves to [1.8.0](https://github.com/orbelhq/node-framework/releases/tag/v1.8.0). `orbel check` keeps the storage of a
  domain in its layer, an ORM included, and may refuse code that it took before: `UPGRADE.md` of the core says what to move.

## [1.7.2] - 2026-12-25

### Fixed

- The core moves to [1.7.2](https://github.com/orbelhq/node-framework/releases/tag/v1.7.2): on macOS, `sessions.rotate` with the cache
  files could give a session to several requests that rotate one token at once. A project changes nothing else.

## [1.7.1] - 2026-12-25

### Changed

- The core moves to [1.7.1](https://github.com/orbelhq/node-framework/releases/tag/v1.7.1), whose `orbel check` no longer
  refuses the format of `pnpm-lock.yaml`. A project changes nothing.

### Fixed

- The examples of `DATABASE_URL` in `.env.example` and in the skill `orbel-data` hold no password, even a false one: a
  scan of secrets refused a project that had just been created.

## [1.7.0] - 2026-12-25

### Changed

- The core moves to [1.7.0](https://github.com/orbelhq/node-framework/releases/tag/v1.7.0). A migration whose first line
  is `-- orbel:no-transaction` runs outside a transaction, to add an index to a large table while the API writes, and the
  log says whether an outage comes from the database or from its replica. `orbel migrate` waits a minute at most for
  another process that migrates. A project changes nothing.

## [1.6.0] - 2026-12-25

### Changed

- The core moves to [1.6.0](https://github.com/orbelhq/node-framework/releases/tag/v1.6.0). On MySQL and MariaDB, a
  transaction that changes several rows reads each one as it is stored. While a database only reads, as when another
  server takes over from it, the writes answer `503`, and `/ready`, still `200`, says `"database": "read_only"`.
  A project that keeps its sessions or its counters in the database applies the migration of their table before it
  starts: see the [upgrade guide](https://github.com/orbelhq/node-framework/blob/1.x/UPGRADE.md#from-15-to-16).

## [1.5.1] - 2026-12-25

### Changed

- The core moves to [1.5.1](https://github.com/orbelhq/node-framework/releases/tag/v1.5.1), whose `orbel check` works in a
  workspace of pnpm, and runs the files of the tests one after the other on PostgreSQL and MySQL. A project changes
  nothing.

### Fixed

- `npm install` installs the git hooks only when the project is the root of its repository. In a folder of a larger one,
  such as `apps/api`, it replaced the hooks of the whole repository; outside git, it failed. It now says that it installs
  none. A project made before changes its script `prepare` by hand.

## [1.5.0] - 2026-12-24

### Added

- `.env.example` shows `DATABASE_READ_URL`, optional: a replica of the database, read only where the code asks for it.

### Changed

- The core moves to [1.5.0](https://github.com/orbelhq/node-framework/releases/tag/v1.5.0), which can read a replica of the
  database. A project changes nothing.

## [1.4.0] - 2026-12-24

### Changed

- The core moves to [1.4.0](https://github.com/orbelhq/node-framework/releases/tag/v1.4.0), which can count a limit in
  the database for several instances, deletes the expired sessions of a database, and keeps the values that a database
  refused out of the log.
  Its [upgrade guide](https://github.com/orbelhq/node-framework/blob/1.x/UPGRADE.md#from-13-to-14) says what to look at.
- The image leaves out ESLint and TypeScript: 15 MB of packages, and no longer 63. A package of yours that needs an optional
  one, such as `sharp`, needs `--omit=optional` out of the `Dockerfile`.
- With `docker compose up`, the API has 1 GB of memory at most.

## [1.3.0] - 2026-12-24

### Changed

- The core moves to [1.3.1](https://github.com/orbelhq/node-framework/releases/tag/v1.3.1), which limits every body and what
  a request waits for the database. Its
  [upgrade guide](https://github.com/orbelhq/node-framework/blob/1.x/UPGRADE.md#from-12-to-13) says what to look at.
- `.env.example` names `DATABASE_ACQUIRE_TIMEOUT` and `DATABASE_TIMEOUT`.

### Fixed

- With `docker compose up`, the API starts again after an error that stopped it, and `docker compose down` leaves it the
  time to finish its requests.

## [1.2.0] - 2026-12-24

### Changed

- The core moves to [1.2.1](https://github.com/orbelhq/node-framework/releases/tag/v1.2.1), which brings
  `orbel make seed` and `orbel db reset`.
- The seeds concern the database, not the routes: `orbel db seed` runs every file of `database/seeds/`, in the order of
  their numbers, `0001_users.ts`, and no line names them. A project that calls `.seeds(...)` still works.
- The rules say how a domain calls one in layers: through its service, `order.service.ts`, which that domain has only when
  another one calls it. In layers, the call is in an adapter, behind a port.
- Each file of a domain has the name of its model, then its role: `user.controller.ts`, `user.service.ts`,
  `order.module.ts`, as `orbel make resource` writes them. A project that keeps `controller.ts` still works.

## [1.1.0] - 2026-12-24

The core moves to [1.1.1](https://github.com/orbelhq/node-framework/releases/tag/v1.1.1).

### Changed

- `npm run check` is `orbel check`: the framework holds the steps and the settings that they refuse to loosen. The project no
  longer has `scripts/guard.sh`, `tests/settings.test.ts` nor a script for each step: `npx orbel check lint` runs one.

### Fixed

- Dependabot no longer fails on TypeScript 7, which typescript-eslint does not support yet.
- The skill `orbel-sessions` starts a session with the id of its account, then its values, as `sessions.start` takes them.

## [1.0.0] - 2026-12-23

The first version, with `@orbel/framework` 1.0.0: no version 1.x breaks the code of a project.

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
- `npm run dev` and `npm run start`, which run the API on Node.js, and `npm run build`, which writes it in JavaScript.
- The users in SQLite, or in PostgreSQL or MySQL by `DATABASE_URL`: `npm run dev` and the container apply the migrations
  first.
- `npx orbel db seed`, which adds 20 fake users from the seed of the example.
- `.ai/skills`, what an AI agent reads for each kind of work, with `npx orbel ai install`, and `.mcp.json`, which starts
  `orbel mcp`.
- `.env.example`, and `.env.test` for the tests.
- `UPLOAD_PATH`, the folder of the files that the clients send, `storage/uploads` by default.
- The cache and the sessions in files of `storage/cache`, set by `CACHE_PATH`, `SESSION_LIFETIME` and `SESSION_COOKIE`.
- The email of a user is kept in lowercase: `Ada@Example.com` and `ada@example.com` are one user.
- `docker compose up`, which applies the migrations, then runs the API in a container, with its database, its cache and its sessions in a volume.
- `npx orbel`, the command of the project: `routes`, `openapi`, `check`, `serve`, `up`, `version new` and more.
- `npx orbel make resource`, which writes a domain, its migration and its tests, and `npx orbel make api openapi.json`, which
  does it for each resource of an OpenAPI document.
- The core `@orbel/framework` `1.0.0`, from npm: with sessions, the page `/docs` that sends requests, gzip, a cache,
  files in a form and routes as tools for AI agents.
- Node.js 26 alone: it runs the TypeScript, the tests (`node:test`, with their coverage) and the checks, without Bun.
- `POST /v1/orders/{id}/repeat` in `examples/layered`, whose `Location` is that of the new order, and `412` from the domain itself
  when an order changed since the client read it, and `404` from its own `OrderNotFound`: the port `Orders` names the error
  that any adapter throws.
- The rules of the project (`AGENTS.md`) and the checks that enforce them: `npm run check`, git hooks and CI.
