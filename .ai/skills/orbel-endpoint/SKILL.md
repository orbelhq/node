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
   `publish: { summary: 'Publish a product', body: PublishParams, returns: ProductResponse }`, and the route, one line of
   `routes/v1/<module>.ts`: `router.post('/products/{id}/publish', contracts.publish, controller.publish)`.
5. A test in `tests/feature/<module>.test.ts`, then `bun run check`.

| Read                                     | With                                                      |
| ---------------------------------------- | --------------------------------------------------------- |
| `{id}` and `{user_id}` of the path       | `params.id`, `params.user_id`: integers                   |
| Another parameter, `{slug}`              | `params.slug`: a text                                     |
| The query string and the body, validated | `query` and `body`, from the schemas of the contract      |
| `?page=2&per_page=20`                    | `page`, on a route that returns `pageOf(ProductResponse)` |

What the method returns is in the skill `orbel-response`.
