import type { Storage, Table } from '@orbel/framework/store';

import { User } from '../domain/user.ts';

/** The table of the users. An email already used is a `TakenError`, which the API answers with 422. */
export function usersTable(storage: Storage): Table<User> {
  return storage.table('users', User, { unique: ['email'] });
}
