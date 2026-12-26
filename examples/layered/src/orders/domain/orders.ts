import type { Order } from './order.ts';

/** Where the orders are kept: a port, that `infrastructure/` implements. */
export interface Orders {
  /** The order of the id. Throws an `OrderNotFound` when there is none. */
  readonly find: (id: string) => Promise<Order>;
  readonly add: (order: Order) => Promise<void>;
  /**
   * Applies a rule to the stored order in one step, and gives what it became: of two calls at once, the second reads
   * what the first stored. Throws as `find` and the rule do.
   */
  readonly change: (id: string, rule: (order: Order) => Order) => Promise<Order>;
  /** Deletes the cancelled orders that were placed before this time, in one step. */
  readonly deleteCancelled: (placedBefore: number) => Promise<void>;
}
