import { App, type Config, throttle } from '@orbel/framework';

/** What every domain shares: the middlewares, the first one outermost, and the limit of each client. */
export function createApp(config: Config): App {
  return new App(config).use(throttle({ requests: 60, seconds: 60 }));
}
