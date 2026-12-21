import { expect, test } from 'bun:test';

import { CreateParams } from './params.ts';
import type { User } from './user.ts';

test('what a valid request gives is stored as it is', () => {
  const stored: User = { email: 'ada@example.com', name: 'Ada' };

  expect(CreateParams.check(stored)).toEqual({ value: stored });
});
