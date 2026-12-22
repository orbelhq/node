import { setImmediate } from 'node:timers/promises';
import { expect, test } from 'bun:test';

import { stopped } from '../../src/main.ts';

test('the process serves the API until a SIGTERM', async () => {
  while (process.listenerCount('SIGTERM') === 0) await setImmediate();

  process.emit('SIGTERM');
  await stopped;

  expect(process.listenerCount('SIGTERM')).toBe(0);
});
