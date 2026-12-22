import { JsonTables, Storage } from '@orbel/framework/store';
import { testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { UsersService } from '../../../../src/users/application/service.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };
const alan = { email: 'alan@example.com', name: 'Alan' };
const firstPage = { number: 1, size: 20 };

async function usersWithTwo(): Promise<UsersService> {
  const users = new UsersService(new Storage(new JsonTables(testConfig().storagePath)));

  await users.create(ada);
  await users.create(alan);

  return users;
}

test('a user is found, changed and deleted', async () => {
  const users = await usersWithTwo();

  expect(await users.update(1, { name: 'Ada L' })).toEqual({ ...ada, name: 'Ada L', id: 1 });
  expect((await users.find(1)).name).toBe('Ada L');
  await users.delete(1);
  await expect(users.find(1)).rejects.toThrow('Nothing in users has the id 1.');
});

test('the list is filtered by name and sorted', async () => {
  const users = await usersWithTwo();
  const sorted = await users.list(firstPage, { sort: '-id' });
  const filtered = await users.list(firstPage, { name: 'Ada', sort: 'id' });

  expect(sorted.rows.map(({ name }) => name)).toEqual(['Alan', 'Ada']);
  expect(filtered.meta.total).toBe(1);
});

test('an email belongs to one user', async () => {
  const users = await usersWithTwo();

  await expect(users.create(ada)).rejects.toThrow('The email field is already taken.');
});
