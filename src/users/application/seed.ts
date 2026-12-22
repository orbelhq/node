import type { Seeder } from '@orbel/framework/store';

import { UsersService } from './service.ts';

/** Adds 20 fake users, for `bunx orbel db seed`. */
export async function seedUsers(seeder: Seeder): Promise<void> {
  const users = new UsersService(seeder.storage);

  await seeder.add('users', 20, (fake, number) =>
    users.create({ email: `user${String(number)}@example.com`, name: fake.name() }),
  );
}
