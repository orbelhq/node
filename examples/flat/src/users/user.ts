import { RefusedError } from '@orbel/framework/domain';
import { z } from 'zod';

/** A user as it is stored. The API shows it as a `UserResponse`, its public contract. */
export const User = z.object({
  id: z.int(),
  email: z.string(),
  name: z.string(),
  active: z.boolean(),
});

export type User = z.infer<typeof User>;

/** What changes in a user that is deactivated. A user is deactivated once: the API answers 409 to the second time. */
export function deactivated(user: User): Pick<User, 'active'> {
  if (!user.active) {
    throw new RefusedError('The user is already deactivated.');
  }

  return { active: false };
}
