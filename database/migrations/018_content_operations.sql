CREATE TABLE IF NOT EXISTS educational_reports (
 id TEXT PRIMARY KEY, target_kind TEXT NOT NULL, target_id TEXT NOT NULL, category TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'open', severity TEXT NOT NULL DEFAULT 'unrated', reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
 resolution TEXT NOT NULL DEFAULT '', revision INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS educational_report_queue ON educational_reports(status,updated_at);
CREATE TABLE IF NOT EXISTS educational_report_events (
 report_id TEXT NOT NULL REFERENCES educational_reports(id) ON DELETE CASCADE, revision INTEGER NOT NULL,
 status TEXT NOT NULL, severity TEXT NOT NULL, actor_id TEXT, resolution TEXT NOT NULL, created_at TEXT NOT NULL,
 PRIMARY KEY(report_id,revision)
);
CREATE TABLE IF NOT EXISTS editorial_events (
 draft_id TEXT NOT NULL REFERENCES lesson_drafts(id) ON DELETE CASCADE, revision INTEGER NOT NULL,
 actor_id TEXT, status TEXT NOT NULL, note TEXT NOT NULL, created_at TEXT NOT NULL,
 snapshot TEXT NOT NULL,
 PRIMARY KEY(draft_id,revision)
);
CREATE TABLE IF NOT EXISTS platform_feature_flags (
 flag TEXT PRIMARY KEY, enabled INTEGER NOT NULL CHECK(enabled IN (0,1)), revision INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS platform_feature_events (
 flag TEXT NOT NULL REFERENCES platform_feature_flags(flag), revision INTEGER NOT NULL, enabled INTEGER NOT NULL,
 actor_id TEXT, created_at TEXT NOT NULL, PRIMARY KEY(flag,revision)
);
CREATE INDEX IF NOT EXISTS editorial_status ON lesson_drafts(status,id);
