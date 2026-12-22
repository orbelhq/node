---
name: orbel-endpoint
description: Add or change an endpoint of an Orbel Node.js API. Use when adding a route, a method of a controller, path parameters or a status code.
---

# Add an endpoint

1. The input, if any, in `src/<module>/application/params.ts`: `export const PublishParams = z.object({ at: z.iso.date() })`, with its
   type of the same name.
2. The rule in the service: `publish(id: number, { at }: PublishParams): Promise<Product>`.
3. A method in `src/<module>/interface/controller.ts`, an arrow function that names what it reads:
   `readonly publish = ({ params, body }: Context<ProductPath, unknown, PublishParams>): Promise<Product> => ...`.
4. Its contract in `src/<module>/interface/contracts.ts`:
   `publish: { summary: 'Publish a product', body: PublishParams, returns: ProductResponse }`, and the route, one line of the
   function of the module, in `routes/v1.ts`: `router.post('/products/{id}/publish', contracts.publish, controller.publish)`.
5. A test in `tests/feature/<module>.test.ts`, then `bun run check`.

| Read                                     | With                                                      |
| ---------------------------------------- | --------------------------------------------------------- |
| `{id}` and `{user_id}` of the path       | `params.id`, `params.user_id`: integers                   |
| Another parameter, `{slug}`              | `params.slug`: a text                                     |
| The query string and the body, validated | `query` and `body`, from the schemas of the contract      |
| `?page=2&per_page=20`                    | `page`, on a route that returns `pageOf(ProductResponse)` |

| Return                                          | Answer                                            |
| ----------------------------------------------- | ------------------------------------------------- |
| a model, with `returns: ProductResponse`        | `200`, or `201` to a `POST`, with `{"data": ...}` |
| a page, with `returns: pageOf(ProductResponse)` | `200` with `data` and `meta`                      |
| `created(location(product.id), product)`        | `201` with `Location`                             |
| nothing, without `returns`                      | `204`                                             |
| `throw new Problem(409, 'Already published.')`  | A problem document (RFC 9457)                     |

An unknown id answers `404` by itself, and a taken unique value `422`. A `GET` answers an `ETag`, and `304` to a matching
`If-None-Match`. Before a change, `checkPrecondition(ProductResponse, current)` answers `412` when `If-Match` names another
version.
