import { type App, pageOf, type Router } from '@orbel/framework';

import { CreateParams, ListParams, UpdateParams } from '../application/params.ts';
import { UsersService } from '../application/service.ts';
import { UsersController } from './controller.ts';
import { UserResponse } from './response.ts';

/**
 * Declares the routes of the users: `routes/api.ts` lists them in a version.
 *
 * They are an example, open to anyone: before you put the API online, protect those that change something with
 * `.requireSession(sessions)`, or remove them.
 */
export function usersRoutes(router: Router, app: App): void {
  const controller = new UsersController(new UsersService(app.storage));

  declareReads(router, controller);
  declareWrites(router, controller);
}

function declareReads(router: Router, controller: UsersController): void {
  router
    .get('/users')
    .summary('List the users')
    .query(ListParams)
    .returns(pageOf(UserResponse))
    .handle(controller.list);
  router.get('/users/{id}').summary('Show a user').returns(UserResponse).handle(controller.show);
}

function declareWrites(router: Router, controller: UsersController): void {
  router.post('/users').summary('Create a user').body(CreateParams).returns(UserResponse).handle(controller.create);
  router
    .patch('/users/{id}')
    .summary('Change a user')
    .body(UpdateParams)
    .returns(UserResponse)
    .handle(controller.update);
  router.delete('/users/{id}').summary('Delete a user').handle(controller.delete);
}
