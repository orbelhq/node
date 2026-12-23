import assert from 'node:assert/strict';
import { test } from 'node:test';

import { code } from '../src/orbel.ts';

test('the process ends with the exit code of its command', () => {
  assert.equal(process.exitCode, code);
  process.exitCode = 0;
});
