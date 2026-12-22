import type { App, Router } from '@orbel/framework';

import { usersRoutes } from './v1/users.ts';

/** Version 1 of the API, served under /v1: one line per module, whose routes are in its file of routes/v1/. */
export function v1(router: Router, app: App): void {
  usersRoutes(router, app);
}
