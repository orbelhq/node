import { expect, test } from 'bun:test';

import { Order } from '../../src/orders/domain/order.ts';

const order = Order.place('Ada', [
  { product: 'Lamp', quantity: 2, unit_price: 3550 },
  { product: 'Desk', quantity: 1, unit_price: 12000 },
]);

test('an order costs the sum of its lines', () => {
  expect(order.total).toBe(19100);
});

test('a rule gives the next version, and leaves the order as it was', () => {
  expect([order.pay().state, order.state]).toMatchObject([
    { status: 'paid', version: 2 },
    { status: 'placed', version: 1 },
  ]);
});

test('a closed order changes no more', () => {
  expect(() => order.pay().cancel()).toThrow('The order is already paid.');
  expect(() => order.cancel().pay()).toThrow('The order is already cancelled.');
});
