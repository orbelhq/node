import type { App, Config } from '@orbel/framework';

import { ordersModule } from '../src/orders/module.ts';
import { createApp } from './app.ts';

/** Version 1 of the API, served under /v1: the module of each domain. */
const v1 = [ordersModule];

/** The API: the domains of each version, then the seeds. */
export function api(config: Config): App {
  return createApp(config).version(1, ...v1);
}
