import { type Context, type Created, created, type Precondition } from '@orbel/framework';

import type { CancelOrder } from '../application/cancel-order.ts';
import type { PayOrder } from '../application/pay-order.ts';
import type { PlaceOrder } from '../application/place-order.ts';
import type { RepeatOrder } from '../application/repeat-order.ts';
import type { ShowOrder } from '../application/show-order.ts';
import type { PlaceOrderParams } from './order.params.ts';
import { type OrderView, viewOf } from './order.response.ts';

/** The use cases that the routes of the orders call. */
export interface OrderUseCases {
  readonly place: PlaceOrder;
  readonly repeat: RepeatOrder;
  readonly show: ShowOrder;
  readonly pay: PayOrder;
  readonly cancel: CancelOrder;
}

interface ByUuid {
  readonly id: string;
}

type Change = Context<{ params: ByUuid; precondition: Precondition }>;

/** Answers the routes of the orders. */
export class OrderController {
  readonly #orders: OrderUseCases;

  constructor(orders: OrderUseCases) {
    this.#orders = orders;
  }

  /** Places an order, and answers 201 with its location. */
  readonly create = async ({ body }: Context<{ body: PlaceOrderParams }>): Promise<Created<OrderView>> =>
    created(viewOf(await this.#orders.place.run(body.customer, body.lines)));

  /** Places an order again. The new one is not under the path of the request, so the handler says where it is. */
  readonly repeat = async ({ params, url }: Context<{ params: ByUuid }>): Promise<Created<OrderView>> => {
    const order = viewOf(await this.#orders.repeat.run(params.id));

    return created(order, { location: new URL(`../${order.id}`, url).pathname });
  };

  /** Shows an order. */
  readonly show = async ({ params }: Context<{ params: ByUuid }>): Promise<OrderView> =>
    viewOf(await this.#orders.show.run(params.id));

  /** Pays an order, once: the second time answers 409. */
  readonly pay = async ({ params, precondition }: Change): Promise<OrderView> =>
    viewOf(await this.#orders.pay.run(params.id, precondition.expected(Number)));

  /** Cancels an order that is not paid. */
  readonly cancel = async ({ params, precondition }: Change): Promise<OrderView> =>
    viewOf(await this.#orders.cancel.run(params.id, precondition.expected(Number)));
}
