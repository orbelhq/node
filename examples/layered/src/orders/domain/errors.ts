/** The order was paid or cancelled: it changes no more. */
export class OrderClosed extends Error {
  override readonly name = 'OrderClosed';

  constructor(status: string) {
    super(`The order is already ${status}.`);
  }
}
