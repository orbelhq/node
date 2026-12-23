import type { Order } from '../domain/order.ts';
import type { Orders } from '../domain/orders.ts';

/** Shows an order. */
export class ShowOrder {
  readonly #orders: Orders;

  constructor(orders: Orders) {
    this.#orders = orders;
  }

  run(id: string): Promise<Order> {
    return this.#orders.find(id);
  }
}
