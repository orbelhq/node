import { JsonTables, Storage } from '@orbel/framework/store';
import { testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { usersTable } from '../../../../src/users/infrastructure/table.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };

test('a user is kept in the table, once per email', async () => {
  const table = usersTable(new Storage(new JsonTables(testConfig().storagePath)));

  expect(await table.create(ada)).toEqual({ id: 1, ...ada });
  await expect(table.create(ada)).rejects.toThrow('The email field is already taken.');
});
