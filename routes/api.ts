import { App, type Config, throttle } from '@orbel/framework';

import { seedUsers } from '#users';

import { v1 } from './v1.ts';

/** The API: its middlewares, the first one outermost, one line per version, and the seeds. */
export function api(config: Config): App {
  const app = new App(config);

  app.use(throttle({ requests: 60, seconds: 60 }));
  app.version(1, v1);
  app.addSeeds(seedUsers);

  return app;
}
