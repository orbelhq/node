import { Order, type OrderLine } from '../domain/order.ts';
import type { Orders } from '../domain/orders.ts';

/** Places an order for a customer. */
export class PlaceOrder {
  readonly #orders: Orders;

  constructor(orders: Orders) {
    this.#orders = orders;
  }

  async run(customer: string, lines: readonly OrderLine[]): Promise<Order> {
    const order = Order.place(customer, lines);

    await this.#orders.add(order);

    return order;
  }
}
