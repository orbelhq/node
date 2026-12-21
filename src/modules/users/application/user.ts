import { type Infer, object, oneOf, string } from '@orbel/framework/schema';

/** What a new user must give. */
export const CreateParams = object({
  email: string().email(),
  name: string().max(80),
});

/** What a change of a user may give: only the fields sent change. */
export const UpdateParams = CreateParams.partial();

/** How a list of users is filtered and sorted: `?name=Ada&sort=-id`. */
export const ListParams = object({
  name: string().optional(),
  sort: oneOf('id', '-id', 'name', '-name').default('id'),
});

export type CreateParams = Infer<typeof CreateParams>;
export type UpdateParams = Infer<typeof UpdateParams>;
export type ListParams = Infer<typeof ListParams>;

/** A user as it is stored. The API shows it as a `UserResponse`, its public contract. */
export interface User {
  readonly email: string;
  readonly name: string;
}
