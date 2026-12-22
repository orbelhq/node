import { expect, test } from 'bun:test';

import { CreateParams } from './params.ts';
import { User } from './user.ts';

test('what a valid request gives is stored as it is', () => {
  const sent = CreateParams.parse({ email: 'ada@example.com', name: 'Ada' });

  expect(User.parse({ id: 1, ...sent })).toEqual({ id: 1, ...sent });
});
