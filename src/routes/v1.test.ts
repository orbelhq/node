import { App, createConfig } from '@orbel/framework';
import { expect, test } from 'bun:test';

import { v1 } from './v1.ts';

test('version 1 holds the routes of the users', () => {
  const app = new App(createConfig({ databasePath: ':memory:' }));

  app.version(1, (router) => {
    v1(router, app.database);
  });

  expect(app.routes.map(({ method, path }) => `${method} ${path}`)).toEqual([
    'GET /v1/users',
    'GET /v1/users/{id}',
    'POST /v1/users',
    'PATCH /v1/users/{id}',
    'DELETE /v1/users/{id}',
  ]);
});
