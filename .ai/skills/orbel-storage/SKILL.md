---
name: orbel-storage
description: Store the data of an Orbel Node.js API (JSON files or SQL, migrations, seeds). Use when moving to a database, writing a migration, a query or fake rows.
---

# Store data

The service of a module keeps its model in the table of `infrastructure/table.ts`:
`storage.table('products', Product, { unique: ['code'] })` gives
`paginate`, `first`, `find`, `findMany`, `create`, `update` and `delete`, all asynchronous. The model is a Zod schema with
its `id`. `paginate(page, { where: { name }, sort: '-id' })` filters by equal values: an `undefined` one is left out.

| `.env`                          | Where the rows live                                    |
| ------------------------------- | ------------------------------------------------------ |
| `STORAGE_DRIVER=json` (default) | One JSON file per table: `storage/data/products.json`  |
| `STORAGE_DRIVER=database`       | The table `products` of the database of `DATABASE_URL` |

The code is the same with both. JSON files need a single process. `DATABASE_URL` is `sqlite:storage/database.sqlite`,
`postgres://user:password@host:5432/name` or `mysql://user:password@host:3306/name`. For PostgreSQL, run `bun add pg` and
write `new App(config, [postgres])` in `routes/api.ts`, with `postgres` from `@orbel/framework/postgres`; for MySQL,
`bun add mysql2` and `mysql` from `@orbel/framework/mysql`.

## Migrations

```sh
bunx orbel make migration create_products   # database/migrations/0002_create_products.sql
bunx orbel migrate                          # applies the new files, in order
bunx orbel migrate status                   # applied or pending
```

Write the SQL of your database, with an integer `id` that it gives itself, and a `UNIQUE` constraint for each unique
field. An applied migration is never edited: add one.

## Queries

A query that a table does not have is written with Kysely: `app.database.queries`, given to the service that needs it. Name
its columns with `queries.withTables<{ products: { id: number; price: number } }>()`. Values go through its parameters,
never in the text of a query. Paginate every list; never query inside a loop: `findMany(ids)` reads many rows at once.

## Seeds

`src/<module>/application/seed.ts` creates fake rows through the service, and `routes/api.ts` declares it with
`app.addSeeds(seedUsers)`. `src/users/application/seed.ts` is the example. `Fake` gives `name()`, `email()`, `word()`, `sentence(6)`,
`number(1, 100)`, `boolean()`, `date()` and `pick(['draft', 'published'])`. `bunx orbel db seed` runs them.
