import { App, type Config, throttle } from '@orbel/framework';

import { seedUsers } from '../database/seeds/users.ts';

import { usersRoutes } from '#users';

/** Version 1 of the API, served under /v1: the routes of each module. */
const v1 = [usersRoutes];

/** The API: its middlewares, the first one outermost, the modules of each version, and the seeds. */
export function api(config: Config): App {
  const app = new App(config);

  app.use(throttle({ requests: 60, seconds: 60 }));
  app.version(1, ...v1);
  app.addSeeds(seedUsers);

  return app;
}
