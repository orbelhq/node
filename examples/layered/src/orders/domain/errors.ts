/** No order has the id. */
export class OrderNotFound extends Error {
  override readonly name = 'OrderNotFound';

  constructor(options?: ErrorOptions) {
    super('No order has this id.', options);
  }
}

/** The order was paid or cancelled: it changes no more. */
export class OrderClosed extends Error {
  override readonly name = 'OrderClosed';

  constructor(status: string) {
    super(`The order is already ${status}.`);
  }
}

/** The order is no longer the one that the client read. */
export class OrderChanged extends Error {
  override readonly name = 'OrderChanged';

  constructor() {
    super('The order changed since you read it: read it again.');
  }
}
