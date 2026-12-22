---
name: orbel-validation
description: Validate the input of an Orbel Node.js endpoint with Zod. Use when a route takes a body, a query string or an uploaded file.
---

# Validate input

The input is a Zod schema of `src/<module>/params.ts`, given to the contract of the route as `query` or `body`:

```ts
export const CreateParams = z.object({
  email: z.email().max(254),
  name: z.string().min(1).max(80),
});

export type CreateParams = z.infer<typeof CreateParams>;
```

Only the fields of the schema reach the controller. A failure answers `422` with every wrong field, before the controller
runs: `{"errors": {"email": ["The email field must be a valid email address."]}}`. The sentences are given by the
framework: write no message in a schema.

- Bound every text and every list with `max`, and every number that has a limit.
- Dates are texts: `z.iso.date()` for `2026-12-31`, and `z.iso.datetime({ offset: true })` for a time.
- A query string is read as the types of its schema: `?rank=2` gives `2` to `z.int()`. The sorts of a list are named:
  `z.enum(['id', '-id', 'name']).default('id')`.
- `UpdateParams = CreateParams.partial()`: only the fields sent change. A field that a client may clear is `.nullable()`.
- A unique value is an option of the table, `{ unique: ['email'] }`, which answers `422`; keep a `UNIQUE` constraint in the
  migration too.
- That another resource exists is a rule of the service: `await this.#venues.find(venue_id)` answers `404` when it does not.

## Files

`photo: z.file().mime(['image/png']).max(5 << 20)` in a body makes it a form, `multipart/form-data`, up to 10 MB. The
controller receives a standard `File`. Its name and its type come from the client: never use them as a path, and read the
content before you trust the type.
