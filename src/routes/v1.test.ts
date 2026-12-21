import { App, createConfig } from '@orbel/framework';
import { expect, test } from 'bun:test';

import { v1 } from './v1.ts';

test('version 1 holds the routes of its modules', () => {
  const app = new App(createConfig({ databasePath: ':memory:' }));

  app.version(1, (router) => {
    v1(router, app.database);
  });

  const paths = app.routes.map(({ path }) => path);

  expect(paths).toContain('/v1/users/{id}');
  expect(paths.filter((path) => !path.startsWith('/v1/'))).toEqual([]);
});
