import type { App } from '@orbel/framework';
import { client, testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { api } from '../../routes/api.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };

/** The API on a new SQLite database, whose migrations are applied. */
async function migrated(): Promise<App> {
  const folder = mkdtempSync(join(tmpdir(), 'orbel-'));
  const app = api(testConfig({ storesInDatabase: true, databaseUrl: `sqlite:${folder}/database.sqlite` }));

  await app.database.migrate();

  return app;
}

test('the migrations create the table of the users', async () => {
  const calls = client(await migrated());
  const created = await calls.post('/v1/users', ada);

  expect([created.status, created.headers.get('Location')]).toEqual([201, '/v1/users/1']);
  expect(await (await calls.get('/v1/users/1')).json()).toEqual({ data: { id: 1, ...ada } });
});

test('the table keeps an email once', async () => {
  const calls = client(await migrated());

  await calls.post('/v1/users', ada);

  expect((await calls.post('/v1/users', { ...ada, name: 'Other' })).status).toBe(422);
});
