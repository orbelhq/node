import assert from 'node:assert/strict';
import { test } from 'node:test';

import { testConfig } from '@orbel/framework/testing';

import { api } from '../../bootstrap/routes.ts';

test('the seeds add 20 users, once', async () => {
  const app = api(testConfig());

  await app.database.migrate();

  assert.deepEqual(await app.seed(), { users: 20 });
  await assert.rejects(app.seed(), /The email field is already taken/);
});
