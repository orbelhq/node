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

This writes the module `src/modules/products/`, with its tests, and adds its routes to version 1. A field is a `string`,
`email`, `url`, `uuid`, `date`, `datetime`, `integer`, `number` or `boolean`.

## In a container

```sh
docker compose up --build
```

The API answers on http://localhost:8000 with the settings of `.env`, as a user without rights, and keeps its database
in a volume. Without `.env`, it runs in production mode.

## Where things are

| Path                             | Holds                                                    |
| -------------------------------- | -------------------------------------------------------- |
| `src/main.ts`                    | The process: reads the environment, serves until SIGTERM |
| `src/api.ts`                     | The middlewares, and one line per version                |
| `src/routes/v1.ts`               | Version 1: one line per module                           |
| `src/modules/users/application/` | The model, its validated params and its service          |
| `src/modules/users/interface/`   | The routes and the public JSON                           |

[AGENTS.md](AGENTS.md) explains where code goes and the limits it keeps, for humans and coding agents.
`bun run check` verifies the work, as CI does.

## License

[MIT](LICENSE)
