import { expect, test } from 'bun:test';

import { code } from '../../src/orbel.ts';

test('the process ends with the exit code of its command', () => {
  expect(process.exitCode).toBe(code);
  process.exitCode = 0;
});
