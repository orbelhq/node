import { expect, test } from 'bun:test';

import { contracts } from '../../../../src/users/interface/contracts.ts';

const shown = { id: 1, email: 'ada@example.com', name: 'Ada' };
const { show, create, update } = contracts;

test.each([show, create, update])('a contract answers with the public JSON only', ({ returns }) => {
  expect(returns.parse({ ...shown, password: 'secret' })).toEqual(shown);
});

test('every contract says what its route does, for the documentation', () => {
  expect(Object.values(contracts).filter(({ summary }) => summary === '')).toEqual([]);
});
