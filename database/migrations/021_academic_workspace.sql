CREATE TABLE IF NOT EXISTS academic_periods (
 id TEXT PRIMARY KEY, academic_year TEXT NOT NULL, segment TEXT NOT NULL,
 starts_on TEXT NOT NULL, ends_on TEXT NOT NULL, created_at TEXT NOT NULL,
 UNIQUE(academic_year,segment), CHECK(starts_on<=ends_on)
);
CREATE TABLE IF NOT EXISTS academic_enrollments (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 period_id TEXT NOT NULL REFERENCES academic_periods(id),
 previous_level TEXT, level TEXT NOT NULL, curriculum_versions TEXT NOT NULL,
 confirmed_at TEXT NOT NULL, UNIQUE(user_id,period_id)
);
CREATE INDEX IF NOT EXISTS academic_enrollment_history ON academic_enrollments(user_id,confirmed_at);
CREATE TABLE IF NOT EXISTS workspace_preferences (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('reading','learning')),
 body TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision>=1),
 PRIMARY KEY(user_id,kind)
);
