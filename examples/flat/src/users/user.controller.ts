import { type ById, type Context, type Created, created, type Precondition } from '@orbel/framework';
import type { Page, PageRequest } from '@orbel/framework/data';

import type { CreateUserParams, ListUsersParams, UpdateUserParams } from './user.params.ts';
import { UserResponse } from './user.response.ts';
import type { UserService } from './user.service.ts';
import type { User } from './user.ts';

/** Answers the routes of the users. An unknown id answers 404 by itself. */
export class UserController {
  readonly #service: UserService;

  constructor(service: UserService) {
    this.#service = service;
  }

  /** A page of the users, filtered and sorted: `?name=Ada&sort=-id`. */
  readonly list = ({ page, query }: Context<{ page: PageRequest; query: ListUsersParams }>): Promise<Page<User>> =>
    this.#service.list(page, query);

  /** Shows a user. */
  readonly show = ({ params }: Context<{ params: ById }>): Promise<User> => this.#service.find(params.id);

  /** Creates a user, and answers 201 with its location. */
  readonly create = async ({ body }: Context<{ body: CreateUserParams }>): Promise<Created<User>> =>
    created(await this.#service.create(body));

  /** Changes the fields sent, unless `If-Match` names another version of the user. */
  readonly update = ({
    params,
    body,
    precondition,
  }: Context<{ params: ById; body: UpdateUserParams; precondition: Precondition }>): Promise<User> =>
    this.#service.update(params.id, body, precondition.on(UserResponse));

  /** Deletes a user, unless `If-Match` names another version of it. */
  readonly delete = ({ params, precondition }: Context<{ params: ById; precondition: Precondition }>): Promise<void> =>
    this.#service.delete(params.id, precondition.on(UserResponse));

  /** Deactivates a user, once: the second time answers 409. */
  readonly deactivate = ({ params }: Context<{ params: ById }>): Promise<User> => this.#service.deactivate(params.id);
}
