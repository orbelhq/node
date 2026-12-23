import assert from 'node:assert/strict';
import { test } from 'node:test';

import { OrderChanged } from '../../src/orders/domain/errors.ts';
import { Order } from '../../src/orders/domain/order.ts';

const order = Order.place('Ada', [
  { product: 'Lamp', quantity: 2, unit_price: 3550 },
  { product: 'Desk', quantity: 1, unit_price: 12000 },
]);

test('an order costs the sum of its lines', () => {
  assert.equal(order.total, 19100);
});

test('a rule gives the next version, and leaves the order as it was', () => {
  assert.partialDeepStrictEqual(
    [order.pay().state, order.state],
    [
      { status: 'paid', version: 2 },
      { status: 'placed', version: 1 },
    ],
  );
});

test('a closed order changes no more', () => {
  assert.throws(() => order.pay().cancel(), /already paid/);
  assert.throws(() => order.cancel().pay(), /already cancelled/);
});

test('an order that changed since it was read is left alone', () => {
  assert.equal(order.pay(1).state.status, 'paid');
  assert.throws(() => order.pay(2), OrderChanged);
});
