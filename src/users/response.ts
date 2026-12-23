import { z } from 'zod';

/** The JSON of a user: the public contract of the API. A stored field that is not listed here is never sent. */
export const UserResponse = z.object({
  id: z.int(),
  email: z.string(),
  name: z.string(),
  active: z.boolean(),
});
