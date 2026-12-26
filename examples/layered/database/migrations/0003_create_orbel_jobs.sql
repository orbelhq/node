-- create_orbel_jobs: the jobs, their schedules and the workers. `npx orbel make migration jobs` writes it for the database
-- of DATABASE_URL: this one is for SQLite.

CREATE TABLE orbel_jobs (
  id TEXT NOT NULL PRIMARY KEY,
  name TEXT NOT NULL,
  payload TEXT NOT NULL,
  unique_key TEXT,
  state TEXT NOT NULL,
  priority INTEGER NOT NULL,
  attempts INTEGER NOT NULL,
  max_attempts INTEGER NOT NULL,
  retry_wait_ms INTEGER NOT NULL,
  lease_ms INTEGER NOT NULL,
  expires_at INTEGER,
  available_at INTEGER,
  lease_id TEXT,
  last_error TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX orbel_jobs_priority_available_at_id ON orbel_jobs (priority, available_at, id);
CREATE UNIQUE INDEX orbel_jobs_name_unique_key ON orbel_jobs (name, unique_key);

CREATE TABLE orbel_job_schedules (
  name TEXT NOT NULL PRIMARY KEY,
  cron TEXT NOT NULL,
  time_zone TEXT NOT NULL,
  next_at INTEGER NOT NULL
);

CREATE TABLE orbel_job_workers (
  id TEXT NOT NULL PRIMARY KEY,
  started_at INTEGER NOT NULL,
  seen_at INTEGER NOT NULL,
  expected_by INTEGER NOT NULL
);
