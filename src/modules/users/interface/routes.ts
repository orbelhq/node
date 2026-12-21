import { created, pageOf, type Router } from '@orbel/framework';

import type { UsersService } from '../application/service.ts';
import { CreateParams, ListParams, UpdateParams } from '../application/user.ts';
import { UserResponse } from './response.ts';

/** The routes of the users. Each contract validates the input, types the handler and documents the route. */
export function usersRoutes(router: Router, users: UsersService): void {
  readRoutes(router, users);
  createRoute(router, users);
  changeRoutes(router, users);
}

function readRoutes(router: Router, users: UsersService): void {
  router.get(
    '/users',
    { summary: 'List the users', query: ListParams, returns: pageOf(UserResponse) },
    ({ page, query }) => users.list(page, query),
  );

  router.get('/users/{id}', { summary: 'Show a user', returns: UserResponse }, ({ params }) => users.find(params.id));
}

function createRoute(router: Router, users: UsersService): void {
  router.post(
    '/users',
    { summary: 'Create a user', body: CreateParams, returns: UserResponse },
    ({ body, location }) => {
      const user = users.create(body);

      return created(location(user.id), user);
    },
  );
}

// A write with If-Match changes only the version of the user that the client read.
function changeRoutes(router: Router, users: UsersService): void {
  router.patch(
    '/users/{id}',
    { summary: 'Change a user', body: UpdateParams, returns: UserResponse },
    ({ params, body, checkPrecondition }) => {
      checkPrecondition(UserResponse, users.find(params.id));

      return users.update(params.id, body);
    },
  );

  router.delete('/users/{id}', { summary: 'Delete a user' }, ({ params, checkPrecondition }) => {
    checkPrecondition(UserResponse, users.find(params.id));
    users.delete(params.id);
  });
}
