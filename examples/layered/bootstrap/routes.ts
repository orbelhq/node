import type { App, Config } from '@orbel/framework';

import { ordersJobs, ordersModule } from '../src/orders/order.module.ts';
import { createApp } from './app.ts';

/** Version 1 of the API, served under /v1: the module of each domain. */
const v1 = [ordersModule];

/** The API: the domains of each version, and their jobs. */
export function api(config: Config): App {
  return createApp(config)
    .jobs(ordersJobs)
    .version(1, ...v1);
}
