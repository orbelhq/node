---
name: orbel-response
description: Shape what an endpoint of an Orbel Node.js API returns (public JSON, status codes, RFC 9457 errors). Use when writing the return value of a controller, a response or an error.
---

# Shape a response

| Return                                           | Answer                                            |
| ------------------------------------------------ | ------------------------------------------------- |
| a model, with `.returns(ProductResponse)`        | `200`, or `201` to a `POST`, with `{"data": ...}` |
| a page, with `.returns(pageOf(ProductResponse))` | `200` with `data` and `meta`                      |
| `created(location(product.id), product)`         | `201` with `Location`                             |
| nothing, without `returns`                       | `204`                                             |
| `throw new Problem(409, 'Already published.')`   | A problem document (RFC 9457)                     |

What `returns` takes is the public JSON, never the model: `ProductResponse`, in `src/<module>/interface/response.ts`, is a
Zod schema that lists the public fields. A field that it does not list is never sent, so the model can change without
breaking the clients.

An unknown id answers `404` by itself, and a taken unique value `422`. A `GET` answers an `ETag`, and `304` to a matching
`If-None-Match`. Before a change, `checkPrecondition(ProductResponse, current)` answers `412` when `If-Match` names another
version.

# Errors

The table already gives the `404` of an unknown id and the `422` of a taken unique value. For another refusal, the
controller throws `new Problem(status, sentence)`: `409` for a conflict, `403` for a forbidden action. The `422` of an input
comes from its schema: never build it by hand. Any other error answers `500`, is logged, and shows its cause only when
`APP_DEBUG=true`.
