<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/art/orbel-logotype-reverse.svg">
    <img src=".github/art/orbel-logotype.svg" alt="Orbel" width="260">
  </picture>
</p>

<p align="center"><strong>Production APIs, domain by domain.</strong></p>

<p align="center">
  <a href="https://github.com/orbelhq/node/actions/workflows/ci.yml"><img src="https://github.com/orbelhq/node/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License"></a>
</p>

## About Orbel

This is the starting point of a new API with [Orbel for Node.js](https://github.com/orbelhq/node-framework), an open
source framework for JSON APIs, organised by business domain. It starts empty, with its tests and a Docker setup:
`orbel make resource` writes your first domain, and [`examples/`](examples) shows two.

> **Warning:** Version 0.x is an alpha: its API may still change. It is not ready for production.

## Getting Started

You need Node.js 26 or later, which runs the API, and [Bun](https://bun.sh) 1.5, which installs and tests it.

```bash
git clone https://github.com/orbelhq/node my-api
cd my-api
bun install            # also installs the git hooks
cp .env.example .env
bunx orbel make resource Product name:string price:number
bun run dev            # applies the migrations, then serves the API
```

Then try it:

```bash
curl localhost:8000/v1/products -H 'Content-Type: application/json' -d '{"name": "Lamp", "price": 35.5}'
curl 'localhost:8000/v1/products?sort=-id'
curl localhost:8000/openapi.json
```

http://localhost:8000/docs shows every route in a browser, with a form that sends a request to it.

## Project Structure

| Path                   | What it holds                                                        |
| ---------------------- | -------------------------------------------------------------------- |
| `bootstrap/app.ts`     | What every domain shares: the middlewares, the limit of each client  |
| `bootstrap/routes.ts`  | The domains of each version, a line each, then the seeds             |
| `src/<domain>/`        | A domain. `src/` holds nothing else, but the two files that start it |
| ↳ `routes.ts`          | Its endpoints                                                        |
| ↳ `controller.ts`      | What answers each of them                                            |
| ↳ `params.ts`          | What a client may send, validated                                    |
| ↳ `response.ts`        | The public JSON                                                      |
| ↳ `service.ts`         | The use cases                                                        |
| ↳ `<model>.ts`         | The model, with its rules                                            |
| `database/migrations/` | The tables of the database, one `.sql` file per change               |
| `database/seeds/`      | The fake rows of `orbel db seed`, a file per domain                  |
| `tests/`               | `feature/` calls the API as a client does, `unit/` tests the rules   |
| `src/main.ts`          | The process: reads the environment, serves until SIGTERM             |
| `src/orbel.ts`         | The command `orbel` of the project                                   |
| `.ai/skills/`          | What an AI agent reads to add a domain, a route or a migration       |

Two examples show a domain, each one with its migration and its tests. Copy one over the project to run it,
`cp -R examples/flat/. .`, or delete `examples/`:

- [`examples/flat`](examples/flat): the users, a file per role. It is the form that `orbel make resource` writes.
- [`examples/layered`](examples/layered): the orders, whose rules are pure TypeScript, in `domain/`, `application/`,
  `infrastructure/` and `http/`.

[AGENTS.md](AGENTS.md) explains where code goes and the limits it keeps, for humans and coding agents.
`bun run check` verifies the work, as CI does.

## Adding a Resource

```bash
bunx orbel make resource Product name:string price:number
bunx orbel migrate
```

This writes the domain `src/products/`, its migration and its tests, and adds `productsRoutes` to the last version of
`bootstrap/routes.ts`. A field is a `string`, `email`, `url`, `uuid`, `date`, `datetime`, `integer`, `number` or `boolean`.

When the API is designed first, write its OpenAPI document in JSON, then:

```bash
bunx orbel make api openapi.json
```

This writes the same domain for each `POST /v1/products` of the document, with the fields of its JSON body. It leaves
the domains that exist alone, and says what it could not write, and why.

## Commands

| Command                                              | What it does                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------- |
| `bunx orbel list`                                    | List the commands                                                   |
| `bunx orbel routes`                                  | List the routes of every version                                    |
| `bunx orbel openapi --output=openapi.json`           | Write the OpenAPI 3.1 document                                      |
| `bunx orbel check`                                   | Run every check, as `bun run check` does                            |
| `bunx orbel serve`                                   | Serve the API                                                       |
| `bunx orbel migrate`                                 | Apply the migrations of `database/migrations`                       |
| `bunx orbel db seed`                                 | Fill the tables with fake rows                                      |
| `bunx orbel make migration create_products`          | Write the next migration                                            |
| `bunx orbel mcp`                                     | Give the routes, the OpenAPI document and the checks to an AI agent |
| `bunx orbel ai install`                              | Copy the skills of `.ai/skills` where the AI agents read them       |
| `bunx orbel up`                                      | Start the API with Docker                                           |
| `bunx orbel version new`                             | Start the next version of the API from the last one                 |
| `bunx orbel version deprecate --sunset=2027-07-01 1` | Announce the end of a version to its clients                        |

Add `--json` to any command for an output that a program reads.

## The Database

The rows live in SQLite, in `storage/database.sqlite`: it is included in Node.js, so there is nothing to install. For
PostgreSQL or MySQL, the code of the domains stays the same:

1. Install the driver: `bun add pg` or `bun add mysql2`.
2. Give it to the API in `bootstrap/app.ts`:

   ```ts
   import { postgres } from '@orbel/framework/postgres';

   return new App(config, [postgres]).use(throttle({ requests: 60, seconds: 60 }));
   ```

3. Set `DATABASE_URL` in `.env`, and write the migrations in its SQL.

| Database   | The column `id`                                      |
| ---------- | ---------------------------------------------------- |
| SQLite     | `id INTEGER PRIMARY KEY AUTOINCREMENT`               |
| PostgreSQL | `id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY` |
| MySQL      | `id BIGINT AUTO_INCREMENT PRIMARY KEY`               |

A MySQL server without TLS on your computer also needs `?allowPublicKeyRetrieval=true` at the end of `DATABASE_URL`.

## In a Container

```bash
docker compose up --build
```

A first container applies the migrations, then the API answers on http://localhost:8000 with the settings of `.env`, as a user without
rights, and keeps its data in a volume. Without `.env`, it runs in production mode.

## Before Going Online

The routes that `orbel make resource` writes are open to anyone: protect those that change data with a session. The skill [orbel-sessions](.ai/skills/orbel-sessions/SKILL.md) shows how. Keep `APP_DEBUG=false` on a server,
and set `APP_HOSTS`. Each client may send 60 requests a minute, as `bootstrap/app.ts` says. Behind a proxy, set
`TRUSTED_PROXIES`: otherwise every client shares the limit of the proxy address. `GET /health` answers while the API runs,
and `GET /ready` answers `503` while its database is down, for a load balancer.

## Documentation

The guide on [orbelhq.com](https://orbelhq.com) covers PHP and Go today; the one for Node.js is not written yet. Until
then, the skills of [`.ai/skills/`](.ai/skills) explain each task, and the [README of the
core](https://github.com/orbelhq/node-framework#readme) lists its features.

## Contributing

Thank you for considering contributing to Orbel! Read the [contribution guide](CONTRIBUTING.md). Questions, bugs and
ideas go to the [issues of php-framework](https://github.com/orbelhq/php-framework/issues), whatever the language.

## Code of Conduct

To keep the Orbel community welcoming to all, please read and respect the
[Code of Conduct](https://github.com/orbelhq/.github/blob/main/CODE_OF_CONDUCT.md).

## Security Vulnerabilities

Please do not open a public issue for a security problem: follow the
[security policy](https://github.com/orbelhq/node-framework/security/policy).

## License

Orbel is open source software licensed under the [MIT license](LICENSE).
