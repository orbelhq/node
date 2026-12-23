---
name: orbel-domain
description: Add a business domain to an Orbel Node.js API (model, params, service, controller, response, routes, tests). Use when the API needs a new kind of thing, such as products or orders.
---

# Add a domain

```sh
bunx orbel make resource Product name:string price:number in_stock:boolean
bunx orbel migrate
```

The first word is the name of the model in PascalCase, then come its fields: `string`, `email`, `url`, `uuid`, `date`,
`datetime`, `integer`, `number` or `boolean`. It writes a flat folder, with a file per role:

| File                                               | Holds                                                                        |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `src/products/routes.ts`                           | `productsRoutes(app)`: the list of its endpoints                             |
| `src/products/controller.ts`                       | `ProductController`: what answers each route                                 |
| `src/products/params.ts`                           | `CreateParams`, `UpdateParams` and `ListParams`: what a client sends         |
| `src/products/response.ts`                         | `ProductResponse`, the public JSON                                           |
| `src/products/service.ts`                          | `ProductService`: `list`, `find`, `create`, `update`, `delete`, on its table |
| `src/products/product.ts`                          | `Product`, the Zod schema of what is stored, and its business rules          |
| `database/migrations/<number>_create_products.sql` | Its table                                                                    |
| `tests/feature/products.test.ts`                   | The tests that call its routes as a client does                              |

It adds `productsRoutes` to the list of the last version in `routes/api.ts`. Then add the bounds of each field to
`params.ts`, a `UNIQUE` constraint to the migration where one is needed, and run `bun run check`.

Design first: when the contract is already an OpenAPI document in JSON, `bunx orbel make api openapi.json` writes a domain
for each `POST /v1/products` in it, with the fields and the bounds of its body. A line `Not written` gives the path and
the rule that the code would not follow, such as a free `pattern`: write that domain with `make resource`, then add the
rule to its `params.ts`.

- The table of AGENTS.md, "Where code goes", says what each file may use: ESLint refuses the rest.
- Another domain reaches the products through `ProductService`, of `../products/service.ts`, received in its constructor:
  `new OrderService(storage, products)`. It never opens the table `products`.
- Related models hold the id of the other: a post has `user_id: z.int()`, and the service of the posts lists those of a
  user with `paginate(page, { where: { user_id } })`.
- A business rule lives in the model or in the service, never in a controller: skill `orbel-data`.
