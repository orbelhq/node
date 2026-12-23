import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type Client, testClient } from '@orbel/framework/testing';

import { api } from '../../bootstrap/routes.ts';

const sent = { email: 'ada@example.com', name: 'Ada' };
const ada = { id: 1, ...sent, active: true };

/** A client of an API of its own, where Ada was created. */
async function apiWithAda(): Promise<Client> {
  const calls = await testClient(api);

  await calls.post('/v1/users', sent);

  return calls;
}

test('the users are listed with their page', async () => {
  const response = await (await apiWithAda()).get('/v1/users?name=Ada&sort=-id');

  assert.deepEqual(await response.json(), {
    data: [ada],
    meta: { page: 1, per_page: 20, total: 1, last_page: 1 },
  });
});

test('a user is created with its location, active', async () => {
  const response = await (await testClient(api)).post('/v1/users', sent);

  assert.deepEqual([response.status, response.headers.get('Location')], [201, '/v1/users/1']);
  assert.deepEqual(await response.json(), { data: ada });
});

test('a user is shown and changed', async () => {
  const calls = await apiWithAda();
  const changed = await calls.patch('/v1/users/1', { name: 'Ada L' });
  const shown = await calls.get('/v1/users/1');

  assert.deepEqual([await changed.json(), await shown.json()], Array(2).fill({ data: { ...ada, name: 'Ada L' } }));
});

test('a deleted user is gone', async () => {
  const calls = await apiWithAda();

  assert.deepEqual([(await calls.delete('/v1/users/1')).status, (await calls.get('/v1/users/1')).status], [204, 404]);
});

test('an invalid user is refused with every wrong field', async () => {
  const response = await (await apiWithAda()).post('/v1/users', { email: 'ada' });

  assert.deepEqual([response.status, response.headers.get('Content-Type')], [422, 'application/problem+json']);
  assert.partialDeepStrictEqual(await response.json(), {
    errors: { email: ['The email field must be a valid email address.'], name: ['The name field is required.'] },
  });
});

test('an email is used once, whatever its case', async () => {
  const response = await (await apiWithAda()).post('/v1/users', { email: 'Ada@Example.com', name: 'Other' });

  assert.partialDeepStrictEqual(await response.json(), {
    status: 422,
    errors: { email: ['The email field is already taken.'] },
  });
});

test('a write on a version that the client did not read is refused', async () => {
  const calls = await apiWithAda();
  const tag = String((await calls.get('/v1/users/1')).headers.get('ETag'));
  const first = await calls.patch('/v1/users/1', { name: 'Ada L' }, { 'If-Match': tag });
  const late = await calls.delete('/v1/users/1', { 'If-Match': tag });

  assert.deepEqual([first.status, late.status], [200, 412]);
});

test('a user is deactivated once', async () => {
  const calls = await apiWithAda();
  const first = await calls.post('/v1/users/1/deactivate', undefined);
  const second = await calls.post('/v1/users/1/deactivate', undefined);

  assert.deepEqual([first.status, await first.json()], [200, { data: { ...ada, active: false } }]);
  assert.partialDeepStrictEqual(
    [second.status, await second.json()],
    [409, { detail: 'The user is already deactivated.' }],
  );
});

test('a client may choose the version in a header', async () => {
  const response = await (await testClient(api)).get('/users/42', { 'Accept-Version': '1' });

  assert.partialDeepStrictEqual(await response.json(), { status: 404, detail: 'Nothing in users has the id 42.' });
});
