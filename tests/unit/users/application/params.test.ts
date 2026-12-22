import { expect, test } from 'bun:test';
import type { z } from 'zod';

import { CreateParams, ListParams, UpdateParams } from '../../../../src/users/application/params.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };

/** The fields that a request is refused for. */
function wrongFields(schema: z.ZodType, sent: object): readonly string[] {
  return (schema.safeParse(sent).error?.issues ?? []).map(({ path }) => path.join('.'));
}

test('a new user gives an email address and a name', () => {
  expect(CreateParams.parse(ada)).toEqual(ada);
  expect(wrongFields(CreateParams, { email: 'ada', name: 'a'.repeat(81) })).toEqual(['email', 'name']);
});

test('a change gives any field, still valid', () => {
  expect(UpdateParams.parse({ name: 'Ada' })).toEqual({ name: 'Ada' });
  expect(wrongFields(UpdateParams, { name: '' })).toEqual(['name']);
});

test('a list is sorted by id unless it says otherwise', () => {
  expect(ListParams.parse({})).toEqual({ sort: 'id' });
});
