import { Database } from '@orbel/framework/database';
import { expect, test } from 'bun:test';

import { UsersService } from './service.ts';

const ada = { email: 'ada@example.com', name: 'Ada' };
const alan = { email: 'alan@example.com', name: 'Alan' };
const firstPage = { number: 1, size: 20 };

function usersWithTwo(): UsersService {
  const users = new UsersService(new Database(':memory:'));

  users.create(ada);
  users.create(alan);

  return users;
}

test('a user is found, changed and deleted', () => {
  const users = usersWithTwo();
  const find = (): unknown => users.find(1);

  expect(users.update(1, { name: 'Ada L' })).toEqual({ ...ada, name: 'Ada L', id: 1 });
  expect(users.find(1).name).toBe('Ada L');
  users.delete(1);
  expect(find).toThrow('Nothing in users has the id 1.');
});

test('the list is filtered by name and sorted', () => {
  const users = usersWithTwo();

  expect(users.list(firstPage, { sort: '-id' }).rows.map(({ name }) => name)).toEqual(['Alan', 'Ada']);
  expect(users.list(firstPage, { name: 'Ada', sort: 'id' }).meta.total).toBe(1);
});

test('an email belongs to one user', () => {
  const users = usersWithTwo();
  const create = (): unknown => users.create(ada);

  expect(create).toThrow('The email field is already taken.');
});
