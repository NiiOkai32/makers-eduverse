CREATE TABLE IF NOT EXISTS learning_path_visits (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 lesson_id TEXT NOT NULL, opened_at TEXT NOT NULL, PRIMARY KEY(user_id,lesson_id)
);
CREATE TABLE IF NOT EXISTS learning_path_evidence (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 lesson_id TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('diagnostic','competency','override')),
 score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 100), actor_id TEXT,
 reason TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS learning_path_evidence_user ON learning_path_evidence(user_id,lesson_id);
CREATE TABLE IF NOT EXISTS learning_path_diagnostic_uses (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 pack_id TEXT NOT NULL, PRIMARY KEY(user_id,pack_id)
);
CREATE TABLE IF NOT EXISTS learning_path_versions (
 id TEXT PRIMARY KEY, revision INTEGER NOT NULL DEFAULT 1, title TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('draft','pending_verification','under_review','approved','published','archived')),
 scope TEXT NOT NULL, body TEXT NOT NULL, created_by TEXT NOT NULL,
 reviewed_by TEXT, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS learning_path_version_events (
 id TEXT PRIMARY KEY, version_id TEXT NOT NULL REFERENCES learning_path_versions(id),
 actor_id TEXT NOT NULL, revision INTEGER NOT NULL, status TEXT NOT NULL,
 reason TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS learning_path_active (
 scope TEXT PRIMARY KEY, version_id TEXT NOT NULL REFERENCES learning_path_versions(id)
);
CREATE TABLE IF NOT EXISTS learning_path_class_plans (
 classroom_id TEXT PRIMARY KEY REFERENCES safety_classrooms(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL DEFAULT 1, body TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS learning_path_publish_lock (id INTEGER PRIMARY KEY, lock_value INTEGER NOT NULL);
INSERT INTO learning_path_publish_lock(id,lock_value) VALUES(1,1) ON CONFLICT(id) DO NOTHING;
