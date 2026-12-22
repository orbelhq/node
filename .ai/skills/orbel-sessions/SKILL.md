---
name: orbel-sessions
description: Sign clients in and protect routes in an Orbel Node.js API (Bearer sessions, cookie and CSRF, rate limit). Use when adding a login, a logout or a private route.
---

# Sessions

`app.sessions(Account)` keeps the sessions, whose values follow a schema: `z.object({ account_id: z.int() })`. The routes
build it once and give it to the controller of the module `auth`:

```ts
/** Signs a client in: 201 with the token of its session. */
readonly signIn = async ({ body }: Context<unknown, unknown, Credentials>): Promise<Reply<SignedIn>> => {
  const account = await this.#auth.signIn(body);
  const { token } = await this.#sessions.start({ account_id: account.id });

  return new Reply({ token }, { status: 201 });
};
```

- Check the credentials against a stored hash, never a password in clear: `scrypt` and `timingSafeEqual` of `node:crypto`. A
  wrong email and a wrong password answer the same `401`, with the same message.
- `{ ...contracts.show, session: sessions }` in `routes/v1.ts` answers `401` without `Authorization: Bearer <token>`, and gives
  `session.values` to the controller. Sign out with `await sessions.end(session)`, and call `sessions.rotate(session)` when
  the rights of the account change.
- A token is opaque: only its SHA-256 is stored, in the cache, for `SESSION_LIFETIME` seconds.
- For a browser, set `SESSION_COOKIE=true`, answer the header `Set-Cookie: sessions.cookie(session)`, and return
  `session.csrfToken`: the browser sends it in `X-CSRF-Token` on every `POST`, `PUT`, `PATCH` and `DELETE`. Remove the
  cookie with `sessions.expiredCookie()`.
- `app.use(throttle({ requests: 60, seconds: 60 }))` in `routes/api.ts` limits each client and answers `429`; a stricter one
  goes on a route: `use: [throttle({ requests: 5, seconds: 60 })]`. Behind a proxy, `TRUSTED_PROXIES=10.0.0.0/8` in
  `.env` counts each client by its own address.
- Browsers of other origins: `app.use(cors({ origins: ['https://app.example.com'] }))`.
