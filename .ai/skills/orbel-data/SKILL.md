---
name: orbel-data
description: Store the data of an Orbel Node.js API in its SQL database (tables, migrations, business rules, background and scheduled jobs, seeds). Use when writing a migration, a query, a rule on what is stored, work that runs later or each night, or fake rows.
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

## Background jobs

Work that may wait, such as an email, is stored with the row that needs it, then a worker runs it in another process.

```sh
npx orbel make migration jobs   # the tables of the jobs, once
npx orbel migrate
npx orbel jobs work             # beside the API: several share the work
```

1. `src/orders/receipt.job.ts` names the job and its payload, an id rather than a whole row:
   `export const receiptJob = job('orders.send_receipt', z.object({ number: z.int() }))`, with `job` of `@orbel/framework/jobs`.
2. The service receives a `Jobs<typeof receiptJob>`, and enqueues in the transaction of the row:

   ```ts
   await this.#storage.transaction(async () => {
     const order = await this.#orders.create(params);

     await this.#jobs.enqueue('orders.send_receipt', { number: order.id }, { key: `order:${String(order.id)}` });
   });
   ```

3. `src/orders/order.jobs.ts` gives the handlers of the domain. A handler calls the service, never the storage:

   ```ts
   export function orderJobs(app: App): JobList {
     const orders = new OrderService(app.storage, app.queue(receiptJob));

     return [
       receiptJob.handle(async ({ number }, job) => {
         await orders.sendReceipt(number, job.id);
         await job.complete(() => orders.markReceiptSent(number));
       }),
     ];
   }
   ```

4. `bootstrap/routes.ts` declares them: `createApp(config).jobs(orderJobs).version(1, ...v1)`. The routes of the domain build
   their service with `app.queue(receiptJob)` too.

A job may run twice, after a crash: `job.complete` keeps an effect of the database once, and `job.id`, the same at each
attempt, lets the API that you call know a second one. Call that API before `job.complete`, never inside. A handler that
throws is tried again, later each time, then the job stays as `failed`: `npx orbel jobs status` lists it, `npx orbel jobs
retry <id>` runs it again and `npx orbel jobs delete <id>` deletes it. Put no secret in a payload nor in an error.

In layers, both files are in `infrastructure/`: the use case asks for a port, such as `Receipts`, whose adapter enqueues,
and the handler calls a use case. `order.module.ts` exports the function that `bootstrap/routes.ts` gives to `.jobs(...)`.

### Remove or change a job

While a deployment lasts, the workers of the old code and of the new one run together. Each takes only the jobs that have a
handler in its code, and leaves the others to the other one: a new job needs no care.

- To remove or rename a job, do it in two deployments. The first enqueues it no more, has no `schedule` of it, and keeps its
  handler. The second removes the handler, once none waits.
- A job that lost its handler waits without end: `npx orbel jobs status` lists its name as undeclared. Give it its handler back,
  or delete it by a migration: `DELETE FROM orbel_jobs WHERE name = 'orders.send_receipt';`.
- To change a payload, add an optional field when the old handler can read the new form. Otherwise, give the job a new name: an
  old worker would take it under the old one, and fail.

### At set times

A job that runs each night, for example, takes the time planned as its payload, `ScheduledRun`, and has its schedule beside its
handler. `examples/layered/` deletes the old cancelled orders so:

```ts
export const deleteCancelledJob = job('orders.delete_cancelled', ScheduledRun);

// In the list of order.jobs.ts, with schedule and ScheduledRun of @orbel/framework/jobs
deleteCancelledJob.handle(({ scheduled_at: time }) => orders.deleteCancelled(time)),
schedule(deleteCancelledJob, '0 3 * * *', { timeZone: 'Europe/Paris' }),
```

- The five fields are the minute, the hour, the day of the month, the month and the day of the week, `0` for Sunday. No name such
  as `MON`, no `@daily`, no seconds. Without `timeZone`, the hours are those of UTC.
- The workers record each run once, whatever their number, and nothing runs without one: no `cron` of the server, no
  `setInterval`. It may run twice, as any job: compute from `scheduled_at`, not from the present time.
- Runs that were missed take place once, for the last time planned, or not at all with `missed: 'skip'`.
- To remove a schedule, delete its line, and its row in a migration:
  `DELETE FROM orbel_job_schedules WHERE name = 'orders.delete_cancelled';`.

## Seeds

`npx orbel make seed products` writes the next file of `database/seeds/`, `0002_products.ts`. It exports by default a function
that creates fake rows through the service. A seed comes after those whose rows it names. `examples/flat/database/seeds/`
is an example. `Fake` gives `name()`, `email()`, `word()`, `sentence(6)`,
`number(1, 100)`, `boolean()`, `date()` and `pick(['draft', 'published'])`. `npx orbel db seed` runs every file,
in the order of the numbers; `npx orbel db reset` erases the database and applies the migrations again.
