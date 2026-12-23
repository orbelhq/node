import { App, type Config, throttle } from '@orbel/framework';

import { seedUsers } from '../database/seeds/users.ts';
import { usersRoutes } from '../src/users/routes.ts';

/** Version 1 of the API, served under /v1: the routes of each domain. */
const v1 = [usersRoutes];

/** The API: its middlewares, the first one outermost, the domains of each version, and the seeds. */
export function api(config: Config): App {
  return new App(config)
    .use(throttle({ requests: 60, seconds: 60 }))
    .version(1, ...v1)
    .seeds(seedUsers);
}
