import { type Context, created, type Reply } from '@orbel/framework';
import type { Page, Row } from '@orbel/framework/database';

import type { CreateParams, ListParams, UpdateParams } from '../params.ts';
import type { UsersService } from '../service.ts';
import type { User } from '../user.ts';
import { UserResponse } from './response.ts';

/** The id of a user, in the path of its routes. */
interface UserPath {
  readonly id: number;
}

/** Answers the routes of the users, declared in `routes/users.ts`. An unknown id answers 404 by itself. */
export class UsersController {
  readonly #users: UsersService;

  constructor(users: UsersService) {
    this.#users = users;
  }

  /** The users of a page, filtered and sorted: `?name=Ada&sort=-id`. */
  readonly list = ({ page, query }: Context<unknown, ListParams>): Page<Row<User>> => this.#users.list(page, query);

  /** One user. */
  readonly show = ({ params }: Context<UserPath>): Row<User> => this.#users.find(params.id);

  /** Creates a user, and answers 201 with its location. */
  readonly create = ({ body, location }: Context<unknown, unknown, CreateParams>): Reply<Row<User>> => {
    const user = this.#users.create(body);

    return created(location(user.id), user);
  };

  /** Changes the fields sent, unless `If-Match` names another version of the user. */
  readonly update = (context: Context<UserPath, unknown, UpdateParams>): Row<User> => {
    this.#checkUnchanged(context);

    return this.#users.update(context.params.id, context.body);
  };

  /** Deletes a user, unless `If-Match` names another version of it. */
  readonly delete = (context: Context<UserPath>): void => {
    this.#checkUnchanged(context);
    this.#users.delete(context.params.id);
  };

  #checkUnchanged({ params, checkPrecondition }: Context<UserPath>): void {
    checkPrecondition(UserResponse, this.#users.find(params.id));
  }
}
