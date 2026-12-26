import { OrderChanged, OrderClosed } from './errors.ts';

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
  /** In milliseconds since 1970. */
  readonly placed_at: number;
  readonly version: number;
}

/** How long a cancelled order is kept once it was placed: 30 days, in milliseconds. */
const cancelledOrderLife = 30 * 24 * 60 * 60 * 1000;

/** An order and its rules. It never changes: a rule gives the next version of it, or throws. */
export class Order {
  readonly state: OrderState;

  constructor(state: OrderState) {
    this.state = state;
  }

  /** A new order, in its first version. */
  static place(customer: string, lines: readonly OrderLine[]): Order {
    return new Order({
      id: crypto.randomUUID(),
      customer,
      lines,
      status: 'placed',
      placed_at: Date.now(),
      version: 1,
    });
  }

  /** At this time, a cancelled order that was placed before the answer is no longer kept. */
  static cancelledKeptSince(time: number): number {
    return time - cancelledOrderLife;
  }

  /** What the customer pays, in cents. */
  get total(): number {
    return this.state.lines.reduce((sum, { quantity, unit_price: price }) => sum + quantity * price, 0);
  }

  /** A new order of the same lines, for the same customer. */
  repeat(): Order {
    return Order.place(this.state.customer, this.state.lines);
  }

  /** An order is paid once, and never after it was cancelled. `expected` is the version that the client read. */
  pay(expected?: number): Order {
    return this.#close('paid', expected);
  }

  /** An order is cancelled until it is paid. `expected` is the version that the client read. */
  cancel(expected?: number): Order {
    return this.#close('cancelled', expected);
  }

  #close(status: 'paid' | 'cancelled', expected = this.state.version): Order {
    if (this.state.version !== expected) {
      throw new OrderChanged();
    }

    if (this.state.status !== 'placed') {
      throw new OrderClosed(this.state.status);
    }

    return new Order({ ...this.state, status, version: this.state.version + 1 });
  }
}
