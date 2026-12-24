import { App, type Config, throttle } from '@orbel/framework';

import { seeds } from '../database/seeds/index.ts';

/** What every domain shares: the middlewares, the first one outermost, the limit of each client, and the seeds. */
export function createApp(config: Config): App {
  return new App(config).use(throttle({ requests: 60, seconds: 60 })).seeds(...seeds);
}
