import { route, type RouteList } from '@orbel/framework';

import { OrderController, type OrderUseCases } from './controller.ts';
import { PlaceOrderParams } from './params.ts';
import { OrderResponse } from './response.ts';

/**
 * The routes of the orders, for the module to declare.
 *
 * They are an example, open to anyone: before you put the API online, protect them with `.requireSession(sessions)`.
 */
export function ordersRoutes(useCases: OrderUseCases): RouteList {
  const orders = new OrderController(useCases);

  return [
    route.post('/orders').summary('Place an order').body(PlaceOrderParams).creates(OrderResponse).handle(orders.create),
    route.get('/orders/{id:uuid}').summary('Show an order').returns(OrderResponse).handle(orders.show),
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
