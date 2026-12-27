---
name: orbel-endpoint
description: Add or change an endpoint of an Orbel Node.js API. Use when adding a route, a method of a controller, path parameters or a status code.
---

# Add an endpoint

1. The input, if any, in `src/<domain>/<model>.params.ts`: `export const PublishParams = z.object({ at: z.iso.date() })`,
   with its type of the same name.
2. The use case in `<model>.service.ts`: `publish(id: number, { at }: PublishParams): Promise<Product>`.
3. A method in `<model>.controller.ts`, an arrow function that names what it reads:
   `readonly publish = ({ params, body }: Context<{ params: ById; body: PublishParams }>): Promise<Product> => ...`.
4. The route, in a list of `<model>.routes.ts`: `route.put('/products/{id:int}/publication').summary('Publish a product')
.body(PublishParams).returns(ProductResponse).handle(products.publish)`. The method comes last: the calls before type it.
   A path names a thing, never an action: `PUT` a `publication`, not `POST` to `publish`.
5. A test in `tests/feature/<domain>.test.ts`, then `npm run check`.

| Read                                     | With                                                       |
| ---------------------------------------- | ---------------------------------------------------------- |
| `{id:int}` of the path                   | `params.id`, an integer from 1. `ById` is `{ id: number }` |
| `{key:uuid}`, `{slug}`                   | `params.key`, a UUID, and `params.slug`, a text            |
| The query string and the body, validated | `query` and `body`, from the schemas of the route          |
| `?page=2&per_page=20`                    | `page`, on a route that returns `pageOf(ProductResponse)`  |

Routes that share a prefix, a session or a middleware are a group, which is one element of the list:

```ts
route
  .group('/products/{id:int}')
  .requireSession(sessions)
  .routes((product) => [
    product
      .patch('')
      .summary('Change a product')
      .body(UpdateProductParams)
      .returns(ProductResponse)
      .handle(products.update),
    product.delete('').summary('Delete a product').handle(products.delete),
  ]);
```

A `POST` or a `PATCH` that must not run twice, such as a payment, says `.idempotent()`: the client sends an
`Idempotency-Key`, and the same key gets the same answer. Its writes go through the tables and `app.storage`. Its table is
a migration, which `npx orbel make migration idempotency` writes: without it, the API does not start. A key belongs to the
account of the session, or else to the `Authorization` of the request: without either, all the clients share the keys, so
require a session. Prefer PostgreSQL: with SQLite, every query waits for the end of an idempotent handler.

What the method returns is in the skill `orbel-response`.
