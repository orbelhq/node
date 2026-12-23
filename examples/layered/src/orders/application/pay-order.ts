import type { Order } from '../domain/order.ts';
import type { Orders } from '../domain/orders.ts';

/** Pays an order, unless it changed since the version that the client read. */
export class PayOrder {
  readonly #orders: Orders;

  constructor(orders: Orders) {
    this.#orders = orders;
  }

  run(id: string, expected?: number): Promise<Order> {
    return this.#orders.change(id, (order) => order.pay(expected));
  }
}
