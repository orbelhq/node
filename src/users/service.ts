import type { Database, Page, PageRequest, Row, Table } from '@orbel/framework/database';

import type { CreateParams, ListParams, UpdateParams } from './params.ts';
import type { User } from './user.ts';

/**
 * Reads and changes the users. Every other module goes through it. An unknown id is a `MissingRowError`, which the API
 * answers with 404, and an email already used a `TakenError`, answered with 422.
 */
export class UsersService {
  readonly #table: Table<User>;

  constructor(database: Database) {
    this.#table = database.table<User>('users', { unique: ['email'] });
  }

  list(page: PageRequest, { name, sort }: ListParams): Page<Row<User>> {
    return this.#table.list(page, { where: { name }, sort });
  }

  find(id: number): Row<User> {
    return this.#table.find(id);
  }

  create(params: CreateParams): Row<User> {
    return this.#table.create(params);
  }

  update(id: number, params: UpdateParams): Row<User> {
    return this.#table.update(id, params);
  }

  delete(id: number): void {
    this.#table.delete(id);
  }
}
