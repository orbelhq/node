import type { Order } from '../domain/order.ts';
import type { Orders } from '../domain/orders.ts';

/** Pays an order, once `check` accepts the version of it that is stored. */
export class PayOrder {
  readonly #orders: Orders;

  constructor(orders: Orders) {
    this.#orders = orders;
  }

  run(id: string, check: (version: number) => void): Promise<Order> {
    return this.#orders.change(id, (order) => {
      check(order.state.version);

      return order.pay();
    });
  }
}
