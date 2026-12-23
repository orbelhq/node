import { route, type RouteList } from '@orbel/framework';

import { OrderController, type OrderUseCases } from './controller.ts';
import { PlaceOrderParams } from './params.ts';
import { OrderResponse } from './response.ts';

/**
 * The routes of the orders, for the module to declare.
 *
 * They are an example, open to anyone: before you put the API online, protect them with `.requireSession(sessions)`.
 * Without a session, all the clients share the keys of `Idempotency-Key`: they send random ones, such as UUIDs.
 */
export function ordersRoutes(useCases: OrderUseCases): RouteList {
  const orders = new OrderController(useCases);

  return [
    route
      .post('/orders')
      .summary('Place an order, once per Idempotency-Key')
      .body(PlaceOrderParams)
      .creates(OrderResponse)
      .idempotent()
      .handle(orders.create),
    route.get('/orders/{id:uuid}').summary('Show an order').returns(OrderResponse).handle(orders.show),
    ...changes(orders),
  ];
}

/** What closes an order, on the version that the client read. */
function changes(orders: OrderController): RouteList {
  return [
    route
      .post('/orders/{id:uuid}/pay')
      .summary('Pay an order')
      .returns(OrderResponse)
      .requirePrecondition()
      .handle(orders.pay),
    route
      .post('/orders/{id:uuid}/cancel')
      .summary('Cancel an order')
      .returns(OrderResponse)
      .requirePrecondition()
      .handle(orders.cancel),
  ];
}
