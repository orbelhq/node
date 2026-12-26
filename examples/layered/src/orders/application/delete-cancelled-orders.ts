import { Order } from '../domain/order.ts';
import type { Orders } from '../domain/orders.ts';

/** Deletes the cancelled orders that are no longer kept. A second run at the same time deletes nothing more. */
export class DeleteCancelledOrders {
  readonly #orders: Orders;

  constructor(orders: Orders) {
    this.#orders = orders;
  }

  run(time: number): Promise<void> {
    return this.#orders.deleteCancelled(Order.cancelledKeptSince(time));
  }
}
