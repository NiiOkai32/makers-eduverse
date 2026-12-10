CREATE TABLE IF NOT EXISTS personal_review (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 lesson_id TEXT NOT NULL,
 question_id TEXT NOT NULL,
 due_at BIGINT NOT NULL,
 streak INTEGER NOT NULL DEFAULT 0 CHECK(streak BETWEEN 0 AND 4),
 mistakes INTEGER NOT NULL DEFAULT 1 CHECK(mistakes BETWEEN 1 AND 1000000),
 reviews INTEGER NOT NULL DEFAULT 0 CHECK(reviews>=0),
 revision INTEGER NOT NULL DEFAULT 1,
 PRIMARY KEY(user_id,lesson_id,question_id)
);
CREATE INDEX IF NOT EXISTS personal_review_due ON personal_review(user_id,due_at);
