import { loadConfig, run } from '@orbel/framework';

import { api } from '../routes/api.ts';

/** Settles once the process was asked to stop and answered its last request. */
export const stopped = run(api(loadConfig()));
