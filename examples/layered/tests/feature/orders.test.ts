import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type Client, runJobs, testClient } from '@orbel/framework/testing';

import { api } from '../../bootstrap/routes.ts';
import { deleteCancelledJob } from '../../src/orders/infrastructure/delete-cancelled.job.ts';

const sent = { customer: 'Ada', lines: [{ product: 'Lamp', quantity: 2, unit_price: 3550 }] };

/** A client of an API of its own, with the path of an order that was placed there. */
async function apiWithOrder(): Promise<readonly [calls: Client, path: string]> {
  const calls = await testClient(api);
  const placed = await calls.post('/v1/orders', sent, { 'Idempotency-Key': 'first' });

  return [calls, String(placed.headers.get('Location'))];
}

test('an order is placed with its total, then shown', async () => {
  const [calls, path] = await apiWithOrder();
  const shown = await calls.get(path);

  assert.deepEqual([shown.status, shown.headers.get('ETag')], [200, '"1"']);
  assert.deepEqual(await shown.json(), {
    data: { ...sent, id: path.split('/').at(-1), status: 'placed', total: 7100 },
  });
});

test('the same key places one order', async () => {
  const [calls, path] = await apiWithOrder();
  const key = { 'Idempotency-Key': 'first' };
  const again = await calls.post('/v1/orders', sent, key);
  const other = await calls.post('/v1/orders', { ...sent, customer: 'Grace' }, key);
  const missing = await calls.post('/v1/orders', sent);

  assert.equal(again.headers.get('Location'), path);
  assert.deepEqual([again.status, other.status, missing.status], [201, 422, 400]);
});

test('an order is placed again, beside the first', async () => {
  const [calls, path] = await apiWithOrder();
  const key = { 'Idempotency-Key': 'second' };
  const repeated = await calls.post(`${path}/repeat`, undefined, key);
  const again = await calls.post(`${path}/repeat`, undefined, key);
  const place = String(repeated.headers.get('Location'));

  assert.notEqual(place, path);
  assert.equal(again.headers.get('Location'), place);
  assert.equal(repeated.status, 201);
  assert.partialDeepStrictEqual(await (await calls.get(place)).json(), { data: { ...sent, status: 'placed' } });
});

test('an order is paid on the version that the client read', async () => {
  const [calls, path] = await apiWithOrder();
  const paid = await calls.post(`${path}/pay`, undefined, { 'If-Match': '"1"' });
  const late = await calls.post(`${path}/cancel`, undefined, { 'If-Match': '"1"' });

  assert.deepEqual([paid.status, paid.headers.get('ETag'), late.status], [200, '"2"', 412]);
  assert.partialDeepStrictEqual(await paid.json(), { data: { status: 'paid' } });
});

test('a paid order is not cancelled', async () => {
  const [calls, path] = await apiWithOrder();

  await calls.post(`${path}/pay`, undefined, { 'If-Match': '"1"' });

  const refused = await calls.post(`${path}/cancel`, undefined, { 'If-Match': '"2"' });

  assert.partialDeepStrictEqual(await refused.json(), {
    status: 409,
    title: 'The order is closed',
    detail: 'The order is already paid.',
  });
});

test('a change names the version that it read, and an order that exists', async () => {
  const [calls, path] = await apiWithOrder();
  const unknown = '/v1/orders/0195f3a0-0000-7000-8000-000000000001';
  const blind = await calls.post(`${path}/pay`, undefined);
  const missing = await calls.post(`${unknown}/pay`, undefined, { 'If-Match': '"1"' });

  assert.deepEqual([blind.status, missing.status, (await calls.get(unknown)).status], [428, 404, 404]);
});

test('an order that does not exist is a 404 in the words of the domain, read or changed', async () => {
  const calls = await testClient(api);
  const path = '/v1/orders/0195f3a0-0000-7000-8000-000000000001';
  const answers = [await calls.get(path), await calls.post(`${path}/pay`, undefined, { 'If-Match': '"1"' })];

  for (const answer of answers) {
    assert.partialDeepStrictEqual(await answer.json(), { status: 404, detail: 'No order has this id.' });
  }
});

test('a cancelled order is deleted after 30 days, and the others are kept', async () => {
  const [calls, path] = await apiWithOrder();
  const kept = await calls.post(`${path}/repeat`, undefined, { 'Idempotency-Key': 'second' });
  const jobs = calls.app.queue(deleteCancelledJob);
  const day = 24 * 60 * 60 * 1000;
  const statusAfter = async (days: number): Promise<number> => {
    await jobs.enqueue('orders.delete_cancelled', { scheduled_at: Date.now() + days * day });
    assert.equal(await runJobs(calls.app), 1);

    return (await calls.get(path)).status;
  };

  await calls.post(`${path}/cancel`, undefined, { 'If-Match': '"1"' });
  assert.deepEqual([await statusAfter(29), await statusAfter(31)], [200, 404]);
  assert.equal((await calls.get(String(kept.headers.get('Location')))).status, 200);
});
