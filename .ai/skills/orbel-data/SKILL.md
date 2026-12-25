---
name: orbel-data
description: Store the data of an Orbel Node.js API in its SQL database (tables, migrations, business rules, seeds). Use when writing a migration, a query, a rule on what is stored or fake rows.
---

# Store data

The service of a domain opens its table: `storage.table('products', Product, { unique: ['code'] })`. The model is a Zod
schema with its `id`. Every call is awaited:

| Call                                                  | What it does                                                         |
| ----------------------------------------------------- | -------------------------------------------------------------------- |
| `paginate(page, { where: { name }, sort: '-id' })`    | A page of the rows with equal values: an `undefined` one is left out |
| `find(id)`, `findMany(ids)`, `first({ where, sort })` | One row, or many at once                                             |
| `create(values)`                                      | Adds a row, and gives it with its id                                 |
| `update(id, changes, check)`, `delete(id, check)`     | Changes or removes a row, once `check` accepts it                    |
| `change(id, rule)`                                    | Reads, decides and writes in one step                                |

A business rule is a function of the model, in `<model>.ts`. It gives the fields to change, or throws a `RefusedError` of
`@orbel/framework/domain`, answered with `409`:

```ts
export function deactivated(user: User): Pick<User, 'active'> {
  if (!user.active) {
    throw new RefusedError('The user is already deactivated.');
  }

  return { active: false };
}
```

The service calls `this.#table.change(id, deactivated)`: of two requests at once, the second gets what the first stored.

`DATABASE_URL` is `sqlite:storage/database.sqlite` by default, `postgres://host:5432/name` or `mysql://host:3306/name`,
with the user and the password before the host. For PostgreSQL, run `npm install pg` and write
`new App(config, [postgres])` in `bootstrap/app.ts`, with `postgres` from `@orbel/framework/postgres`; for MySQL,
`npm install mysql2` and `mysql` from `@orbel/framework/mysql`.

## Migrations

```sh
npx orbel make migration create_products   # database/migrations/0002_create_products.sql
npx orbel migrate                          # applies the new files, in order
npx orbel migrate status                   # applied or pending
```

Write the SQL of your database, with an integer `id` that it gives itself, or a text one
that the domain gives (`id TEXT PRIMARY KEY`, and `id: z.uuid()` in the model), and a `UNIQUE` constraint for each unique
field. An applied migration is never edited: add one.

## Queries

A query that a table does not have is written with Kysely: `app.database.queries`, given to the service that needs it. Name
its columns with `queries.$extendTables<{ products: { id: number; price: number } }>()`. Values go through its parameters,
never in the text of a query. Paginate every list; never query inside a loop: `findMany(ids)` reads many rows at once.

## Seeds

`npx orbel make seed products` writes the next file of `database/seeds/`, `0002_products.ts`. It exports by default a function
that creates fake rows through the service. A seed comes after those whose rows it names. `examples/flat/database/seeds/`
is an example. `Fake` gives `name()`, `email()`, `word()`, `sentence(6)`,
`number(1, 100)`, `boolean()`, `date()` and `pick(['draft', 'published'])`. `npx orbel db seed` runs every file,
in the order of the numbers; `npx orbel db reset` erases the database and applies the migrations again.
