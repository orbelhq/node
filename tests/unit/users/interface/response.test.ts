import { expect, test } from 'bun:test';

import { UserResponse } from '../../../../src/users/interface/response.ts';

test('a field that is not in the contract is never sent', () => {
  const stored = { id: 1, email: 'ada@example.com', name: 'Ada', password: 'secret' };

  expect(UserResponse.parse(stored)).toEqual({ id: 1, email: 'ada@example.com', name: 'Ada' });
});
