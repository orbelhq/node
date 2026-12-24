import { z } from 'zod';

/** What a request that places an order must give. The price of a unit is in cents. */
export const PlaceOrderParams = z.object({
  customer: z.string().min(1).max(80),
  lines: z
    .array(
      z.object({
        product: z.string().min(1).max(80),
        quantity: z.int().min(1).max(1000),
        unit_price: z.int().min(0).max(100_000_000),
      }),
    )
    .min(1)
    .max(50),
});

export type PlaceOrderParams = z.infer<typeof PlaceOrderParams>;
