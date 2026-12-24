---
name: orbel-sessions
description: Sign clients in and protect routes in an Orbel Node.js API (Bearer sessions, cookie and CSRF, rate limit). Use when adding a login, a logout or a private route.
---

# Sessions

`app.sessions(SignedIn)` keeps the sessions, whose values follow a schema: `z.object({ name: z.string() })`. The
routes build it once and give it to the controller of the domain `auth`. A session starts with the id of its account, a
text that never changes, then its values:

```ts
/** Signs a client in, and gives the token of its session. */
readonly signIn = async ({ body }: Context<{ body: Credentials }>): Promise<TokenResponse> => {
  const account = await this.#auth.signIn(body);
  const { token } = await this.#sessions.start(String(account.id), { name: account.name });

  return { token };
};
```

- Check the credentials against a stored hash, never a password in clear: `scrypt` and `timingSafeEqual` of `node:crypto`. A
  wrong email and a wrong password answer the same `401`, with the same message.
- `.requireSession(sessions)` on a route or a group of `src/<domain>/<model>.routes.ts` answers `401` without
  `Authorization: Bearer <token>`, and gives `session.account` and `session.values` to the controller. Sign out with
  `await sessions.end(session)`, or everywhere with `await sessions.endAll(session.account)`, for example when the password
  changes. Call `sessions.rotate(session)`, which gives the session a new token, when the rights of the account change.
- A token is opaque: only its SHA-256 is stored, in the cache, for `SESSION_LIFETIME` seconds.
- For a browser, set `SESSION_COOKIE=true`, answer the header `Set-Cookie: sessions.cookie(session)`, and return
  `session.csrfToken`: the browser sends it in `X-CSRF-Token` on every `POST`, `PUT`, `PATCH` and `DELETE`. Remove the
  cookie with `sessions.expiredCookie()`.
- Rate limit of the sign-in, and browsers of other origins: skill `orbel-middleware`.
