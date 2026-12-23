import { client, testClient, testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { api } from '../../bootstrap/routes.ts';

test('the API is healthy', async () => {
  const calls = client(api(testConfig()));
  const answers = await Promise.all(['/health', '/ready'].map(async (path) => (await calls.get(path)).json()));

  expect(answers).toEqual(Array(2).fill({ data: { status: 'ok' } }));
});

test('each client may send 60 requests a minute', async () => {
  const { headers } = await (await testClient(api)).get('/v1');

  expect(headers.get('RateLimit')).toStartWith('"60-per-60s";a=59');
});

test('every route of the project belongs to a version', () => {
  const paths = api(testConfig()).endpoints.map(({ path }) => path);

  expect(paths.filter((path) => !path.startsWith('/v'))).toEqual([]);
});
