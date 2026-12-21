import { expect, test } from 'bun:test';

import * as facade from './index.ts';

test('the module shows its service, its controller and its contracts only', () => {
  expect(Object.keys(facade).sort()).toEqual([
    'CreateParams',
    'ListParams',
    'UpdateParams',
    'UserResponse',
    'UsersController',
    'UsersService',
  ]);
});
