import { type Context, created, type Reply } from '@orbel/framework';
import type { Page } from '@orbel/framework/store';

import type { CreateParams, ListParams, UpdateParams } from '../application/params.ts';
import type { UsersService } from '../application/service.ts';
import type { User } from '../domain/user.ts';
import { UserResponse } from './response.ts';

/** The id of a user, in the path of its routes. */
interface UserPath {
  readonly id: number;
}

/** Answers the routes of the users, declared in `routes/v1/users.ts`. An unknown id answers 404 by itself. */
export class UsersController {
  readonly #users: UsersService;

  constructor(users: UsersService) {
    this.#users = users;
  }

  /** The users of a page, filtered and sorted: `?name=Ada&sort=-id`. */
  readonly list = ({ page, query }: Context<unknown, ListParams>): Promise<Page<User>> => this.#users.list(page, query);

  /** One user. */
  readonly show = ({ params }: Context<UserPath>): Promise<User> => this.#users.find(params.id);

  /** Creates a user, and answers 201 with its location. */
  readonly create = async ({ body, location }: Context<unknown, unknown, CreateParams>): Promise<Reply<User>> => {
    const user = await this.#users.create(body);

    return created(location(user.id), user);
  };

  /** Changes the fields sent, unless `If-Match` names another version of the user. */
  readonly update = async (context: Context<UserPath, unknown, UpdateParams>): Promise<User> => {
    await this.#checkUnchanged(context);

    return this.#users.update(context.params.id, context.body);
  };

  /** Deletes a user, unless `If-Match` names another version of it. */
  readonly delete = async (context: Context<UserPath>): Promise<void> => {
    await this.#checkUnchanged(context);
    await this.#users.delete(context.params.id);
  };

  async #checkUnchanged({ params, checkPrecondition }: Context<UserPath>): Promise<void> {
    checkPrecondition(UserResponse, await this.#users.find(params.id));
  }
}
