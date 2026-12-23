import { z } from 'zod';

/** What a request that creates a user must give. */
export const CreateParams = z.object({
  email: z.email().max(254).toLowerCase(),
  name: z.string().min(1).max(80),
});

/** What a change of a user may give: only the fields sent change. */
export const UpdateParams = CreateParams.partial();

/** How a list of users is filtered and sorted: `?name=Ada&sort=-id`. */
export const ListParams = z.object({
  name: z.string().optional(),
  sort: z.enum(['id', '-id', 'name', '-name']).default('id'),
});

export type CreateParams = z.infer<typeof CreateParams>;
export type UpdateParams = z.infer<typeof UpdateParams>;
export type ListParams = z.infer<typeof ListParams>;
