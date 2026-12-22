import { JsonTables, Seeder, Storage } from '@orbel/framework/store';
import { testConfig } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { seedUsers } from '../../../../src/users/application/seed.ts';
import { UsersService } from '../../../../src/users/application/service.ts';

test('the seed adds 20 users, once', async () => {
  const seeder = new Seeder(new Storage(new JsonTables(testConfig().storagePath)));

  await seedUsers(seeder);

  expect(seeder.counts).toEqual({ users: 20 });
  expect((await new UsersService(seeder.storage).find(20)).email).toBe('user20@example.com');
  await expect(seedUsers(seeder)).rejects.toThrow('The email field is already taken.');
});
