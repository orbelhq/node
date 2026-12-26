---
name: orbel-testing
description: Test an Orbel Node.js API. Use when adding or changing an endpoint, or when npm run check fails.
---

# Test

The tests run on Node.js, with `node:test` and `node:assert/strict`: `npm test`.

`tests/feature/<domain>.test.ts` calls the routes of a domain as a client does. The tests keep the limits of AGENTS.md.

```ts
/** A client of an API of its own, where a product was created. */
async function apiWithLamp(): Promise<Client> {
  const calls = await testClient(api);

  await calls.post('/v1/products', { name: 'Lamp', price: 35.5 });

  return calls;
}

test('a missing field is refused by name', async () => {
  const response = await (await apiWithLamp()).post('/v1/products', { name: 'Lamp' });
  const problem: unknown = await response.json();

  assert.equal(response.status, 422);
  assert.partialDeepStrictEqual(problem, { errors: { price: ['The price field is required.'] } });
});
```

- `api` is that of `bootstrap/routes.ts`. `testClient(api)` of `@orbel/framework/testing` gives each test an API of its own: a
  database in memory, whose tables the migrations just created, an empty cache and empty uploads. It calls the API without a
  server: `get`, `post`, `put`, `patch` and `delete` give a standard `Response`.
- A setting comes second: `testClient(api, { debug: true })`.
- A rule with many cases is tested on the model, without HTTP, in `tests/unit/`: `assert.throws(() => deactivated(user), RefusedError)`.
- Headers come last: `calls.get('/v1/me', { Authorization: `Bearer ${token}` })`.
- A file is sent in a `FormData`: `calls.post('/v1/avatars', form)`.
- `runJobs(calls.app)`, of `@orbel/framework/testing`, runs the background jobs that are due, without a worker, and gives how many:
  `assert.equal(await runJobs(calls.app), 1)`. It throws for one that fails. It does not wait for a schedule: enqueue
  the job yourself, with the time that you want in `scheduled_at`.
- Every line and function is covered. A test is never skipped, weakened or mocked to pass: fix the code.
