---
name: orbel-middleware
description: Add behaviour around the requests of an Orbel Node.js API (CORS, rate limit, cache, a middleware of your own). Use when a browser app calls the API, when limiting clients, caching a result or writing a middleware.
---

# Middlewares

| Scope       | Where                                                                             |
| ----------- | --------------------------------------------------------------------------------- |
| Every route | `.use(...)` in `bootstrap/app.ts`, the first one outermost                        |
| Some routes | `route.group('/admin').use(...).routes(...)`, in `src/<domain>/<model>.routes.ts` |
| One route   | `.use(...)` on the route, in `src/<domain>/<model>.routes.ts`                     |

- Rate limit: `throttle({ requests: 60, seconds: 60 })` answers `429` with `Retry-After`; a stricter one for a sign-in:
  `throttle({ requests: 5, seconds: 60 })`. Behind a proxy, `TRUSTED_PROXIES=10.0.0.0/8` in `.env` counts each client by its
  own address.
- Browsers of other origins: `cors({ origins: ['https://app.example.com'] })`.

# Write one

It is a function of the exchange and of what follows it, in a file of `bootstrap/middleware/`, such as
`bootstrap/middleware/require-client.ts`. It
throws a `Problem` to refuse:

```ts
/** Refuses a request that does not name its client. */
export function requireClient({ request }: Exchange, next: Next): Promise<Response> {
  if (request.headers.get('X-Client') === null) {
    throw new Problem(403, 'Name your client in X-Client.');
  }

  return next();
}
```

`Exchange`, `Next` and `Problem` come from `@orbel/framework`. A test of `tests/feature/` covers the refused and the accepted
request, then `npm run check`.

# Cache

`app.cache.remember('stats.total', 300, count)` gives the value of the key, or that of `count()`, then kept for 300 seconds.
`npx orbel cache clear` empties it, the sessions included.
