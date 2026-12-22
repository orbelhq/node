import { App, type Router } from '@orbel/framework';
import { type Client, client, testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { CreateParams, UpdateParams } from '../../../../src/users/application/params.ts';
import { UsersService } from '../../../../src/users/application/service.ts';
import { UsersController } from '../../../../src/users/interface/controller.ts';
import { UserResponse } from '../../../../src/users/interface/response.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };

function declare(router: Router, controller: UsersController): void {
  router.get('/users/{id}').returns(UserResponse).handle(controller.show);
  router.post('/users').body(CreateParams).returns(UserResponse).handle(controller.create);
  router.patch('/users/{id}').body(UpdateParams).returns(UserResponse).handle(controller.update);
  router.delete('/users/{id}').handle(controller.delete);
}

/** A client of the controller alone, where Ada was created. */
async function controllerWithAda(): Promise<Client> {
  const app = new App(testConfig());

  app.version(1, (router) => {
    declare(router, new UsersController(new UsersService(app.storage)));
  });
  await client(app).post('/v1/users', ada);

  return client(app);
}

test('a user is created with its location', async () => {
  const response = await (await controllerWithAda()).post('/v1/users', { email: 'alan@example.com', name: 'Alan' });

  expect([response.status, response.headers.get('Location')]).toEqual([201, '/v1/users/2']);
  expect(await response.json()).toEqual({ data: { id: 2, email: 'alan@example.com', name: 'Alan' } });
});

test('a change keeps the fields that were not sent', async () => {
  const response = await (await controllerWithAda()).patch('/v1/users/1', { name: 'Ada L' });

  expect(await response.json()).toEqual({ data: { id: 1, email: ada.email, name: 'Ada L' } });
});

test('a write on a version that the client did not read is refused', async () => {
  const api = await controllerWithAda();
  const tag = String((await api.get('/v1/users/1')).headers.get('ETag'));
  const first = await api.patch('/v1/users/1', { name: 'Ada L' }, { 'If-Match': tag });
  const late = await api.delete('/v1/users/1', { 'If-Match': tag });

  expect([first.status, late.status]).toEqual([200, 412]);
});
