import { expect, test } from 'bun:test';

import * as facade from './index.ts';

test('the module shows its service, its controller, its contracts and its seed only', () => {
  expect(Object.keys(facade).sort()).toEqual(['UsersController', 'UsersService', 'contracts', 'seedUsers']);
});
