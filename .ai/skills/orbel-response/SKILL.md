---
name: orbel-response
description: Shape what an endpoint of an Orbel Node.js API returns (public JSON, status codes, RFC 9457 errors). Use when writing the return value of a controller, a response or an error.
---

# Shape a response

| Return                                                                                            | Answer                          |
| ------------------------------------------------------------------------------------------------- | ------------------------------- |
| a model, with `.returns(ProductResponse)`                                                         | `200` with `{"data": ...}`      |
| a page, with `.returns(pageOf(ProductResponse))`                                                  | `200` with `data` and `meta`    |
| `created(product)`, with `.creates(ProductResponse)`                                              | `201` with `Location`           |
| `created(payment, { location: '/v1/payments/7' })`, for a resource out of the path of the request | `201` with this `Location`      |
| `accepted(job, { location, retryAfter })`, with `.accepts(JobResponse)`                           | `202`, for work that ends later |
| nothing, without `returns`                                                                        | `204`                           |

What `returns` and `creates` take is the public JSON, never the model: `ProductResponse`, in `src/<domain>/<model>.response.ts`,
is a Zod schema that lists the public fields. A field that it does not list is never sent, so the model can change without
breaking the clients.

A `GET` answers an `ETag`, and `304` to a matching `If-None-Match`. For a change, the route says `.precondition()`, and the
method gives `precondition.on(ProductResponse)` of the context to the service, then to `update` or `delete` of the table:
`412` when `If-Match` names another version. `.requirePrecondition()` answers `428` to a write without it. A model with a
version of its own shows it with `versioned(schema, (order) => order.version)`, checked by `precondition.version(...)`. In a
domain in layers, `precondition.expected(Number)` is this version as a value, for the use case to compare.

# Errors

| Refusal                                                                     | Answer                                       |
| --------------------------------------------------------------------------- | -------------------------------------------- |
| An unknown id, a taken unique value                                         | `404`, `422`, by the table itself            |
| A wrong input                                                               | `422`, by its schema: never build it by hand |
| `throw new RefusedError('Already published.')`, in the model or the service | `409`                                        |
| `throw new NotFoundError('...')`, in the model or the service               | `404`                                        |
| An error of a pure domain, listed by `app.problems([OrderClosed, 409])`     | The status given there                       |
| `throw new Problem(403, '...')`, in a controller or a middleware            | The status, for a refusal of HTTP            |

`RefusedError` and `NotFoundError` come from `@orbel/framework/domain` and know no HTTP. Every error is a problem document
(RFC 9457). Any other one answers `500`, is logged, and shows its cause only when `APP_DEBUG=true`.
