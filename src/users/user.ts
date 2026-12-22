import { z } from 'zod';

/** A user as it is stored. The API shows it as a `UserResponse`, its public contract. */
export const User = z.object({
  id: z.int(),
  email: z.string(),
  name: z.string(),
});

export type User = z.infer<typeof User>;
