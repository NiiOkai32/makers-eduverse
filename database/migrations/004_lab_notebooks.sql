CREATE TABLE IF NOT EXISTS lab_observations(
 id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 experiment_id TEXT NOT NULL,controls TEXT NOT NULL,observation TEXT NOT NULL,created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS lab_observations_owner ON lab_observations(user_id,experiment_id,created_at);
