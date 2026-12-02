CREATE TABLE subscriptions (
  userId TEXT PRIMARY KEY NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  customerId TEXT NOT NULL,
  subscriptionId TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL,
  currentPeriodEnd INTEGER NOT NULL,
  cancelAtPeriodEnd INTEGER NOT NULL DEFAULT 0,
  startedAt INTEGER NOT NULL,
  withdrawnAt INTEGER,
  lastEventAt INTEGER NOT NULL DEFAULT 0,
  updatedAt INTEGER NOT NULL
);
