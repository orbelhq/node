import { App } from '@orbel/framework';
import { testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { usersRoutes } from '../../../../src/users/interface/routes.ts';

test('every route says what it does, for the documentation', () => {
  const app = new App(testConfig());

  app.version(1, usersRoutes);

  expect(app.routes.map(({ method, path, contract }) => [method, path, contract.summary])).toEqual([
    ['GET', '/v1/users', 'List the users'],
    ['GET', '/v1/users/{id}', 'Show a user'],
    ['POST', '/v1/users', 'Create a user'],
    ['PATCH', '/v1/users/{id}', 'Change a user'],
    ['DELETE', '/v1/users/{id}', 'Delete a user'],
  ]);
});
