import type { Seeder } from '@orbel/framework/data';

import { UserService } from '../../src/users/user.service.ts';

/** Adds 20 fake users, for `npx orbel db seed`. */
export default async function seedUsers(seeder: Seeder): Promise<void> {
  const users = new UserService(seeder.storage);

  await seeder.add('users', 20, (fake, number) =>
    users.create({ email: `user${String(number)}@example.com`, name: fake.name() }),
  );
}
