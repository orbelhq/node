import { type App, pageOf, route, type RouteList } from '@orbel/framework';

import { UserController } from './controller.ts';
import { CreateUserParams, ListUsersParams, UpdateUserParams } from './params.ts';
import { UserResponse } from './response.ts';
import { UserService } from './service.ts';

/**
 * The routes of the users: `bootstrap/routes.ts` lists them in a version.
 *
 * They are an example, open to anyone: before you put the API online, protect those that change something with
 * `.requireSession(sessions)`, or remove them.
 */
export function usersRoutes(app: App): RouteList {
  const users = new UserController(new UserService(app.storage));

  return [reads(users), writes(users)];
}

function reads(users: UserController): RouteList {
  return [
    route
      .get('/users')
      .summary('List the users')
      .query(ListUsersParams)
      .returns(pageOf(UserResponse))
      .handle(users.list),
    route.get('/users/{id:int}').summary('Show a user').returns(UserResponse).handle(users.show),
  ];
}

function writes(users: UserController): RouteList {
  return [
    route.post('/users').summary('Create a user').body(CreateUserParams).creates(UserResponse).handle(users.create),
    route
      .patch('/users/{id:int}')
      .summary('Change a user')
      .body(UpdateUserParams)
      .returns(UserResponse)
      .precondition()
      .handle(users.update),
    route.delete('/users/{id:int}').summary('Delete a user').precondition().handle(users.delete),
    route
      .post('/users/{id:int}/deactivate')
      .summary('Deactivate a user')
      .returns(UserResponse)
      .handle(users.deactivate),
  ];
}
