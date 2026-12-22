import { type Client, client, testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { api } from '../../routes/api.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };

/** A client of an API of its own, where Ada was created. */
async function apiWithAda(): Promise<Client> {
  const calls = client(api(testConfig()));

  await calls.post('/v1/users', ada);

  return calls;
}

test('the users are listed with their page', async () => {
  const response = await (await apiWithAda()).get('/v1/users?name=Ada&sort=-id');

  expect(await response.json()).toEqual({
    data: [{ id: 1, ...ada }],
    meta: { page: 1, per_page: 20, total: 1, last_page: 1 },
  });
});

test('a user is shown and changed', async () => {
  const calls = await apiWithAda();
  const changed = await calls.patch('/v1/users/1', { name: 'Ada L' });
  const shown = await calls.get('/v1/users/1');

  expect([await changed.json(), await shown.json()]).toEqual(
    Array(2).fill({ data: { id: 1, email: ada.email, name: 'Ada L' } }),
  );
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

test('an email is used once', async () => {
  const response = await (await apiWithAda()).post('/v1/users', { ...ada, name: 'Other' });

  expect(await response.json()).toMatchObject({
    status: 422,
    errors: { email: ['The email field is already taken.'] },
  });
});
