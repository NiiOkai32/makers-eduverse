-- Portable review staging. Approval here verifies an extraction, not lesson publication.
CREATE TABLE IF NOT EXISTS curriculum_documents (
 id TEXT PRIMARY KEY, sha256 TEXT NOT NULL UNIQUE, source_id TEXT NOT NULL,
 title TEXT NOT NULL, subject TEXT NOT NULL, stage TEXT NOT NULL,
 source_url TEXT NOT NULL, source_metadata TEXT NOT NULL,
 pages INTEGER NOT NULL CHECK(pages>0), byte_size INTEGER NOT NULL CHECK(byte_size>0),
 retrieved_at TEXT NOT NULL, parser_version TEXT NOT NULL, license_status TEXT NOT NULL DEFAULT 'review-required'
);
CREATE TABLE IF NOT EXISTS curriculum_candidates (
 id TEXT PRIMARY KEY, document_id TEXT NOT NULL REFERENCES curriculum_documents(id) ON DELETE CASCADE,
 code TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('indicator','standard','assessment')),
 source_page INTEGER NOT NULL CHECK(source_page>0), source_context TEXT NOT NULL, occurrences TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','rejected')),
 definition TEXT, strand TEXT, sub_strand TEXT, review_notes TEXT,
 reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL, reviewed_at TEXT,
 revision INTEGER NOT NULL DEFAULT 0, UNIQUE(document_id,code)
);
CREATE TABLE IF NOT EXISTS curriculum_review_events (
 id TEXT PRIMARY KEY, candidate_id TEXT NOT NULL REFERENCES curriculum_candidates(id),
 reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL, decision TEXT NOT NULL,
 notes TEXT NOT NULL, revision INTEGER NOT NULL, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS curriculum_candidates_filter ON curriculum_candidates(document_id,status,kind);
CREATE INDEX IF NOT EXISTS curriculum_documents_subject ON curriculum_documents(stage,subject);
