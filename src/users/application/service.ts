import type { Page, PageRequest, Storage, Table } from '@orbel/framework/store';

import type { User } from '../domain/user.ts';
import { usersTable } from '../infrastructure/table.ts';
import type { CreateParams, ListParams, UpdateParams } from './params.ts';

/**
 * Reads and changes the users. Every other module goes through it. An unknown id is a `MissingRowError`, which the API
 * answers with 404, and an email already used a `TakenError`, answered with 422.
 */
export class UsersService {
  readonly #table: Table<User>;

  constructor(storage: Storage) {
    this.#table = usersTable(storage);
  }

  list(page: PageRequest, { name, sort }: ListParams): Promise<Page<User>> {
    return this.#table.paginate(page, { where: { name }, sort });
  }

  find(id: number): Promise<User> {
    return this.#table.find(id);
  }

  create(params: CreateParams): Promise<User> {
    return this.#table.create(params);
  }

  update(id: number, params: UpdateParams): Promise<User> {
    return this.#table.update(id, params);
  }

  delete(id: number): Promise<void> {
    return this.#table.delete(id);
  }
}
