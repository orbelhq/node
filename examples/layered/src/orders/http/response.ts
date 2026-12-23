import { versioned } from '@orbel/framework';
import { z } from 'zod';

import type { Order } from '../domain/order.ts';

const shown = z.object({
  id: z.uuid(),
  customer: z.string(),
  lines: z.array(z.object({ product: z.string(), quantity: z.int(), unit_price: z.int() })).readonly(),
  status: z.enum(['placed', 'paid', 'cancelled']),
  total: z.int(),
});

/** The JSON of an order, whose `ETag` is the version of the order. */
export const OrderResponse = versioned(shown, (order: OrderView) => order.version);

/** An order with its total, as its response reads it. */
export type OrderView = Order['state'] & { readonly total: number };

/** What the response reads of an order. */
export function viewOf({ state, total }: Order): OrderView {
  return { ...state, total };
}
