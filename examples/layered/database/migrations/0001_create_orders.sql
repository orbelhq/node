-- create_orders: applied once by orbel migrate, in a transaction.
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  customer TEXT NOT NULL,
  lines TEXT NOT NULL,
  status TEXT NOT NULL,
  placed_at BIGINT NOT NULL,
  version INTEGER NOT NULL
);

CREATE INDEX orders_placed_at ON orders (placed_at);
