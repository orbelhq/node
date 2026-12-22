# AGENTS.md

The single source of rules for every agent and every human. `CLAUDE.md`, `.github/copilot-instructions.md` and
`.cursor/rules/project.mdc` only point here.

This is the skeleton of the Orbel framework for Node.js: an API built with `@orbel/framework`, written in TypeScript,
that only serves JSON. The framework itself never lives here. The module `users` shows how a domain is written: replace it with yours.

## Verify

A task is finished only when `bun run check` passes. It runs, in order: Prettier, `tsc --noEmit`, ESLint,
`scripts/guard.sh`, `bun test` with coverage and `bun audit`. CI runs the same command. `bun install` installs the
git hooks: the fast checks before each commit, `bun run check` before each push. Bun is the toolchain (pinned in
`packageManager`); the code runs on Node.js (`engines`). A step you could not run is reported as not run, with its
cause, never as passed.

| Task                                                  | Command                                                     |
| ----------------------------------------------------- | ----------------------------------------------------------- |
| Verify                                                | `bun run check`                                             |
| One step                                              | `bun run format`, `types`, `lint`, `guard`, `test`, `audit` |
| Format                                                | `bunx prettier --write .`                                   |
| Write a module, its routes and its tests              | `bunx orbel make resource Product name:string`              |
| Write the modules of an OpenAPI document              | `bunx orbel make api openapi.json`                          |
| List the routes, with their input for a program       | `bunx orbel routes`, with `--json`                          |
| Give the skills of `.ai/skills` to your AI agent      | `bunx orbel ai install`                                     |
| Start or deprecate a version of the API               | `bunx orbel version new`, `bunx orbel version deprecate 1`  |
| Serve the API, and start again at each change         | `bun run dev`                                               |
| Serve the API                                         | `bun run start`                                             |
| Read the OpenAPI 3.1 document (with `APP_DEBUG=true`) | http://localhost:8000/openapi.json                          |
| Try the routes on a page (with `APP_DEBUG=true`)      | http://localhost:8000/docs                                  |

## Limits (blocking: `bun run check`)

| Rule                                                                                                     | Limit     | Checked by                                     |
| -------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------- |
| Cyclomatic complexity of a function                                                                      | 3         | ESLint `complexity`                            |
| Statements in a function                                                                                 | 8         | ESLint `max-statements`                        |
| Lines of a function                                                                                      | 20        | ESLint `max-lines-per-function`                |
| Nesting of blocks (`if`, loops, `switch`, `try`) in a function                                           | 1         | ESLint `max-depth`                             |
| Nesting with a function literal in a function (a closure counts as a block)                              | 1         | ESLint `no-restricted-syntax`                  |
| Parameters of a constructor                                                                              | 2         | ESLint `no-restricted-syntax`                  |
| Vague names: `data`, `item(s)`, `temp`, `tmp`, `helper(s)`, `manager(s)`, `util(s)`, `foo`, `bar`, `baz` | 0         | ESLint `no-restricted-syntax`, guard for files |
| An import that crosses a façade or a layer (see Where code goes), or a dynamic `import()`                | 0         | ESLint, guard for the module layout            |
| Parameters of any function                                                                               | 4         | ESLint `@typescript-eslint/max-params`         |
| Lines of a file / characters of a line                                                                   | 300 / 120 | ESLint `max-lines`, `max-len`, Prettier        |
| Covered lines and functions of every file a test loads                                                   | 100%      | `bun test` (`bunfig.toml`)                     |

- The limits hold for tests too. An `else if` continues its `if` and does not nest. A test file is flat: a
  `describe` around a `test` already nests two function literals, so name the cases instead; pass a named function
  to `expect(...).toThrow()`.
- A vague word counts as a whole name or a word of one, wherever the name is declared: `userData`, `$data`,
  `RAW_DATA`, `#helper`, `progressBar`; not `database` nor `TEMPLATE`. Object keys and type members are not
  checked: they spell the wire contract (`data`, `meta`). Destructure under a name of role: `const { data: user }`.
- The tests of the settings, in `tests/`, lint every TypeScript file with the same rules, keep every rule of the presets
  an error, pin the limits above and the settings of `tsconfig.json`, `bunfig.toml`, `.prettierrc.json` and `package.json`, and
  show each limit and each layer rule refusing code. Loosening one fails `bun test`.

## Never

Blocking, refused by `bun run check`:

- A directive that quiets a check: `eslint-disable`, `/* eslint */`, `oxlint-disable`, `biome-ignore`,
  `prettier-ignore`, `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, a coverage ignore. No justification makes one
  acceptable: fix the cause.
- A rule turned off or down to a warning, an override for some files, an ignored file, a second configuration or
  an ignore file of a tool, a raised limit, a lower coverage, a changed script of `package.json`.
- A test left out: `only`, `skip`, `todo`, `if`, `failing` and their forms, `xit`, `xtest`, `xdescribe`.
- The `Bun` global or a `bun` import outside `bun:test`: the code runs on Node.js.
- A test out of `tests/`, or a source file of `src/` without its test in `tests/unit/`, at the same path, importing it
  (`src/users/domain/user.ts` → `tests/unit/users/domain/user.test.ts`): coverage only sees the files a test loads.
- A list of debt or of exceptions: the code starts within the limits and stays there.

These cannot be checked by a tool; the reviewer refuses the pull request:

- Change `scripts/guard.sh`, `tests/`, `.githooks/`, `.github/` or a setting of a tool without a reason the pull
  request states: CI runs the copy of the pull request, so these files are only as safe as their review.
- Claim a file, symbol, API, CVE, metric or command you did not observe in the repository or a real tool output.
- Weaken, delete or mock away a test so that it passes, or remove a security or quality requirement.
- Write code whose only purpose is to quiet a check.
- Keep dead code, an unreachable branch, an unused export or commented-out code.
- Add a speculative abstraction, a factory, an empty layer, an interface with one implementation, or a feature that
  the task did not ask for.
- Reach Bun, HTTP or a module by a road ESLint cannot see (`createRequire`, `globalThis['fetch']`), or nest blocks
  in code that runs at the top level of a module.

## Parity

For the repository `orbelhq/node` only: a project made from it deletes this section and
`.github/workflows/parity.yml`. The skeletons of all languages share one approach: the same split of a domain, the same
folders, the same names for the same concepts. [The table of the skeletons](https://github.com/orbelhq/.github/blob/main/parity/skeletons.md)
says where each one keeps each concept.

- A version differs only where an idiom or the official tools of its language require it; the table names that reason
  (`idiom:`). Any other difference is a drift to fix (`gap:`), never a choice.
- A new folder or file enters the table first. Blocking, in CI (`Parity`): a file that no concept holds, or a file of
  the table that is missing. In review: names and behaviour, which no tool compares.

## Where code goes

`src/main.ts` starts the process and `src/orbel.ts` the command `orbel`. `routes/api.ts` holds the middlewares, one
line per version and the seeds. A version is `routes/v1.ts`, one line per module, and a file per module in
`routes/v1/`, `users.ts`, with its routes.

Every test is in `tests/`. `tests/feature/` calls the API as a client does: a file per module, `users.test.ts`, one for the
API itself, `api.test.ts`, one for the database, `database.test.ts`. `tests/unit/` has the folders of `src/` and tests each
file alone. The tests of the settings of the tools are at the root of `tests/`.

Each domain is a module of `src/<module>/`: a façade and four layers, always there. Other code reaches it through its
façade only.

| Part           | Path                           | Holds                                                                                                                                                                |
| -------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Façade         | `src/<module>/index.ts`        | What other modules and the routes may use, and nothing else                                                                                                          |
| Interface      | `src/<module>/interface/`      | The HTTP side: `controller.ts`; `response.ts`, the public JSON; `contracts.ts`, what each route reads and answers                                                    |
| Application    | `src/<module>/application/`    | The use cases, `service.ts`, that every other module goes through; `params.ts`, the Zod schemas of what a client sends; `seed.ts`, its fake rows for `orbel db seed` |
| Domain         | `src/<module>/domain/`         | The model, `<model>.ts`                                                                                                                                              |
| Infrastructure | `src/<module>/infrastructure/` | The access to its table, `table.ts`                                                                                                                                  |

- A module holds `index.ts` and its four layers, and nothing else (guard).
- `interface/` calls `application/`, which calls `infrastructure/`; each may use `domain/`, which uses none. Outside
  `interface/` and the façade, a module knows nothing of
  HTTP: no `http`, `http2`, `https`, `net` or `tls` module (with or without `node:`), no `@orbel/framework`, no `fetch`,
  `Headers`, `Request` or `Response`. It may use `zod`,
  `@orbel/framework/store`, and `@orbel/framework/database` with `kysely` for a query that a table does not have.
- A module is imported as `#<module>` (the `imports` map of `package.json` points it at the façade), never by a
  relative path out of a module, the routes or the root of `src/`, and never past its façade (`#<module>/...`).
- Dependencies are explicit: a service receives what it uses in its constructor, at most 2 parameters.
- No second model, repository interface or event without a need: the layers separate the code, they do not multiply it.
- `make resource` of the core `0.1.0-alpha.1` still writes the former layout, which the guard refuses: until the next
  release, move its files and its tests as `users` has them.

## Code

- TypeScript idioms first: `tsconfig.json` is strict (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`,
  `erasableSyntaxOnly`, `verbatimModuleSyntax`), ESLint runs `typescript-eslint` `strictTypeChecked` and
  `stylisticTypeChecked`. No `any`, no non-null assertion, no enum, no parameter property: Node.js runs the code by
  stripping its types.
- Imports are static, at the top of the file; relative imports name the file with its extension (`../service.ts`).
- A route is its contract, from `interface/contracts.ts`, then the method of a controller that answers it:
  `router.get('/users/{id}', contracts.show, controller.show)`, with `show: { summary, returns: UserResponse }`.
  The contract validates the input, types the method and documents the route: `query`, `body` (a form when one of its
  fields is a `z.file()`), `returns`, `session`, `mcp`, `use`. `{id}` and `{..._id}` are integers, any other parameter is
  a text.
- A method of a controller is an arrow function held by the class, which names what it reads:
  `Context<UserPath, unknown, UpdateParams>`.
- `returns` is the public JSON contract, never the model: only the fields it declares are sent. `pageOf(UserResponse)`
  answers a page with its `meta`; without `returns` the route answers 204; `created(location(id), value)` answers 201.
- An unknown id answers 404 and a taken unique value 422 by themselves; throw `new Problem(409, '...')` for another
  error. A method that changes a resource first calls `checkPrecondition` with the resource it read.
- `session: sessions` protects a route with `const sessions = app.sessions(Account)`, the schema of what a session holds,
  and types `session.values` in the controller. `await sessions.start(values)` signs a client in and gives its `token`;
  rotate it when its rights change, end it when it signs out. `SESSION_COOKIE=true` accepts the cookie of
  `sessions.cookie(session)` too.
- `await app.uploads.store(body.photo, 'photos')` keeps a file that a client sent, in `storage/uploads`, and gives the path to
  save. Its name is random.
- `await app.cache.remember('rates', 60, fetchRates)` keeps slow work for a time, in `storage/cache`; `bunx orbel cache
clear` empties it, sessions included.
- `mcp: true` lets an AI agent call the route through `POST /mcp`: expose only what an agent should be able
  to do.
- A model is a Zod schema with its `id`, and `storage.table('users', User, { unique: ['email'] })` reads and writes its
  rows: every call is awaited. The rows live in JSON files of `storage/data`, or in the database with
  `STORAGE_DRIVER=database`: the code is the same, so never read these files or test the driver.
- A new field needs a value in the older rows: `.default(...)` or `.optional()` in the model, and a migration for the
  database (`bunx orbel make migration add_age_to_users`, then `bunx orbel migrate`). Never change an applied migration.
- Split a function by what it decides, never into one-call wrappers. Names say the role. A TSDoc comment on every
  exported name says what the code cannot.
- Security: every value of a client is validated before the controller runs; SQL goes through Kysely or placeholders; a secret
  never reaches a log or a response; errors reach the client as problem details (RFC 9457) without internals.
- Big O: paginate every list; never query inside a loop.

## Skills

`.ai/skills/` says how to do each kind of work: `orbel-domain`, `orbel-endpoint`, `orbel-validation`, `orbel-data`,
`orbel-response`, `orbel-middleware`, `orbel-sessions`, `orbel-testing`, `orbel-versioning` and `orbel-mcp`. Read the one
of your task first. `.mcp.json` gives the commands `routes`, `openapi` and `check` to an agent that speaks the Model
Context Protocol.

## Before you hand back

1. Reread your diff: over-engineering, dead code, useless comments, vague names, a layer crossed.
2. Check the parity (in the skeleton itself): a change of a folder, a concept or a behaviour matches the other
   skeletons and their table, or a named idiom explains the difference.
3. Run `bun run check` and read its whole output.
4. Fix each failure at its cause, without disabling a rule or changing a test to pass.
5. Report facts: what you verified, what failed, and what you could not run, with the reason.
