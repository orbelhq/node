import { MissingRowError, type Storage, type Table } from '@orbel/framework/data';
import { z } from 'zod';

import { OrderNotFound } from '../domain/errors.ts';
import { Order } from '../domain/order.ts';
import type { Orders } from '../domain/orders.ts';

/** A row of the table `orders`. */
const StoredOrder = z.object({
  id: z.uuid(),
  customer: z.string(),
  lines: z.array(z.object({ product: z.string(), quantity: z.int(), unit_price: z.int() })).readonly(),
  status: z.enum(['placed', 'paid', 'cancelled']),
  placed_at: z.int(),
  version: z.int(),
});

type StoredOrder = z.infer<typeof StoredOrder>;

/** Gives the error of the domain, which does not know the table, for an id that no row has. */
function refuse(error: unknown): never {
  throw error instanceof MissingRowError ? new OrderNotFound({ cause: error }) : error;
}

/** The orders in the SQL database of the API. */
export class SqlOrders implements Orders {
  readonly #storage: Storage;
  readonly #table: Table<StoredOrder>;

  constructor(storage: Storage) {
    this.#storage = storage;
    this.#table = storage.table('orders', StoredOrder);
  }

  async find(id: string): Promise<Order> {
    return new Order(await this.#table.find(id).catch(refuse));
  }

  async add({ state }: Order): Promise<void> {
    await this.#table.create(state);
  }

  async change(id: string, rule: (order: Order) => Order): Promise<Order> {
    const change = (row: StoredOrder): Pick<StoredOrder, 'status' | 'version'> => {
      const { status, version } = rule(new Order(row)).state;

      return { status, version };
    };

    return new Order(await this.#table.change(id, change).catch(refuse));
  }

  async deleteCancelled(placedBefore: number): Promise<void> {
    await this.#storage.queries
      .$extendTables<{ orders: StoredOrder }>()
      .deleteFrom('orders')
      .where('status', '=', 'cancelled')
      .where('placed_at', '<', placedBefore)
      .execute();
  }
}
