import { z } from 'zod';

/** What a request that creates a user must give. */
export const CreateUserParams = z.object({
  email: z.email().max(254).toLowerCase(),
  name: z.string().min(1).max(80),
});

/** What a change of a user may give: only the fields sent change. */
export const UpdateUserParams = CreateUserParams.partial();

/** How a list of users is filtered and sorted: `?name=Ada&sort=-id`. */
export const ListUsersParams = z.object({
  name: z.string().optional(),
  sort: z.enum(['id', '-id', 'name', '-name']).default('id'),
});

export type CreateUserParams = z.infer<typeof CreateUserParams>;
export type UpdateUserParams = z.infer<typeof UpdateUserParams>;
export type ListUsersParams = z.infer<typeof ListUsersParams>;
