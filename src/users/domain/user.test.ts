import { expect, test } from 'bun:test';

import { User } from './user.ts';

const ada = { id: 1, email: 'ada@example.com', name: 'Ada' };

test('only the fields of the model are stored', () => {
  expect(User.parse({ ...ada, role: 'admin' })).toEqual(ada);
});
