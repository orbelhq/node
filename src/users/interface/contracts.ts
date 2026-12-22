import { pageOf } from '@orbel/framework';

import { CreateParams, ListParams, UpdateParams } from '../application/params.ts';
import { UserResponse } from './response.ts';

/**
 * What each route of the users reads and answers.
 * A contract validates the input, types the controller and documents the route.
 */
export const contracts = {
  list: { summary: 'List the users', query: ListParams, returns: pageOf(UserResponse) },
  show: { summary: 'Show a user', returns: UserResponse },
  create: { summary: 'Create a user', body: CreateParams, returns: UserResponse },
  update: { summary: 'Change a user', body: UpdateParams, returns: UserResponse },
  delete: { summary: 'Delete a user' },
};
