import type { App, Config, Routes } from '@orbel/framework';

import { createApp } from './app.ts';

/** Version 1 of the API, served under /v1: the routes of each domain, that `orbel make resource` adds. */
const v1: readonly Routes[] = [];

/** The API: the domains of each version, then the seeds. */
export function api(config: Config): App {
  return createApp(config).version(1, ...v1);
}
