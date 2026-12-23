import { orbel } from '@orbel/framework/console';

import { api } from '../bootstrap/routes.ts';

/** The exit code of the command that the process was started with: `bunx orbel routes`. */
export const code = await orbel(api);

process.exitCode = code;
