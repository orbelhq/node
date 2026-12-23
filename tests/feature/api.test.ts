import assert from 'node:assert/strict';
import { test } from 'node:test';

import { testClient, testConfig } from '@orbel/framework/testing';

import { api } from '../../bootstrap/routes.ts';

test('the API is healthy', async () => {
  const calls = await testClient(api);
  const answers = await Promise.all(['/health', '/ready'].map(async (path) => (await calls.get(path)).json()));

  assert.deepEqual(answers, Array(2).fill({ data: { status: 'ok' } }));
});

test('each client may send 60 requests a minute', async () => {
  const { headers } = await (await testClient(api)).get('/v1');

  assert.match(String(headers.get('RateLimit')), /^"60-per-60s";a=59/);
});

test('every route of the project belongs to a version', () => {
  const paths = api(testConfig()).endpoints.map(({ path }) => path);

  assert.deepEqual(
    paths.filter((path) => !path.startsWith('/v')),
    [],
  );
});
