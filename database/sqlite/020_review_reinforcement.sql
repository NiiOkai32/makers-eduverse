-- The store holds the migration transaction while this table is rebuilt.
ALTER TABLE personal_review RENAME TO personal_review_previous;
CREATE TABLE personal_review (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 lesson_id TEXT NOT NULL,
 question_id TEXT NOT NULL,
 due_at BIGINT NOT NULL,
 streak INTEGER NOT NULL DEFAULT 0 CHECK(streak BETWEEN 0 AND 4),
 mistakes INTEGER NOT NULL DEFAULT 1 CHECK(mistakes BETWEEN 0 AND 1000000),
 reviews INTEGER NOT NULL DEFAULT 0 CHECK(reviews>=0),
 revision INTEGER NOT NULL DEFAULT 1,
 origin TEXT NOT NULL DEFAULT 'missed' CHECK(origin IN ('missed','reinforcement')),
 PRIMARY KEY(user_id,lesson_id,question_id)
);
INSERT INTO personal_review(user_id,lesson_id,question_id,due_at,streak,mistakes,reviews,revision)
 SELECT user_id,lesson_id,question_id,due_at,streak,mistakes,reviews,revision FROM personal_review_previous;
DROP TABLE personal_review_previous;
CREATE INDEX personal_review_due ON personal_review(user_id,due_at);
