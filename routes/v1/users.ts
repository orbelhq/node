import type { App, Router } from '@orbel/framework';

import * as users from '#users';

/** The routes of the users, one line each. */
export function usersRoutes(router: Router, app: App): void {
  const { contracts } = users;
  const controller = new users.UsersController(new users.UsersService(app.storage));

  router.get('/users', contracts.list, controller.list);
  router.get('/users/{id}', contracts.show, controller.show);
  router.post('/users', contracts.create, controller.create);
  router.patch('/users/{id}', contracts.update, controller.update);
  router.delete('/users/{id}', contracts.delete, controller.delete);
}
