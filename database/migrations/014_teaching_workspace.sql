CREATE TABLE IF NOT EXISTS teaching_assignment_details(
 assignment_id TEXT PRIMARY KEY REFERENCES safety_assignments(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('lesson','practice','writing')),
 instruction TEXT NOT NULL DEFAULT '',
 exercise_id TEXT,
 genre TEXT CHECK(genre IN ('letter','story','literature')),
 follow_up_to TEXT REFERENCES safety_assignments(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS teaching_assignment_lesson ON safety_assignments(classroom_id,lesson_id,created_at);

CREATE TABLE IF NOT EXISTS teaching_writing_versions(
 id TEXT PRIMARY KEY,
 assignment_id TEXT NOT NULL REFERENCES teaching_assignment_details(assignment_id) ON DELETE CASCADE,
 student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL CHECK(revision>0),
 draft_cipher TEXT NOT NULL,
 feedback_cipher TEXT,
 created_at BIGINT NOT NULL,
 reviewed_at BIGINT,
 reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
 UNIQUE(assignment_id,student_id,revision)
);
CREATE INDEX IF NOT EXISTS teaching_writing_owner ON teaching_writing_versions(student_id,created_at);

CREATE TABLE IF NOT EXISTS teaching_practice_results(
 assignment_id TEXT NOT NULL REFERENCES teaching_assignment_details(assignment_id) ON DELETE CASCADE,
 student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 attempts INTEGER NOT NULL CHECK(attempts>0),
 solved_at BIGINT,
 PRIMARY KEY(assignment_id,student_id)
);

CREATE TABLE IF NOT EXISTS teaching_curriculum_reviews(
 id TEXT PRIMARY KEY,
 lesson_id TEXT NOT NULL,
 actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('depth','placement','assessment','verified')),
 note TEXT NOT NULL,
 version_id TEXT REFERENCES learning_path_versions(id) ON DELETE CASCADE,
 question_id TEXT,
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','resolved','verified')),
 created_at BIGINT NOT NULL,
 resolved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
 resolved_at BIGINT
);
CREATE INDEX IF NOT EXISTS teaching_curriculum_lesson ON teaching_curriculum_reviews(lesson_id,version_id);
CREATE INDEX IF NOT EXISTS teaching_curriculum_queue ON teaching_curriculum_reviews(status,created_at);
