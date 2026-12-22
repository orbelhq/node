import { App } from '@orbel/framework';
import { testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { v1 } from './v1.ts';

test('version 1 holds the routes of its modules', () => {
  const app = new App(testConfig());

  app.version(1, v1);

  const paths = app.routes.map(({ path }) => path);

  expect(paths).toContain('/v1/users/{id}');
  expect(paths.filter((path) => !path.startsWith('/v1/'))).toEqual([]);
});
