import { testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { api } from '../../bootstrap/routes.ts';

test('the seeds add 20 users, once', async () => {
  const app = api(testConfig());

  await app.database.migrate();

  expect(await app.seed()).toEqual({ users: 20 });
  await expect(app.seed()).rejects.toThrow('The email field is already taken.');
});
