---
name: orbel-domain
description: Add a business domain to an Orbel Node.js API (model, params, service, controller, response, routes, tests). Use when the API needs a new kind of thing, such as products or orders.
---

# Add a domain

```sh
npx orbel make resource Product name:string price:number in_stock:boolean
npx orbel migrate
```

The first word is the name of the model in PascalCase, then come its fields: `string`, `email`, `url`, `uuid`, `date`,
`datetime`, `integer`, `number` or `boolean`. It writes a flat folder, with a file per role:

| File                                               | Holds                                                                        |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `src/products/product.routes.ts`                   | `productsRoutes(app)`: the list of its endpoints                             |
| `src/products/product.controller.ts`               | `ProductController`: what answers each route                                 |
| `src/products/product.params.ts`                   | `CreateProductParams`, `UpdateProductParams` and `ListProductsParams`        |
| `src/products/product.response.ts`                 | `ProductResponse`, the public JSON                                           |
| `src/products/product.service.ts`                  | `ProductService`: `list`, `find`, `create`, `update`, `delete`, on its table |
| `src/products/product.ts`                          | `Product`, the Zod schema of what is stored, and its business rules          |
| `database/migrations/<number>_create_products.sql` | Its table                                                                    |
| `tests/feature/products.test.ts`                   | The tests that call its routes as a client does                              |

It adds `productsRoutes` to the list of the last version in `bootstrap/routes.ts`. Then add the bounds of each field to
`product.params.ts`, a `UNIQUE` constraint to the migration where one is needed, and run `npm run check`.

Design first: when the contract is already an OpenAPI document in JSON, `npx orbel make api openapi.json` writes a domain
for each `POST /v1/products` in it, with the fields and the bounds of its body. A line `Not written` gives the path and
the rule that the code would not follow, such as a free `pattern`: write that domain with `make resource`, then add the
rule to its `product.params.ts`.

- The table of AGENTS.md, "Where code goes", says what each file may use: ESLint refuses the rest.
- Another domain reaches the products through `ProductService`, of `../products/product.service.ts`, received in its
  constructor: `new OrderService(storage, products)`. It never opens the table `products`.
- Related models hold the id of the other: a post has `user_id: z.int()`, and the service of the posts lists those of a
  user with `paginate(page, { where: { user_id } })`.
- A business rule lives in the model or in the service, never in a controller: skill `orbel-data`.

# In layers

When the rules of a domain weigh more than its storage, write it in layers: AGENTS.md says what each one holds, and
`examples/layered/` shows the orders. In a project without the examples, they are at
https://github.com/orbelhq/node/tree/1.x/examples/layered.

1. `domain/`: the entity and its rules, its errors, and the port of its storage, an interface. No import but its own files.
2. `application/`: a class for each use case, `PlaceOrder`, that receives the port.
3. `infrastructure/`: the adapter of the port, on a table or another API.
4. `http/`: the routes, the controller, the params and the response.
5. `order.module.ts`: `ordersModule(app)` builds them all, gives the errors a status with
   `app.problems([OrderClosed, { status: 409, title: 'The order is closed' }])`, and gives the routes. List it in
   `bootstrap/routes.ts`: `const v1 = [ordersModule]`.
6. To call another domain, a use case asks for a port, such as `Prices`. Its adapter, in `infrastructure/`, receives the
   `ProductService`, and `order.module.ts` builds it: `new ProductService(app.storage)`.
7. `order.service.ts`, only when another domain calls this one: `OrderService` receives the storage, builds the adapters and
   gives the use cases that the others may call. ESLint refuses the `infrastructure/` of another domain.
