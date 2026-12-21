import { App, type Config, throttle } from '@orbel/framework';

import { v1 } from './routes/v1.ts';

/** The API: its middlewares, the first one outermost, and one line per version. */
export function api(config: Config): App {
  const app = new App(config);

  app.use(throttle({ requests: 60, seconds: 60 }));
  app.version(1, (router) => {
    v1(router, app.database);
  });

  return app;
}
