import type { Router } from '@orbel/framework';
import type { Database } from '@orbel/framework/database';

import { usersRoutes, UsersService } from '#modules/users';

/** Version 1 of the API, served under /v1: one line per module. */
export function v1(router: Router, database: Database): void {
  usersRoutes(router, new UsersService(database));
}
