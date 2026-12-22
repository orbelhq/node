import { expect, test } from 'bun:test';

import * as facade from '../../../src/users/index.ts';

test('the module shows its service and its routes only', () => {
  expect(Object.keys(facade).sort()).toEqual(['UsersService', 'usersRoutes']);
});
