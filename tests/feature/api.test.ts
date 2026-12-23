import { client, testClient, testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { api } from '../../routes/api.ts';

test('the API is healthy', async () => {
  const calls = client(api(testConfig()));

  expect(await (await calls.get('/health')).json()).toEqual({ data: { status: 'ok' } });
});

test('each client may send 60 requests a minute', async () => {
  const { headers } = await (await testClient(api)).get('/v1/users');

  expect([headers.get('RateLimit-Limit'), headers.get('RateLimit-Remaining')]).toEqual(['60', '59']);
});

test('a client may choose the version in a header', async () => {
  const response = await (await testClient(api)).get('/users/42', { 'Accept-Version': '1' });

  expect(await response.json()).toMatchObject({ status: 404, detail: 'Nothing in users has the id 42.' });
});

test('the OpenAPI document describes every route', async () => {
  const calls = client(api(testConfig({ debug: true, name: 'Shop' })));

  expect(await (await calls.get('/openapi.json')).json()).toMatchObject({
    info: { title: 'Shop' },
    paths: {
      '/v1/users': { get: {}, post: {} },
      '/v1/users/{id}': { get: {}, patch: {}, delete: {} },
      '/v1/users/{id}/deactivate': { post: {} },
    },
  });
});

test('every route of the project belongs to a version', () => {
  const paths = api(testConfig()).routes.map(({ path }) => path);

  expect(paths.filter((path) => !path.startsWith('/v'))).toEqual([]);
});
