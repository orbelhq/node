import { expect, test } from 'bun:test';

import * as facade from './index.ts';

test('the module shows its service, its controller, its seed and its contracts only', () => {
  expect(Object.keys(facade).sort()).toEqual([
    'CreateParams',
    'ListParams',
    'UpdateParams',
    'UserResponse',
    'UsersController',
    'UsersService',
    'seedUsers',
  ]);
});
