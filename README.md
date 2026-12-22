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
source framework for JSON APIs, organised by business domain. It comes with an example `users` module, its tests and a
Docker setup, so you can run your API and add your own endpoints right away.

> **Warning:** Version 0.x is an alpha: its API may still change. It is not ready for production.

## Getting Started

You need Node.js 26 or later, which runs the API, and [Bun](https://bun.sh) 1.5, which installs and tests it.

```bash
git clone https://github.com/orbelhq/node my-api
cd my-api
bun install            # also installs the git hooks
cp .env.example .env
bun run dev
```

Then try it:

```bash
curl localhost:8000/v1/users -H 'Content-Type: application/json' \
  -d '{"email": "ada@example.com", "name": "Ada"}'
curl 'localhost:8000/v1/users?sort=-id'
curl localhost:8000/openapi.json
```

http://localhost:8000/docs shows every route in a browser, with a form that sends a request to it.

## Project Structure

| Path                         | What it holds                                                  |
| ---------------------------- | -------------------------------------------------------------- |
| `routes/api.ts`              | The middlewares, and one line per version                      |
| `routes/v1.ts`, `routes/v1/` | The routes of version 1, a file per module, `users.ts`         |
| `src/users/index.ts`         | The façade: what the routes and the other modules use          |
| `src/users/interface/`       | The controller and the public JSON                             |
| `src/users/application/`     | The use cases, their validated params and the fake rows        |
| `src/users/domain/`          | The model                                                      |
| `src/users/infrastructure/`  | The access to the table                                        |
| `database/migrations/`       | The tables of the database, one `.sql` file per change         |
| `.ai/skills/`                | What an AI agent reads to add a module, a route or a migration |
| `tests/feature/`             | The tests that call the API, a file per module                 |
| `tests/unit/`                | The tests of each file of `src/`, at the same path             |
| `src/main.ts`                | The process: reads the environment, serves until SIGTERM       |
| `src/orbel.ts`               | The command `orbel` of the project                             |

[AGENTS.md](AGENTS.md) explains where code goes and the limits it keeps, for humans and coding agents.
`bun run check` verifies the work, as CI does.

## Adding a Resource

```bash
bunx orbel make resource Product name:string price:number
```

This writes the module `src/products/`, with its controller, service, params, model and table, and its routes in
`routes/v1/products.ts`, all with their tests. The core `0.1.0-alpha.1` still writes its former layout: until the next release,
move the files and the tests as `users` has them. A field is a `string`, `email`, `url`, `uuid`,
`date`, `datetime`, `integer`, `number` or `boolean`.

When the API is designed first, write its OpenAPI document in JSON, then:

```bash
bunx orbel make api openapi.json
```

This writes the same module for each `POST /v1/products` of the document, with the fields of its JSON body. It leaves
the modules that exist alone, and says what it could not write, and why.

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

## From JSON Files to a Database

The API starts with one JSON file per table, in `storage/data`: nothing to install, and a new field needs no migration.
One process at a time writes them. When the model settles, move to a database without a change of the code:

1. Describe each table in `database/migrations`: `0001_create_users.sql` is there, for SQLite.
2. Set `STORAGE_DRIVER=database` and `DATABASE_URL` in `.env`.
3. Run `bunx orbel migrate`. The rows of the JSON files stay where they are: they are not copied.

SQLite is included in Node.js. For PostgreSQL or MySQL, install its driver (`bun add pg` or `bun add mysql2`), give it
to the API in `routes/api.ts`, and write the migrations in its SQL:

```ts
import { postgres } from '@orbel/framework/postgres';

const app = new App(config, [postgres]);
```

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

The API answers on http://localhost:8000 with the settings of `.env`, as a user without rights, and keeps its data
in a volume. Without `.env`, it runs in production mode. With a
database, apply the migrations with `docker compose run --rm api node src/orbel.ts migrate`.

## Before Going Online

The users routes of `routes/v1/users.ts` are an example, open to anyone: protect those that change data with a session, or
remove them. The skill [orbel-sessions](.ai/skills/orbel-sessions/SKILL.md) shows how.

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
