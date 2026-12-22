---
name: orbel-testing
description: Test an Orbel Node.js API. Use when adding or changing an endpoint, or when bun run check fails.
---

# Test

Every test is in `tests/`: `tests/feature/<module>.test.ts` calls the routes of a module as a client does, and `tests/unit/`
tests each file of `src/` alone, at the same path. The tests keep the limits of AGENTS.md: no
`describe`, no block in a block, and a named function in `expect(call).toThrow()`.

```ts
/** A client of an API of its own, where a product was created. */
async function apiWithLamp(): Promise<Client> {
  const calls = client(api(testConfig()));

  await calls.post('/v1/products', { name: 'Lamp', price: 35.5 });

  return calls;
}

test('a missing field is refused by name', async () => {
  const response = await (await apiWithLamp()).post('/v1/products', { name: 'Lamp' });

  expect(response.status).toBe(422);
  expect(await response.json()).toHaveProperty('errors.price', ['The price field is required.']);
});
```

- `api` is that of `routes/api.ts`. `testConfig()` of `@orbel/framework/testing` gives each API its own empty storage, cache and uploads. `client(app)` calls it
  without a server: `get`, `post`, `put`, `patch` and `delete` give a standard `Response`.
- A service is tested without HTTP: `new ProductsService(new Storage(new JsonTables(testConfig().storagePath)))`, with both
  classes from `@orbel/framework/store`.
- Headers come last: `api.get('/v1/me', { Authorization: `Bearer ${token}` })`.
- A file is sent in a `FormData`: `api.post('/v1/avatars', form)`. A service that keeps files takes
  `new Uploads(testConfig().uploadPath)`, from `@orbel/framework/store`.
- Every line and function is covered. A test is never skipped, weakened or mocked to pass: fix the code.
