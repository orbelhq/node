import { type Client, testClient } from '@orbel/framework/testing';
import { expect, test } from 'bun:test';

import { api } from '../../bootstrap/routes.ts';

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

  expect([shown.status, shown.headers.get('ETag')]).toEqual([200, '"1"']);
  expect(await shown.json()).toEqual({
    data: { ...sent, id: path.split('/').at(-1), status: 'placed', total: 7100 },
  });
});

test('the same key places one order', async () => {
  const [calls, path] = await apiWithOrder();
  const key = { 'Idempotency-Key': 'first' };
  const again = await calls.post('/v1/orders', sent, key);
  const other = await calls.post('/v1/orders', { ...sent, customer: 'Grace' }, key);
  const missing = await calls.post('/v1/orders', sent);

  expect(again.headers.get('Location')).toBe(path);
  expect([again.status, other.status, missing.status]).toEqual([201, 422, 400]);
});

test('an order is paid on the version that the client read', async () => {
  const [calls, path] = await apiWithOrder();
  const paid = await calls.post(`${path}/pay`, undefined, { 'If-Match': '"1"' });
  const late = await calls.post(`${path}/cancel`, undefined, { 'If-Match': '"1"' });

  expect([paid.status, late.status]).toEqual([200, 412]);
  expect(await paid.json()).toMatchObject({ data: { status: 'paid' } });
});

test('a paid order is not cancelled', async () => {
  const [calls, path] = await apiWithOrder();

  await calls.post(`${path}/pay`, undefined, { 'If-Match': '"1"' });

  const refused = await calls.post(`${path}/cancel`, undefined, { 'If-Match': '"2"' });

  expect(await refused.json()).toMatchObject({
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

  expect([blind.status, missing.status, (await calls.get(unknown)).status]).toEqual([428, 404, 404]);
});
