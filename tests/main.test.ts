import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { test } from 'node:test';

const folder = mkdtempSync(join(tmpdir(), 'orbel-'));
const databaseUrl = `sqlite:${join(folder, 'database.sqlite')}`;
const env = { ...process.env, DATABASE_URL: databaseUrl, LOG_LEVEL: 'info' };

// The address in the record `serving`: Node.js may write a warning before it.
async function addressOf(log: AsyncIterable<string>): Promise<string> {
  for await (const line of log) {
    if (line.startsWith('{')) {
      return (JSON.parse(line) as { url: string }).url;
    }
  }

  throw new Error('The process stopped before it served.');
}

test('the process serves the migrated API until a SIGTERM', async (context) => {
  assert.equal(spawnSync(process.execPath, ['src/orbel.ts', 'migrate'], { env }).status, 0);

  const server = spawn(process.execPath, ['src/main.ts'], { env, stdio: ['ignore', 'ignore', 'pipe'] });
  context.after(() => {
    server.kill();
    rmSync(folder, { recursive: true, force: true });
  });

  const url = await addressOf(createInterface({ input: server.stderr }));

  assert.equal((await fetch(`${url}/ready`)).status, 200);
  server.kill('SIGTERM');
  assert.deepEqual(await once(server, 'exit'), [0, null]);
});
