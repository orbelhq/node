import type { Seed } from '@orbel/framework/data';

import { seedUsers } from './users.ts';

/** Every seed, in order, for `npx orbel db seed`: the rows of a domain come after those that they name. */
export const seeds: readonly Seed[] = [seedUsers];
