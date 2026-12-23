import { type Client, testClient } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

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

  expect(await response.json()).toEqual({
    data: [ada],
    meta: { page: 1, per_page: 20, total: 1, last_page: 1 },
  });
});

test('a user is created with its location, active', async () => {
  const response = await (await testClient(api)).post('/v1/users', sent);

  expect([response.status, response.headers.get('Location')]).toEqual([201, '/v1/users/1']);
  expect(await response.json()).toEqual({ data: ada });
});

test('a user is shown and changed', async () => {
  const calls = await apiWithAda();
  const changed = await calls.patch('/v1/users/1', { name: 'Ada L' });
  const shown = await calls.get('/v1/users/1');

  expect([await changed.json(), await shown.json()]).toEqual(Array(2).fill({ data: { ...ada, name: 'Ada L' } }));
});

test('a deleted user is gone', async () => {
  const calls = await apiWithAda();

  expect([(await calls.delete('/v1/users/1')).status, (await calls.get('/v1/users/1')).status]).toEqual([204, 404]);
});

test('an invalid user is refused with every wrong field', async () => {
  const response = await (await apiWithAda()).post('/v1/users', { email: 'ada' });

  expect([response.status, response.headers.get('Content-Type')]).toEqual([422, 'application/problem+json']);
  expect(await response.json()).toMatchObject({
    errors: { email: ['The email field must be a valid email address.'], name: ['The name field is required.'] },
  });
});

test('an email is used once, whatever its case', async () => {
  const response = await (await apiWithAda()).post('/v1/users', { email: 'Ada@Example.com', name: 'Other' });

  expect(await response.json()).toMatchObject({
    status: 422,
    errors: { email: ['The email field is already taken.'] },
  });
});

test('a write on a version that the client did not read is refused', async () => {
  const calls = await apiWithAda();
  const tag = String((await calls.get('/v1/users/1')).headers.get('ETag'));
  const first = await calls.patch('/v1/users/1', { name: 'Ada L' }, { 'If-Match': tag });
  const late = await calls.delete('/v1/users/1', { 'If-Match': tag });

  expect([first.status, late.status]).toEqual([200, 412]);
});

test('a user is deactivated once', async () => {
  const calls = await apiWithAda();
  const first = await calls.post('/v1/users/1/deactivate', undefined);
  const second = await calls.post('/v1/users/1/deactivate', undefined);

  expect([first.status, await first.json()]).toEqual([200, { data: { ...ada, active: false } }]);
  expect([second.status, await second.json()]).toMatchObject([409, { detail: 'The user is already deactivated.' }]);
});

test('a client may choose the version in a header', async () => {
  const response = await (await testClient(api)).get('/users/42', { 'Accept-Version': '1' });

  expect(await response.json()).toMatchObject({ status: 404, detail: 'Nothing in users has the id 42.' });
});
