import type { App, Config } from '@orbel/framework';

import { seedUsers } from '../database/seeds/users.ts';
import { usersRoutes } from '../src/users/routes.ts';
import { createApp } from './app.ts';

/** Version 1 of the API, served under /v1: the routes of each domain. */
const v1 = [usersRoutes];

/** The API: the domains of each version, then the seeds. */
export function api(config: Config): App {
  return createApp(config)
    .version(1, ...v1)
    .seeds(seedUsers);
}
