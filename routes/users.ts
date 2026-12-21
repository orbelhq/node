import { type App, pageOf, type Router } from '@orbel/framework';

import { CreateParams, ListParams, UpdateParams, UserResponse, UsersController, UsersService } from '#users';

/** The routes of the users. A contract validates the input, types the controller and documents the route. */
export function usersRoutes(router: Router, app: App): void {
  const users = new UsersController(new UsersService(app.database));

  router.get('/users', { summary: 'List the users', query: ListParams, returns: pageOf(UserResponse) }, users.list);
  router.get('/users/{id}', { summary: 'Show a user', returns: UserResponse }, users.show);
  router.post('/users', { summary: 'Create a user', body: CreateParams, returns: UserResponse }, users.create);
  router.patch('/users/{id}', { summary: 'Change a user', body: UpdateParams, returns: UserResponse }, users.update);
  router.delete('/users/{id}', { summary: 'Delete a user' }, users.delete);
}
