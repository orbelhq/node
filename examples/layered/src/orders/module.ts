import type { App, RouteList } from '@orbel/framework';

import { CancelOrder } from './application/cancel-order.ts';
import { PayOrder } from './application/pay-order.ts';
import { PlaceOrder } from './application/place-order.ts';
import { ShowOrder } from './application/show-order.ts';
import { OrderClosed } from './domain/errors.ts';
import { ordersRoutes } from './http/routes.ts';
import { SqlOrders } from './infrastructure/sql-orders.ts';

/** The orders: gives the errors of the domain a status, binds its port to its adapter, and declares its routes. */
export function ordersModule(app: App): RouteList {
  const orders = new SqlOrders(app.storage);

  app.problems([OrderClosed, { status: 409, title: 'The order is closed' }]);

  return ordersRoutes({
    place: new PlaceOrder(orders),
    show: new ShowOrder(orders),
    pay: new PayOrder(orders),
    cancel: new CancelOrder(orders),
  });
}
