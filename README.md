# Orbel for Node.js — skeleton

The starting point of an Orbel API in TypeScript: a versioned, validated and documented JSON API, with a first module to
copy. The core is [orbelhq/node-framework](https://github.com/orbelhq/node-framework).

This is an alpha: the API of the framework may still change, and the core is not on npm yet. Its package is in `vendor/`.

## Getting started

You need Node.js 26 or later, which runs the API, and [Bun](https://bun.sh) 1.5, which installs and tests it.

```sh
git clone https://github.com/orbelhq/node my-api
cd my-api
bun install            # also installs the git hooks
cp .env.example .env
bun run dev
```

Then try it:

```sh
curl localhost:8000/v1/users -H 'Content-Type: application/json' \
  -d '{"email": "ada@example.com", "name": "Ada"}'
curl 'localhost:8000/v1/users?sort=-id'
curl localhost:8000/openapi.json
```

http://localhost:8000/docs shows every route in a browser.

## Adding a resource

```sh
bunx orbel make resource Product name:string price:number
```

This writes the module `src/products/`, with its model, params, service and controller, and its routes
`routes/products.ts`, all with their tests, and adds them to version 1. A field is a `string`, `email`, `url`, `uuid`,
`date`, `datetime`, `integer`, `number` or `boolean`.

## Commands

| Command                                              | What it does                                        |
| ---------------------------------------------------- | --------------------------------------------------- |
| `bunx orbel list`                                    | List the commands                                   |
| `bunx orbel routes`                                  | List the routes of every version                    |
| `bunx orbel openapi --output=openapi.json`           | Write the OpenAPI 3.1 document                      |
| `bunx orbel check`                                   | Run every check, as `bun run check` does            |
| `bunx orbel serve`                                   | Serve the API                                       |
| `bunx orbel up`                                      | Start the API with Docker                           |
| `bunx orbel version new`                             | Start the next version of the API from the last one |
| `bunx orbel version deprecate --sunset=2027-07-01 1` | Announce the end of a version to its clients        |

Add `--json` to any command for an output that a program reads.

## In a container

```sh
docker compose up --build
```

The API answers on http://localhost:8000 with the settings of `.env`, as a user without rights, and keeps its database
in a volume. Without `.env`, it runs in production mode.

## Where things are

| Path                   | Holds                                                               |
| ---------------------- | ------------------------------------------------------------------- |
| `routes/api.ts`        | The middlewares, and one line per version                           |
| `routes/v1.ts`         | Version 1: one line per module                                      |
| `routes/users.ts`      | The routes of the users: one line per route                         |
| `src/users/`           | The model `user.ts`, its validated `params.ts` and its `service.ts` |
| `src/users/interface/` | The controller and the public JSON                                  |
| `src/main.ts`          | The process: reads the environment, serves until SIGTERM            |
| `src/orbel.ts`         | The command `orbel` of the project                                  |

[AGENTS.md](AGENTS.md) explains where code goes and the limits it keeps, for humans and coding agents.
`bun run check` verifies the work, as CI does.

## License

[MIT](LICENSE)
