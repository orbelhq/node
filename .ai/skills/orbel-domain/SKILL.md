---
name: orbel-domain
description: Add a business domain to an Orbel Node.js API (model, params, service, controller, response, routes, tests). Use when the API needs a new kind of thing, such as products or orders.
---

# Add a module

```sh
bunx orbel make resource Product name:string price:number in_stock:boolean
```

Design first: when the contract is already an OpenAPI document in JSON, `bunx orbel make api openapi.json` writes a module
for each `POST /v1/products` in it, with the fields and the bounds of its body. A line `Not written` gives the path and
the rule that the code would not follow, such as a free `pattern`: write that module with `make resource`, then add the
rule to its `application/params.ts`.

`make resource` writes the module from the name of its model in PascalCase and its fields (`string`, `email`, `url`, `uuid`, `date`,
`datetime`, `integer`, `number` or `boolean`):

| File                                   | Holds                                                                |
| -------------------------------------- | -------------------------------------------------------------------- |
| `src/products/index.ts`                | The façade: what the routes and the other modules may use            |
| `src/products/interface/controller.ts` | `ProductsController`: the methods of the routes                      |
| `src/products/interface/response.ts`   | `ProductResponse`, the public JSON                                   |
| `src/products/interface/contracts.ts`  | `contracts`: what each route reads and answers                       |
| `src/products/application/service.ts`  | `ProductsService`: `list`, `find`, `create`, `update`, `delete`      |
| `src/products/application/params.ts`   | `CreateParams`, `UpdateParams` and `ListParams`: what a client sends |
| `src/products/domain/product.ts`       | `Product`, the Zod schema of what is stored                          |
| `src/products/infrastructure/table.ts` | `productsTable(storage)`: the access to the table                    |

Each file has its test at the same path of `tests/unit/`, such as `tests/unit/products/domain/product.test.ts`, and
`tests/feature/products.test.ts` calls the routes as a client does.

It writes `routes/v1/products.ts`, the function `productsRoutes(router, app)` with one line per route, and calls it in
`routes/v1.ts`. The core `0.1.0-alpha.1`
still writes its former layout: until its next release, move the files and the tests as `users` has them. Then run
`bun run check`.

- `interface/` calls `application/`, which calls `infrastructure/`; each may use `domain/`. Outside `interface/`, a module never imports `@orbel/framework` nor any HTTP: ESLint
  refuses it.
- Another module reaches the products through `ProductsService` of `#products`, received in its constructor:
  `new OrdersService(storage, products)`. It never opens the table `products`.
- Related models hold the id of the other: a post has `user_id: z.int()`, and the service of the posts lists those of a
  user with `paginate(page, { where: { user_id } })`.
- A business rule lives in the service, never in a controller.
