import { App, createConfig } from '@orbel/framework';
import { type Client, client } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { UsersService } from '../application/service.ts';
import { usersRoutes } from './routes.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };

/** A client of an API of its own, where Ada was created. */
async function apiWithAda(): Promise<Client> {
  const app = new App(createConfig({ databasePath: ':memory:' }));

  app.version(1, (router) => {
    usersRoutes(router, new UsersService(app.database));
  });

  await client(app).post('/v1/users', ada);

  return client(app);
}

test('a user is created with its location', async () => {
  const response = await (await apiWithAda()).post('/v1/users', { email: 'alan@example.com', name: 'Alan' });

  expect([response.status, response.headers.get('Location')]).toEqual([201, '/v1/users/2']);
  expect(await response.json()).toEqual({ data: { id: 2, email: 'alan@example.com', name: 'Alan' } });
});

test('the users are listed with their page', async () => {
  const response = await (await apiWithAda()).get('/v1/users?name=Ada&sort=-id');

  expect(await response.json()).toEqual({
    data: [{ id: 1, ...ada }],
    meta: { page: 1, per_page: 20, total: 1, last_page: 1 },
  });
});

test('a change keeps the fields that were not sent', async () => {
  const api = await apiWithAda();

  expect(await (await api.patch('/v1/users/1', { name: 'Ada L' })).json()).toEqual({
    data: { id: 1, email: ada.email, name: 'Ada L' },
  });
});

test('a deleted user is gone', async () => {
  const api = await apiWithAda();

  expect([(await api.delete('/v1/users/1')).status, (await api.get('/v1/users/1')).status]).toEqual([204, 404]);
});

test('a write on a version that the client did not read is refused', async () => {
  const api = await apiWithAda();
  const tag = String((await api.get('/v1/users/1')).headers.get('ETag'));
  const first = await api.patch('/v1/users/1', { name: 'Ada L' }, { 'If-Match': tag });
  const late = await api.delete('/v1/users/1', { 'If-Match': tag });

  expect([first.status, late.status]).toEqual([200, 412]);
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
