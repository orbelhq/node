import type { Check, Page, PageRequest, Storage, Table } from '@orbel/framework/data';

import type { CreateUserParams, ListUsersParams, UpdateUserParams } from './user.params.ts';
import { deactivated, User } from './user.ts';

/**
 * Reads and changes the users. Every other domain goes through it. An unknown id is a `MissingRowError`, which the API
 * answers with 404, and an email already used a `TakenError`, answered with 422.
 */
export class UserService {
  readonly #table: Table<User>;

  constructor(storage: Storage) {
    this.#table = storage.table('users', User, { unique: ['email'] });
  }

  list(page: PageRequest, { name, sort }: ListUsersParams): Promise<Page<User>> {
    return this.#table.paginate(page, { where: { name }, sort });
  }

  find(id: number): Promise<User> {
    return this.#table.find(id);
  }

  create(params: CreateUserParams): Promise<User> {
    return this.#table.create({ ...params, active: true });
  }

  /** Changes the fields given, once `check` accepts the stored user. */
  update(id: number, params: UpdateUserParams, check?: Check<User>): Promise<User> {
    return this.#table.update(id, params, check);
  }

  /** Deletes the user, once `check` accepts it. */
  delete(id: number, check?: Check<User>): Promise<void> {
    return this.#table.delete(id, check);
  }

  /** Deactivates the user in one step: of two requests at once, the second is refused. */
  deactivate(id: number): Promise<User> {
    return this.#table.change(id, deactivated);
  }
}
