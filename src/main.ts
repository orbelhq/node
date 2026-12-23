import { loadConfig, run } from '@orbel/framework';

import { api } from '../bootstrap/routes.ts';

// Ends once the process was asked to stop and answered its last request.
await run(api(loadConfig()));
