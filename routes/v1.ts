import type { App, Router } from '@orbel/framework';

import { usersRoutes } from './users.ts';

/** Version 1 of the API, served under /v1: one line per module. The routes of each one are in its own file. */
export function v1(router: Router, app: App): void {
  usersRoutes(router, app);
}
