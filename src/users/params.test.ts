import { expect, test } from 'bun:test';

import { CreateParams, ListParams, UpdateParams } from './params.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };

test('a new user gives an email address and a name', () => {
  expect(CreateParams.check(ada)).toEqual({ value: ada });
  expect(CreateParams.check({ email: 'ada', name: 'a'.repeat(81) })).toEqual({
    issues: [
      { path: 'email', message: 'must be a valid email address' },
      { path: 'name', message: 'must be at most 80 characters' },
    ],
  });
});

test('a change gives any field, still valid', () => {
  expect(UpdateParams.check({ name: 'Ada' })).toEqual({ value: { name: 'Ada' } });
  expect(UpdateParams.check({ name: '' })).toEqual({ issues: [{ path: 'name', message: 'is required' }] });
});

test('a list is sorted by id unless it says otherwise', () => {
  expect(ListParams.check({})).toEqual({ value: { sort: 'id' } });
});
