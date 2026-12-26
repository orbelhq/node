import type { App, RouteList } from '@orbel/framework';
import type { JobList } from '@orbel/framework/jobs';

import { CancelOrder } from './application/cancel-order.ts';
import { DeleteCancelledOrders } from './application/delete-cancelled-orders.ts';
import { PayOrder } from './application/pay-order.ts';
import { PlaceOrder } from './application/place-order.ts';
import { RepeatOrder } from './application/repeat-order.ts';
import { ShowOrder } from './application/show-order.ts';
import { OrderChanged, OrderClosed, OrderNotFound } from './domain/errors.ts';
import { ordersRoutes } from './http/order.routes.ts';
import { orderJobs } from './infrastructure/order.jobs.ts';
import { SqlOrders } from './infrastructure/sql-orders.ts';

/** The orders: gives the errors of the domain a status, binds its port to its adapter, and declares its routes. */
export function ordersModule(app: App): RouteList {
  const orders = new SqlOrders(app.storage);

  app.problems([OrderNotFound, 404], [OrderClosed, { status: 409, title: 'The order is closed' }], [OrderChanged, 412]);

  return ordersRoutes({
    place: new PlaceOrder(orders),
    repeat: new RepeatOrder(orders),
    show: new ShowOrder(orders),
    pay: new PayOrder(orders),
    cancel: new CancelOrder(orders),
  });
}

/** The jobs of the orders: binds the port to its adapter for them too. */
export function ordersJobs(app: App): JobList {
  return orderJobs({ deleteCancelled: new DeleteCancelledOrders(new SqlOrders(app.storage)) });
}
