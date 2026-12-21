import { integer, object, string } from '@orbel/framework/schema';

/** The JSON of a user: the public contract of the API. A stored field that is not listed here is never sent. */
export const UserResponse = object({
  id: integer(),
  email: string(),
  name: string(),
});
