import type { App, Config } from '@orbel/framework';

import { usersRoutes } from '../src/users/user.routes.ts';
import { createApp } from './app.ts';

/** Version 1 of the API, served under /v1: the routes of each domain. */
const v1 = [usersRoutes];

/** The API: the domains of each version. */
export function api(config: Config): App {
  return createApp(config).version(1, ...v1);
}
