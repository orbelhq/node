import type { Storage, Table } from '@orbel/framework/store';
import { z } from 'zod';

import { Order } from '../domain/order.ts';
import type { Orders } from '../domain/orders.ts';

/** A row of the table `orders`. */
const StoredOrder = z.object({
  id: z.uuid(),
  customer: z.string(),
  lines: z.array(z.object({ product: z.string(), quantity: z.int(), unit_price: z.int() })).readonly(),
  status: z.enum(['placed', 'paid', 'cancelled']),
  version: z.int(),
});

type StoredOrder = z.infer<typeof StoredOrder>;

/** The orders in the SQL database of the API. */
export class SqlOrders implements Orders {
  readonly #table: Table<StoredOrder>;

  constructor(storage: Storage) {
    this.#table = storage.table('orders', StoredOrder);
  }

  /** An unknown id is a `MissingRowError` of the table, which the API answers with 404. */
  async find(id: string): Promise<Order> {
    return new Order(await this.#table.find(id));
  }

  async add({ state }: Order): Promise<void> {
    await this.#table.create(state);
  }

  async change(id: string, rule: (order: Order) => Order): Promise<Order> {
    const stored = await this.#table.change(id, (row) => {
      const { status, version } = rule(new Order(row)).state;

      return { status, version };
    });

    return new Order(stored);
  }
}
