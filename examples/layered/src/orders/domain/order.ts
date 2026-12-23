import { OrderClosed } from './errors.ts';

/** What a customer orders of one product. The price of a unit is in cents. */
export interface OrderLine {
  readonly product: string;
  readonly quantity: number;
  readonly unit_price: number;
}

/** What an order holds, stored or not. */
export interface OrderState {
  readonly id: string;
  readonly customer: string;
  readonly lines: readonly OrderLine[];
  readonly status: 'placed' | 'paid' | 'cancelled';
  readonly version: number;
}

/** An order and its rules. It never changes: a rule gives the next version of it, or throws. */
export class Order {
  readonly state: OrderState;

  constructor(state: OrderState) {
    this.state = state;
  }

  /** A new order, in its first version. */
  static place(customer: string, lines: readonly OrderLine[]): Order {
    return new Order({ id: crypto.randomUUID(), customer, lines, status: 'placed', version: 1 });
  }

  /** What the customer pays, in cents. */
  get total(): number {
    return this.state.lines.reduce((sum, { quantity, unit_price: price }) => sum + quantity * price, 0);
  }

  /** An order is paid once, and never after it was cancelled. */
  pay(): Order {
    return this.#close('paid');
  }

  /** An order is cancelled until it is paid. */
  cancel(): Order {
    return this.#close('cancelled');
  }

  #close(status: 'paid' | 'cancelled'): Order {
    if (this.state.status !== 'placed') {
      throw new OrderClosed(this.state.status);
    }

    return new Order({ ...this.state, status, version: this.state.version + 1 });
  }
}
