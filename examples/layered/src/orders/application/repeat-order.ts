import type { Order } from '../domain/order.ts';
import type { Orders } from '../domain/orders.ts';

/** Places an order again: a new one, of the same lines. */
export class RepeatOrder {
  readonly #orders: Orders;

  constructor(orders: Orders) {
    this.#orders = orders;
  }

  async run(id: string): Promise<Order> {
    const order = (await this.#orders.find(id)).repeat();

    await this.#orders.add(order);

    return order;
  }
}
